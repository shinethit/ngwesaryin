import React, { useState, useMemo } from 'react';
import { Store, Phone, MapPin, Edit2, Trash2, Copy, ExternalLink, Sparkles, Check, ThumbsUp, AlertTriangle, Plus, X, CreditCard, ChevronDown, ChevronUp, ShoppingBag, Pill, Utensils, Wrench, Package, RefreshCw } from 'lucide-react';
import { ShopContact, PublicShop } from '../../types';
import { PRESET_TAGS, customCategoryLabel } from './shopConstants';
import { auth } from '../../lib/firebase';
import { parseMyanmarNumber } from '../../utils/myanmarDigits';
import { DEFAULT_MENU_UNIT, SHOP_MENU_UNITS, OTHER_MENU_UNIT, collectDuplicateCustomUnits, collectNewCustomUnits, menuUnitSelectOptions, normalizeMenuUnit, resolveSavedMenuUnit, type ShopMenuState } from '../../utils/shopMenuUpdate';
import { mergeSharedUnits } from '../../utils/sharedUnits';
import { filterItemNameSuggestions } from '../../utils/shopItemSearch';
import { usePersistedState } from '../../hooks/usePersistedState';
import { normalizeMyanmarPhone } from './ShopModal';
import { shopHasDetails } from '../../utils/shopDetailsReminders';
import { buildShopMapUrl, hasShopCoordinates } from '../../utils/shopMap';

interface ShopCardProps {
  shop: ShopContact | PublicShop;
  isPublic: boolean;
  lang: 'my' | 'en';
  viewMode?: 'grid' | 'compact';
  hasVoted: boolean;
  onToggleVote: (shop: PublicShop) => void;
  onOpenEdit: (shop: ShopContact | PublicShop) => void;
  onDelete: (id: string, name: string) => void;
  onAddPricingItem: (shop: ShopContact | PublicShop, name: string, price: number, unit?: string) => Promise<boolean>;
  onDeletePricingItem: (shop: ShopContact | PublicShop, itemIndex: number) => Promise<boolean>;
  // [v7.5.81] Report a public shop — handled by ShopsView (guest check +
  // modal live there); ShopCard only renders the button.
  onReport?: (shop: ShopContact | PublicShop) => void;
  // [v7.6.41] Menu re-apply — handled by App via ShopsView (it owns
  // the transactions + the menu prompt); ShopCard only renders the
  // button. Optional: other call sites pass nothing.
  onReapplyMenu?: (shop: ShopContact | PublicShop, isPublic: boolean) => void;
  // [v7.6.56] Per-card menu state from App's global derivation
  // (shopMenuState): 'upToDate' dims + disables the button, every
  // other state keeps it filled and pressable. Defaults to
  // 'unknown' (pressable) when the caller passes nothing.
  menuState?: ShopMenuState;
  // [v7.5.86] All distinct menu item names in the tab's shops (from
  // ShopsView) — the add-price form suggests from the DATABASE, not from
  // the user's own transactions, so an item that exists in another shop's
  // menu appears while typing. Optional: other call sites pass nothing.
  menuItemNames?: string[];
  // [v7.6.24] Shared custom units from the public_units collection
  // (ShopsView) — merged with the device-local list for the unit
  // selects. Optional: other call sites pass nothing.
  sharedUnits?: string[];
}

export const ShopCard: React.FC<ShopCardProps> = ({
  shop,
  isPublic,
  lang,
  viewMode = 'grid',
  hasVoted,
  onToggleVote,
  onOpenEdit,
  onDelete,
  onAddPricingItem,
  onDeletePricingItem,
  onReport,
  onReapplyMenu,
  menuState = 'unknown',
  menuItemNames = [],
  sharedUnits = [],
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [isItemsExpanded, setIsItemsExpanded] = useState(false);

  // [v7.6.56] Menu re-apply button: ONE render helper for both
  // views (grid + compact) so the two instances can never drift
  // apart. Filled + raised + shadow while work may remain
  // (pending/unknown — unmistakably pressable); dimmed + disabled
  // with a Check icon and a "done" label ONLY when the global
  // derivation proves this shop's menu matches. ≥44px kept.
  const renderMenuReapplyButton = () => {
    const done = menuState === 'upToDate';
    return (
      <button
        type="button"
        onClick={() => onReapplyMenu?.(shop, isPublic)}
        disabled={done}
        className={
          done
            ? 'w-full min-h-[44px] px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700/60 text-xs font-bold flex items-center justify-center gap-1.5 cursor-default opacity-70'
            : 'w-full min-h-[44px] px-3 py-2 rounded-xl border border-emerald-700 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all'
        }
        title={
          done
            ? lang === 'my'
              ? 'ဒီဆိုင်ရဲ့ Menu က ဈေးနှုန်း အသစ်နဲ့ ကိုက်ညီနေပါပြီ'
              : 'This shop menu is already up to date'
            : lang === 'my'
              ? 'ကိုယ့်မှတ်တမ်းတွေထဲက ဈေးနှုန်းအသစ်တွေနဲ့ ဒီဆိုင်ရဲ့ Menu ကို ပြန် Update လုပ်မည်'
              : 'Re-check this shop menu against my own purchase history'
        }
      >
        {done ? <Check className="w-3.5 h-3.5 shrink-0" /> : <RefreshCw className="w-3.5 h-3.5 shrink-0" />}
        <span>
          {done
            ? lang === 'my'
              ? 'Menu ကိုက်ညီနေပါပြီ'
              : 'Menu Up to Date'
            : lang === 'my'
              ? 'Menu ပြန် Update'
              : 'Refresh Menu'}
        </span>
      </button>
    );
  };
  const [showAllPhones, setShowAllPhones] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  // [v7.5.82] Per-unit basis of the price being added (default ခု).
  const [newItemUnit, setNewItemUnit] = useState<string>(DEFAULT_MENU_UNIT);
  // [v7.5.95 U1] 'အခြား' reveals a free-text unit; typed units persist
  // (ngwe_custom_units, shared with TransactionModal /
  // AddMaintenanceModal) and reappear as select options.
  const [newItemCustomUnit, setNewItemCustomUnit] = useState('');
  const [customUnits, setCustomUnits] = usePersistedState<string[]>('ngwe_custom_units', []);
  // [v7.6.24] The ONE list the unit selects read: the device-local
  // list merged with the shared public_units list (shared first).
  const knownUnits = useMemo(() => mergeSharedUnits(customUnits, sharedUnits), [customUnits, sharedUnits]);
  const [isSubmittingItem, setIsSubmittingItem] = useState(false);

  // [v7.5.86] Add-price suggestions from the shared menus — the datalist
  // id is per-shop (many cards are mounted at once), and the options are
  // filtered by the typed text here, so the DOM stays small (max 8).
  const addPriceDatalistId = `db-shop-item-suggestions-${shop.id}`;
  const addFormSuggestions = useMemo(
    () => filterItemNameSuggestions(menuItemNames, newItemName, 8),
    [menuItemNames, newItemName]
  );

  // [v7.5.82] Display label for a stored menu unit (stored value is the
  // Myanmar string). Unit-less items have no label at all.
  // [v7.5.97] Normalize first: an old stored 'တစ်ခု' renders as 'ခု'
  // (labelEn 'per piece' in EN mode); [v7.6.10] a custom unit renders
  // stripped of a mistaken leading number word ('တစ်ဗူး' → 'ဗူး').
  const menuUnitLabel = (unit?: string): string | null => {
    if (!unit) return null;
    const normalized = normalizeMenuUnit(unit);
    const found = SHOP_MENU_UNITS.find((u) => u.value === normalized);
    if (!found) return normalized;
    return lang === 'my' ? found.labelMy : found.labelEn;
  };

  const pub = isPublic ? (shop as PublicShop) : null;
  const votesCount = pub ? (pub as any).helpfulCount || 0 : 0;

  // [v7.5.91 D1/D2] "Filled" = phone OR address (menu alone does NOT
  // count). A shop lacking details carries an amber chip in BOTH views;
  // tapping it opens the shop form for THAT shop (onOpenEdit). The chip
  // ignores dismissal — it is computed from shop DATA, so a dismissed
  // shop still shows it and can be filled later from here.
  const needsDetails = !shopHasDetails(shop);
  const detailsChip = needsDetails ? (
    <button
      type="button"
      onClick={() => onOpenEdit(shop)}
      className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 whitespace-nowrap cursor-pointer shrink-0"
      title={lang === 'my' ? 'အသေးစိတ် ဖြည့်ရန် နှိပ်ပါ' : 'Tap to fill in details'}
    >
      {lang === 'my' ? 'အသေးစိတ် မပြည့်သေးပါ' : 'Details incomplete'}
    </button>
  ) : null;

  // Resolve Tag
  const isUnknown = shop.name.startsWith('Unknown ');
  const tagMeta = PRESET_TAGS.find((t) => t.value === (isUnknown ? 'unknown' : shop.note));
  // [v7.6.71] A custom parent label names the shop's type when the
  // subcategory carries no display text of its own (a generic
  // 'other' / 'unknown' / empty note) — otherwise the gold shop
  // would still read as 'အခြားဆိုင်များ'. A real subcategory
  // label (preset or custom text) keeps winning, as before.
  const customParentLabel = customCategoryLabel(shop);
  const genericNote = !shop.note || shop.note === 'other' || shop.note === 'unknown';
  const tagLabel = isUnknown
    ? (lang === 'my' ? 'အမည်မသိ' : 'Unknown')
    : customParentLabel && genericNote
    ? customParentLabel
    : tagMeta
    ? (lang === 'my' ? tagMeta.labelMy : tagMeta.labelEn)
    : shop.note || (lang === 'my' ? 'ဆိုင်' : 'Store');

  const phonesList = shop.phones && shop.phones.length > 0 ? shop.phones : (shop.phone ? [shop.phone] : []);
  const addressesList =
    shop.addresses && shop.addresses.length > 0
      ? shop.addresses
      : shop.address
      ? [shop.address]
      : [];
  // [v7.5.55 C16] Normalize before tel: links — spaces/dashes/Myanmar
  // digits in the raw string break dialling.
  const primaryPhone = normalizeMyanmarPhone(phonesList[0] || '');
  const secondaryPhones = phonesList.slice(1).map((p) => normalizeMyanmarPhone(p)).filter(Boolean);
  const primaryAddress = addressesList[0] || '';
  // [v7.6.64] Map link: coordinates when the shop has them, else
  // the existing name+region+township+address search.
  const mapUrl = buildShopMapUrl(shop);
  const hasMapCoords = hasShopCoordinates(shop);
  const normalizedKpay = normalizeMyanmarPhone(shop.kpayNumber || '');

  const locationSegments = [shop.stateRegion, shop.township, (shop as any).city, (shop as any).ward].filter(
    Boolean
  );
  const locationString = locationSegments.length > 0 ? locationSegments.join(' • ') : '';

  // [v7.5.55 C26] Await the clipboard write and show ✓ ONLY on success;
  // fall back to a textarea + execCommand for non-secure contexts, and
  // show an error when copying really fails.
  const handleCopyText = async (id: string, text: string) => {
    const markCopied = () => {
      setCopyError(null);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    };
    try {
      await navigator.clipboard.writeText(text);
      markCopied();
      return;
    } catch {
      // Fallback for non-secure contexts / denied clipboard permission.
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) {
          markCopied();
          return;
        }
      } catch {
        // fall through to the inline notice below
      }
      setCopyError(lang === 'my' ? 'ကူးယူ၍ မရပါ — ဘရောက်ဆာ ခွင့်ပြုချက် စစ်ပေးပါ' : 'Could not copy — please check browser permissions');
      setTimeout(() => setCopyError(null), 4000);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice.trim()) return;
    // [v7.5.55 C16] Myanmar-digit prices must work — parseMyanmarNumber,
    // not a digit-strip that silently turns ၅၀၀၀ into nothing.
    const priceNum = parseMyanmarNumber(newItemPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    setIsSubmittingItem(true);
    // [v7.5.95 U1] The typed custom text IS the saved unit; the
    // 'အခြား' sentinel with nothing typed resolves to the default.
    const effectiveUnit = resolveSavedMenuUnit(
      newItemUnit === OTHER_MENU_UNIT ? newItemCustomUnit : newItemUnit,
    );
    // [v7.6.83] A free-text-TYPED unit that already exists in Units is
    // NOT added again — alert once, naming the existing unit. The
    // check runs ONLY on typed text (select is 'အခြား' + custom text):
    // picking an existing unit from the dropdown never alerts. The
    // pricing item itself still saves below with the existing unit.
    const typedDuplicates =
      newItemUnit === OTHER_MENU_UNIT
        ? collectDuplicateCustomUnits([newItemCustomUnit], knownUnits)
        : [];
    if (typedDuplicates.length > 0) {
      const names = typedDuplicates.map((u) => `«${u}»`).join(', ');
      window.alert(
        lang === 'my'
          ? `${names} ဆိုတဲ့ Unit က ရှိနှင့်ပြီးသားမို့ ထပ်ထည့်လို့ မရပါ။`
          : `The unit ${names} already exists, so it was not added again.`,
      );
    } else {
      const newCustoms = collectNewCustomUnits([effectiveUnit], customUnits);
      if (newCustoms.length > 0) setCustomUnits((prev) => [...prev, ...newCustoms]);
    }
    const success = await onAddPricingItem(shop, newItemName.trim(), priceNum, effectiveUnit);
    setIsSubmittingItem(false);
    if (success) {
      setNewItemName('');
      setNewItemPrice('');
      setNewItemUnit(DEFAULT_MENU_UNIT);
      setNewItemCustomUnit('');
    }
  };

  const renderCategoryIcon = () => {
    const iconName = tagMeta?.iconName || 'other';
    const className = "w-4 h-4";
    switch (iconName) {
      case 'grocery':
        return <ShoppingBag className={className} />;
      case 'pharmacy':
        return <Pill className={className} />;
      case 'restaurant':
        return <Utensils className={className} />;
      case 'workshop':
        return <Wrench className={className} />;
      case 'wholesale':
        return <Package className={className} />;
      default:
        return <Store className={className} />;
    }
  };

  // [v7.5.55 C4] Firestore rules allow public-shop updates only by the
  // adder or an admin. [v7.5.60 E21] Vote / edit buttons stay tappable
  // for everyone else — tapping one shows the reason in-app instead of
  // sitting dead (phone tooltips never appear). Private shops are the
  // user's own list, so they are always manageable.
  const isShopOwner = isPublic && auth.currentUser?.uid === pub?.addedByUid;
  const isShopAdmin = auth.currentUser?.email === 'khunthanshwe@gmail.com';
  const canManage = !isPublic || isShopOwner || isShopAdmin;

  // [v7.5.81] Report — PUBLIC shops only, and never for the adder or the
  // admin (they already have edit/delete). Guests DO see the button;
  // tapping it shows the sign-in notice instead of opening the modal
  // (ShopsView's onReport handler). Private shops are the owner's own
  // list, so there is nothing to report.
  const canReport = isPublic && !isShopOwner && !isShopAdmin;

  const canDelete =
    !isPublic ||
    auth.currentUser?.uid === pub?.addedByUid ||
    auth.currentUser?.email === 'khunthanshwe@gmail.com';

  // ---------------------------------------------------------------------------
  // COMPACT LIST VIEW
  // ---------------------------------------------------------------------------
  if (viewMode === 'compact') {
    return (
      // [v7.5.80] Card polish — soft shadow for lift, crisper icon tile,
      // bolder name, one tidy icon-button row (see actions below).
      <div className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-3 shadow-sm transition-all hover:shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          {/* Shop identity */}
          <div className="flex items-start gap-2.5 min-w-0">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-black/5 shadow-2xs ${tagMeta?.bgColor || 'bg-slate-100'} ${tagMeta?.textColor || 'text-slate-700'}`}>
              {renderCategoryIcon()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-extrabold text-slate-900 text-[15px] tracking-tight leading-snug truncate min-w-0">{shop.name}</h4>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${tagMeta?.bgColor || 'bg-slate-100'} ${tagMeta?.textColor || 'text-slate-700'}`}>
                  {tagLabel}
                  {shop.subCategory && <span className="opacity-70 ml-1">({shop.subCategory})</span>}
                </span>
                {detailsChip}
                {shop.kpayNumber && (
                  <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-md flex items-center gap-1 border border-indigo-100">
                    <CreditCard className="w-2.5 h-2.5" /> KPay
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                {locationString && (
                  <span className="flex items-center gap-1 min-w-0">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate min-w-0">{locationString}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Phones — [v7.5.80] tidied: on phones the call
              bar takes its own full-width row and the icon buttons sit in
              one neat row below it, instead of wrapping mid-row into a
              second ragged line. Same buttons, same order, same content. */}
          <div className="flex flex-col gap-1.5 w-full sm:w-auto sm:flex-row sm:items-center shrink-0">
            {primaryPhone && (
              <a
                href={`tel:${primaryPhone}`}
                className="flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2.5 min-h-[44px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-bold transition-all border border-emerald-200/60"
                title={lang === 'my' ? 'ဖုန်းခေါ်မည်' : 'Call'}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{primaryPhone}</span>
              </a>
            )}

            {/* Icon actions — one tidy row under the call bar on phones. */}
            <div className="flex items-center gap-1 justify-end sm:justify-start">
            {isPublic && pub && (
              <button
                type="button"
                onClick={() => onToggleVote(pub)}
                className={`flex items-center gap-1 px-3 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  hasVoted
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title={lang === 'my' ? 'အသုံးဝင်ကြောင်း မဲပေးမည်' : 'Helpful Vote'}
              >
                <ThumbsUp className="w-3 h-3" />
                <span>{votesCount}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsItemsExpanded(!isItemsExpanded)}
              className="px-2.5 py-2.5 min-h-[44px] bg-white hover:bg-slate-50 text-slate-600 rounded-xl border border-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title={lang === 'my' ? 'ပစ္စည်းစာရင်း ကြည့်မည်' : 'View Items'}
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>{(shop.items || []).length}</span>
              {isItemsExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenEdit(shop)}
              className="min-h-[44px] min-w-[44px] p-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-center"
              title={lang === 'my' ? 'ပြင်ဆင်မည်' : 'Edit'}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(shop.id, shop.name)}
                className="min-h-[44px] min-w-[44px] p-2.5 bg-white border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
                title={lang === 'my' ? 'ဖျက်မည်' : 'Delete'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* [v7.5.55 C32] Compact view gets the same Map + Copy-all
                actions as the grid view. */}
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1"
              title={lang === 'my' ? 'Google Maps တွင်ကြည့်ရန်' : 'View on Maps'}
            >
              <MapPin className="w-3 h-3 text-slate-400" />
              <span className="text-[10px] font-semibold hidden sm:inline">{lang === 'my' ? 'မြေပုံ' : 'Map'}</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
            <button
              type="button"
              onClick={() =>
                handleCopyText(
                  `full-${shop.id}`,
                  `${shop.name}\n${phonesList.length > 0 ? `${lang === 'my' ? 'ဖုန်း' : 'Phone'}: ${phonesList.join(', ')}\n` : ''}${
                    locationString ? `${lang === 'my' ? 'တည်နေရာ' : 'Location'}: ${locationString}\n` : ''
                  }${primaryAddress ? `${lang === 'my' ? 'လိပ်စာ' : 'Address'}: ${addressesList.join(' | ')}\n` : ''}${
                    shop.kpayNumber ? `KPay: ${normalizedKpay || shop.kpayNumber}\n` : ''
                  }${shop.generalNotes ? `Note: ${shop.generalNotes}` : ''}`
                )
              }
              className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              title={lang === 'my' ? 'အပြည့်အစုံ ကူးယူမည်' : 'Copy all info'}
            >
              {copiedId === `full-${shop.id}` ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-700">{lang === 'my' ? 'ကူးပြီး' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-slate-400" />
                  <span className="text-[10px] font-semibold hidden sm:inline">{lang === 'my' ? 'ကူးမည်' : 'Copy'}</span>
                </>
              )}
            </button>
            </div>

            {/* [v7.5.81] Report — own full-width row under the icon row on
                phones. Measured "⚠️ အကြောင်းကြား" ≈ 106px wide at 11px
                bold (Noto Sans Myanmar); the icon row (vote + items +
                edit + map + copy) already fills the 326px card content
                at 390px, so putting it in-row would overflow. At sm+ it
                sits beside the icon row (w-auto). */}
            {canReport && (
              <button
                type="button"
                onClick={() => onReport?.(shop)}
                className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-1 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-amber-50 text-xs font-bold whitespace-nowrap cursor-pointer"
                title={lang === 'my' ? 'ဆိုင်အချက်အလက် မှားနေကြောင်း အကြောင်းကြားမည်' : 'Report incorrect shop info'}
              >
                <span>⚠️ {lang === 'my' ? 'အကြောင်းကြား' : 'Report'}</span>
              </button>
            )}
          </div>
        </div>

        {/* [v7.6.40] Compact view details — address, secondary
            phones, and KPay share ONE bordered box with compact
            lines (were separate boxes). Same info, same buttons. */}
        {/* [v7.6.64 repair] The no-location fallback lives OUTSIDE
            the address block: inside `{primaryAddress && ...}` its
            own `!primaryAddress` condition could never be true, so
            it never rendered. The box now also opens when there are
            no coordinates and no address, so the fallback has a
            place to render even with no phones/KPay. */}
        {(primaryAddress || secondaryPhones.length > 0 || shop.kpayNumber || (!hasMapCoords && !primaryAddress)) && (
          <div className="mt-2 bg-slate-50 rounded-xl border border-slate-200 p-2 space-y-1">
            {primaryAddress && (
              <div className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 min-w-0 break-words">{primaryAddress}</span>
                {hasMapCoords && shop.latitude !== undefined && shop.longitude !== undefined && (
                  <span className="block text-[10px] text-slate-400 font-mono">{shop.latitude}, {shop.longitude}</span>
                )}
              </div>
            )}
            {!hasMapCoords && !primaryAddress && (
              <div className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 min-w-0 break-words">
                  {lang === 'my' ? 'တည်နေရာ မရှိသေးပါ' : 'No location saved yet'}
                </span>
              </div>
            )}
            {secondaryPhones.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowAllPhones(!showAllPhones)}
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer min-h-[44px] px-1 py-2 inline-flex items-center"
                >
                  {showAllPhones
                    ? lang === 'my'
                      ? 'အခြားဖုန်းများ ဝှက်မည် ▲'
                      : 'Hide extra phones ▲'
                    : lang === 'my'
                    ? `+ အခြားဖုန်း (${secondaryPhones.length}) ခု ကြည့်မည် ▼`
                    : `+${secondaryPhones.length} more phones ▼`}
                </button>
                {showAllPhones &&
                  secondaryPhones.map((ph, idx) => (
                    <span key={idx} className="flex items-center gap-1 text-xs">
                      <a href={`tel:${ph}`} className="text-emerald-700 font-bold hover:underline">
                        {ph}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyText(`ph-${shop.id}-${idx + 1}`, ph)}
                        className="text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] p-2.5 flex items-center justify-center"
                      >
                        {copiedId === `ph-${shop.id}-${idx + 1}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </span>
                  ))}
              </div>
            )}
            {shop.kpayNumber && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-indigo-950 font-semibold min-w-0">
                  <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded text-[10px] font-black shrink-0">
                    KPay
                  </span>
                  <span className="truncate">{normalizedKpay || shop.kpayNumber}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(`kpay-${shop.id}`, normalizedKpay || shop.kpayNumber || '')}
                  className="min-h-[44px] min-w-[44px] p-2.5 hover:bg-indigo-100 text-indigo-600 rounded-md transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                  title={lang === 'my' ? 'KPay နံပါတ်ကူးမည်' : 'Copy KPay'}
                >
                  {copiedId === `kpay-${shop.id}` ? (
                    <Check className="w-3.5 h-3.5 text-indigo-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Compact View Items expansion */}
        {isItemsExpanded && (
          <div className="mt-2 pt-2 border-t border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{lang === 'my' ? '🛒 ဈေးနှုန်း နှိုင်းယှဉ်' : '🛒 Compare Price'}</span>
              </span>
              <span className="text-[11px] text-slate-400 italic">
                {lang === 'my' ? 'ထည့်သွင်းသူ၏ တာဝန်သာ ဖြစ်ပါသည်' : 'User-contributed'}
              </span>
            </div>

            {/* [v7.6.41] Menu re-apply: re-check this shop's menu
                against the user's own purchase history through the
                same prompt as the save path. Full-width, directly
                under the section header — visible the moment the
                menu is expanded, in both views. */}
            {onReapplyMenu && renderMenuReapplyButton()}

            {(shop.items || []).length === 0 ? (
              <div className="text-xs text-slate-400 italic py-2">
                {lang === 'my' ? 'ပစ္စည်းစာရင်း မရှိသေးပါ။' : 'No items added yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                {(shop.items || []).map((item, idx) => (
                  <div key={idx} className="p-1.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 text-xs block break-words">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-black text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                        {item.price.toLocaleString()} Ks
                      </span>
                      {/* [v7.5.82] Unit label only when the item has one —
                          unit-less items render exactly as before. */}
                      {item.unit ? (
                        <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap">
                          {menuUnitLabel(item.unit)}
                        </span>
                      ) : null}
                      {/* [v7.5.55 C32] Compact view: per-item delete, like grid. */}
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => onDeletePricingItem(shop, idx)}
                          className="min-h-[44px] min-w-[44px] p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer flex items-center justify-center"
                          title={lang === 'my' ? 'ပစ္စည်းဖျက်မည်' : 'Delete item'}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* [v7.5.55 C32] Compact view: add-price form, like grid. */}
            {canManage ? (
              <form onSubmit={handleAddItem} className="bg-white p-2 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'my' ? '+ ပစ္စည်းနှင့် ဈေးနှုန်း ဖြည့်စွက်ရန်' : '+ Add Item & Price'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={lang === 'my' ? 'ပစ္စည်းအမည်' : 'Item name'}
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    // [v7.5.86] Suggest item names already in the database.
                    list={addPriceDatalistId}
                    autoComplete="off"
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder={lang === 'my' ? 'ဈေးနှုန်း (Ks)' : 'Price (Ks)'}
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                  <datalist id={addPriceDatalistId}>
                    {addFormSuggestions.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                </div>
                {/* [v7.5.82] Per-unit basis of the price (default ခု). */}
                <select
                  value={newItemUnit}
                  onChange={(e) => {
                    setNewItemUnit(e.target.value);
                    if (e.target.value !== OTHER_MENU_UNIT) setNewItemCustomUnit('');
                  }}
                  aria-label={lang === 'my' ? 'ယူနစ်' : 'Unit'}
                  className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                >
                  {menuUnitSelectOptions(knownUnits).map((u) => (
                    <option key={u.value} value={u.value}>
                      {lang === 'my' ? u.labelMy : u.labelEn}
                    </option>
                  ))}
                </select>
                {/* [v7.5.95 U1] 'အခြား' reveals a free-text unit; the
                    typed text IS the saved unit and reappears next time. */}
                {newItemUnit === OTHER_MENU_UNIT && (
                  <input
                    type="text"
                    value={newItemCustomUnit}
                    onChange={(e) => setNewItemCustomUnit(e.target.value)}
                    placeholder={lang === 'my' ? 'ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)' : 'Type a unit (e.g. per bottle)'}
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-amber-50 text-base border border-amber-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                )}
                <button
                  type="submit"
                  disabled={isSubmittingItem || !newItemName.trim() || !newItemPrice.trim()}
                  className="w-full py-2.5 min-h-[44px] bg-slate-900 hover:bg-black disabled:opacity-50 text-white text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{lang === 'my' ? 'ဈေးနှုန်းအသစ် ထည့်သွင်းမည်' : 'Save Price'}</span>
                </button>
              </form>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                {lang === 'my' ? 'ဈေးနှုန်း ထည့်သွင်းရန် ဆိုင်ထည့်သူ သို့မဟုတ် admin ဖြစ်ရပါမည်။' : 'Only the shop adder or an admin can add prices.'}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // GRID CARD VIEW (Modern, balanced, high-craft editorial card)
  // [v7.5.80] Card polish — category-tint accent strip, soft shadow, tidy
  // bordered icon buttons (was: floating ghost icons), fixed dark borders
  // (border-slate-150 is not a Tailwind colour — it rendered as a dark
  // currentColor border, e.g. around the address box).
  // ---------------------------------------------------------------------------
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
      {/* Category-tint accent strip */}
      <div className={`h-1.5 ${tagMeta?.bgColor || 'bg-slate-100'}`} aria-hidden="true" />
      {/* CARD TOP HEADER */}
      {/* [v7.6.40] Name + badges share ONE wrapping row — the name
          moves up beside the category pill instead of sitting on its
          own line below the badges. Nothing is removed. */}
      <div className="p-3 pb-2">
        {/* [v7.6.42] Edit/delete moved to the footer row: the header
            actions narrowed long names (226px) to 3 lines (+22px vs
            v7.6.39). The name + pills now take the full row width;
            only the vote button (public shops) stays beside them. */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
            <h3 className="font-extrabold text-slate-900 text-base tracking-tight leading-normal break-words min-w-0">
              {shop.name}
            </h3>
            {/* Category Pill with Icon */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                tagMeta?.bgColor || 'bg-slate-100'
              } ${tagMeta?.textColor || 'text-slate-800'} border ${tagMeta?.borderColor || 'border-slate-200'}`}
            >
              {renderCategoryIcon()}
              <span>{tagLabel}</span>
              {shop.subCategory && (
                <span className="px-1.5 py-0.2 bg-white/50 rounded text-[10px] ml-0.5 border border-black/5">
                  {shop.subCategory}
                </span>
              )}
            </span>

            {/* Public vs Private indicator badge */}
            {isPublic ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                🌐 {lang === 'my' ? 'ပြည်သူ့' : 'Public'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                🔒 {lang === 'my' ? 'သီးသန့်' : 'Private'}
              </span>
            )}
            {/* [v7.5.91 D2] Needs-details chip — same as compact view. */}
            {detailsChip}
          </div>

          {/* Vote only — edit/delete live in the footer row (v7.6.42). */}
          {isPublic && pub && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleVote(pub)}
                className={`flex items-center gap-1 px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  hasVoted
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title={lang === 'my' ? 'အသုံးဝင်ကြောင်း မဲပေးမည်' : 'Helpful Vote'}
              >
                <ThumbsUp className={`w-3 h-3 ${hasVoted ? 'fill-white' : ''}`} />
                <span>{votesCount > 0 ? votesCount : ''}</span>
              </button>
            </div>
          )}
        </div>

        {/* Location Subtext */}
        {locationString && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate min-w-0">{locationString}</span>
          </div>
        )}

        {/* PRIMARY PHONE CALL BAR */}
        {primaryPhone && (
          <div className="mt-1.5 p-1.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between gap-2">
            <a
              href={`tel:${primaryPhone}`}
              className="flex items-center gap-2 text-emerald-800 hover:text-emerald-950 font-bold text-xs transition-colors min-w-0 min-h-[44px] py-1"
            >
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Phone className="w-3 h-3" />
              </span>
              <span className="tracking-wide text-xs sm:text-sm font-black truncate">{primaryPhone}</span>
            </a>

            <div className="flex items-center gap-1 shrink-0">
              <a
                href={`tel:${primaryPhone}`}
                className="min-h-[44px] px-3 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-[11px] font-bold rounded-lg transition-all flex items-center"
              >
                {lang === 'my' ? 'ခေါ်မည်' : 'Call'}
              </a>
              <button
                type="button"
                onClick={() => handleCopyText(`ph-${shop.id}-0`, primaryPhone)}
                className="min-h-[44px] min-w-[44px] p-2.5 text-emerald-700 hover:text-emerald-950 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                title={lang === 'my' ? 'ဖုန်းကူးမည်' : 'Copy'}
              >
                {copiedId === `ph-${shop.id}-0` ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        )}

        {/* Secondary phones dropdown/expander if available */}
        {secondaryPhones.length > 0 && (
          <div className="mt-1">
            <button
              type="button"
              onClick={() => setShowAllPhones(!showAllPhones)}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer min-h-[44px] px-1 py-2"
            >
              <span>
                {showAllPhones
                  ? lang === 'my'
                    ? 'အခြားဖုန်းများ ဝှက်မည် ▲'
                    : 'Hide extra phones ▲'
                  : lang === 'my'
                  ? `+ အခြားဖုန်း (${secondaryPhones.length}) ခု ကြည့်မည် ▼`
                  : `+${secondaryPhones.length} more phones ▼`}
              </span>
            </button>
            {showAllPhones && (
              <div className="mt-1 space-y-1 pl-2 border-l-2 border-slate-200">
                {secondaryPhones.map((ph, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-0.5">
                    <a href={`tel:${ph}`} className="text-emerald-700 font-bold hover:underline">
                      {ph}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyText(`ph-${shop.id}-${idx + 1}`, ph)}
                      className="text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] p-2.5 flex items-center justify-center"
                    >
                      {copiedId === `ph-${shop.id}-${idx + 1}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* [v7.6.40] Details — KPay, address, and notes share ONE
            bordered box with compact lines (were three separate
            boxes). Same text, same copy button. */}
        {/* [v7.6.64 repair] Grid view had no no-location fallback
            at all: same wording as the compact view, shown when
            there are no coordinates and no address. The box opens
            for that case too, so the fallback renders even with no
            KPay/address/notes. Map links and coords display are
            unchanged. */}
        {(shop.kpayNumber || primaryAddress || shop.generalNotes || (!hasMapCoords && !primaryAddress)) && (
          <div className="mt-1.5 bg-slate-50 rounded-xl border border-slate-200 p-2 space-y-1.5">
            {shop.kpayNumber && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-indigo-950 font-semibold min-w-0">
                  <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded text-[10px] font-black shrink-0">
                    KPay
                  </span>
                  <span className="truncate">{normalizedKpay || shop.kpayNumber}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(`kpay-${shop.id}`, normalizedKpay || shop.kpayNumber || '')}
                  className="min-h-[44px] min-w-[44px] p-2.5 hover:bg-indigo-100 text-indigo-600 rounded-md transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                  title={lang === 'my' ? 'KPay နံပါတ်ကူးမည်' : 'Copy KPay'}
                >
                  {copiedId === `kpay-${shop.id}` ? (
                    <Check className="w-3.5 h-3.5 text-indigo-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
            {primaryAddress && (
              <div className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 min-w-0 break-words">{primaryAddress}</span>
              </div>
            )}
            {!hasMapCoords && !primaryAddress && (
              <div className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 min-w-0 break-words">
                  {lang === 'my' ? 'တည်နေရာ မရှိသေးပါ' : 'No location saved yet'}
                </span>
              </div>
            )}
            {shop.generalNotes && (
              <div className="text-xs text-slate-600 italic line-clamp-2">
                📝 {shop.generalNotes}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ITEMS & LIVE PRICES ACCORDION */}
      <div className="border-t border-slate-100 bg-slate-50/50">
        <button
          type="button"
          onClick={() => setIsItemsExpanded(!isItemsExpanded)}
          className="w-full px-3.5 py-2.5 min-h-[44px] flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{lang === 'my' ? '🛒 ဈေးနှုန်း နှိုင်းယှဉ်' : '🛒 Compare Price'}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black">
              {(shop.items || []).length}
            </span>
          </span>
          <span className="text-slate-400 text-[11px] flex items-center gap-0.5">
            {isItemsExpanded ? (
              <>
                <span>{lang === 'my' ? 'ပိတ်မည်' : 'Hide'}</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>{lang === 'my' ? 'ကြည့်မည်' : 'View'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </span>
        </button>

        {isItemsExpanded && (
          <div className="px-3 pt-0.5 pb-2 space-y-1.5">
            {/* Disclaimer */}
            <div className="p-1 bg-rose-50 border border-rose-100 rounded-xl text-[10px] text-rose-800 flex items-start gap-1.5 leading-relaxed">
              <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
              <span>
                {lang === 'my'
                  ? 'အသုံးပြုသူများ ဖြည့်စွက်ချက်ဖြစ်ပြီး ဆော့ဖ်ဝဲလ်မှ တာဝန်မယူပါ။ ထည့်သွင်းသူ၏ တာဝန်သာ ဖြစ်ပါသည်။'
                  : 'Contributed voluntarily by users. App assumes no responsibility for accuracy.'}
              </span>
            </div>

            {/* [v7.6.41] Menu re-apply: re-check this shop's menu
                against the user's own purchase history through the
                same prompt as the save path. Full-width, directly
                under the disclaimer — visible the moment the menu is
                expanded, in both views. */}
            {onReapplyMenu && renderMenuReapplyButton()}

            {/* List of items */}
            {(shop.items || []).length === 0 ? (
              <div className="text-center py-3 text-slate-400 text-xs italic">
                {lang === 'my' ? 'ပစ္စည်းစာရင်း မထည့်ရသေးပါ။ အောက်တွင် ထည့်သွင်းနိုင်ပါသည်။' : 'No items listed yet. Add one below.'}
              </div>
            ) : (
              <div className="space-y-1 max-h-44 overflow-y-auto overflow-x-hidden pr-1">
                {(shop.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-1.5 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-slate-900 break-words">{item.name}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <span>{new Date(item.updatedAt).toLocaleDateString('en-GB')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100 text-xs">
                        {item.price.toLocaleString()} Ks
                      </span>
                      {/* [v7.5.82] Unit label only when the item has one —
                          unit-less items render exactly as before. */}
                      {item.unit ? (
                        <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap">
                          {menuUnitLabel(item.unit)}
                        </span>
                      ) : null}
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => onDeletePricingItem(shop, idx)}
                          className="min-h-[44px] min-w-[44px] p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer flex items-center justify-center"
                          title={lang === 'my' ? 'ပစ္စည်းဖျက်မည်' : 'Delete item'}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Price Item Form */}
            {canManage ? (
              <form onSubmit={handleAddItem} className="bg-white p-2 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'my' ? '+ ပစ္စည်းနှင့် ဈေးနှုန်း ဖြည့်စွက်ရန်' : '+ Add Item & Price'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={lang === 'my' ? 'ပစ္စည်းအမည်' : 'Item name'}
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    // [v7.5.86] Suggest item names already in the database.
                    list={addPriceDatalistId}
                    autoComplete="off"
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder={lang === 'my' ? 'ဈေးနှုန်း (Ks)' : 'Price (Ks)'}
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                  <datalist id={addPriceDatalistId}>
                    {addFormSuggestions.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                </div>
                {/* [v7.5.82] Per-unit basis of the price (default ခု). */}
                <select
                  value={newItemUnit}
                  onChange={(e) => {
                    setNewItemUnit(e.target.value);
                    if (e.target.value !== OTHER_MENU_UNIT) setNewItemCustomUnit('');
                  }}
                  aria-label={lang === 'my' ? 'ယူနစ်' : 'Unit'}
                  className="w-full px-2.5 py-2.5 min-h-[44px] bg-slate-50 text-base border border-slate-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                >
                  {menuUnitSelectOptions(knownUnits).map((u) => (
                    <option key={u.value} value={u.value}>
                      {lang === 'my' ? u.labelMy : u.labelEn}
                    </option>
                  ))}
                </select>
                {/* [v7.5.95 U1] 'အခြား' reveals a free-text unit; the
                    typed text IS the saved unit and reappears next time. */}
                {newItemUnit === OTHER_MENU_UNIT && (
                  <input
                    type="text"
                    value={newItemCustomUnit}
                    onChange={(e) => setNewItemCustomUnit(e.target.value)}
                    placeholder={lang === 'my' ? 'ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)' : 'Type a unit (e.g. per bottle)'}
                    className="w-full px-2.5 py-2.5 min-h-[44px] bg-amber-50 text-base border border-amber-200 rounded-lg outline-none text-slate-800 focus:bg-white"
                  />
                )}
                <button
                  type="submit"
                  disabled={isSubmittingItem || !newItemName.trim() || !newItemPrice.trim()}
                  className="w-full py-2.5 min-h-[44px] bg-slate-900 hover:bg-black disabled:opacity-50 text-white text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{lang === 'my' ? 'ဈေးနှုန်းအသစ် ထည့်သွင်းမည်' : 'Save Price'}</span>
                </button>
              </form>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                {lang === 'my' ? 'ဈေးနှုန်း ထည့်သွင်းရန် ဆိုင်ထည့်သူ သို့မဟုတ် admin ဖြစ်ရပါမည်။' : 'Only the shop adder or an admin can add prices.'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* CARD FOOTER ACTIONS */}
      {copyError && (
        <div className="px-3 py-1.5 bg-rose-50 border-t border-rose-200 text-[11px] font-semibold text-rose-700">
          {copyError}
        </div>
      )}
      <div className="p-2 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
        {!isPublic && (
          <div className="text-[11px] text-amber-700 font-medium truncate min-w-0">
            ⭐️ {lang === 'my' ? 'ကိုယ်ပိုင်မှတ်တမ်း' : 'Private'}
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {/* Maps Button */}
          <a
              href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1"
            title={lang === 'my' ? 'Google Maps တွင်ကြည့်ရန်' : 'View on Maps'}
          >
            <MapPin className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-semibold hidden sm:inline">{lang === 'my' ? 'မြေပုံ' : 'Map'}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>

          {/* Copy Full Info Button */}
          <button
            type="button"
            onClick={() =>
              handleCopyText(
                `full-${shop.id}`,
                `${shop.name}\n${phonesList.length > 0 ? `${lang === 'my' ? 'ဖုန်း' : 'Phone'}: ${phonesList.join(', ')}\n` : ''}${
                  locationString ? `${lang === 'my' ? 'တည်နေရာ' : 'Location'}: ${locationString}\n` : ''
                }${primaryAddress ? `${lang === 'my' ? 'လိပ်စာ' : 'Address'}: ${addressesList.join(' | ')}\n` : ''}${
                  shop.kpayNumber ? `KPay: ${normalizedKpay || shop.kpayNumber}\n` : ''
                }${shop.generalNotes ? `Note: ${shop.generalNotes}` : ''}`
              )
            }
            className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1 cursor-pointer"
            title={lang === 'my' ? 'အပြည့်အစုံ ကူးယူမည်' : 'Copy all info'}
          >
            {copiedId === `full-${shop.id}` ? (
              <>
                <Check className="w-3 h-3 text-emerald-600" />
                <span className="text-[10px] font-bold text-emerald-700">{lang === 'my' ? 'ကူးပြီး' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-slate-400" />
                <span className="text-[10px] font-semibold hidden sm:inline">{lang === 'my' ? 'ကူးမည်' : 'Copy'}</span>
              </>
            )}
          </button>

          {/* [v7.6.42] Edit/delete moved here from the header row: the
              header actions narrowed long shop names to 3 lines. Same
              handlers, same 44px targets, always visible, no extra tap. */}
          <button
            type="button"
            onClick={() => onOpenEdit(shop)}
            className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 flex items-center justify-center cursor-pointer"
            title={lang === 'my' ? 'ပြင်ဆင်မည်' : 'Edit'}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(shop.id, shop.name)}
              className="min-h-[44px] min-w-[44px] p-2.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-200 flex items-center justify-center cursor-pointer"
              title={lang === 'my' ? 'ဖျက်မည်' : 'Delete'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* [v7.5.81] Report — public shops only, never for the adder or
              the admin (they already have edit/delete). The contributor
              name truncates, so this row fits at 390px in both languages. */}
          {canReport && (
            <button
              type="button"
              onClick={() => onReport?.(shop)}
              className="min-h-[44px] px-2.5 py-2.5 text-slate-500 hover:text-slate-800 hover:bg-amber-50 rounded-lg transition-colors border border-slate-200 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              title={lang === 'my' ? 'ဆိုင်အချက်အလက် မှားနေကြောင်း အကြောင်းကြားမည်' : 'Report incorrect shop info'}
            >
              <span className="text-[11px] font-bold">⚠️ {lang === 'my' ? 'အကြောင်းကြား' : 'Report'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
