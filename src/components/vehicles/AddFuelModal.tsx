import React, { useState, useEffect, useMemo } from 'react';
import { X, Fuel, Gauge, CheckCircle2, Save, Trash2, Building2, TrendingUp, TrendingDown } from 'lucide-react';
import { FuelLog, Vehicle, Wallet } from '../../types';
import { useSyncedCustomGasStations } from '../../hooks/useSyncedCustomGasStations';
import { parseMyanmarNumber } from '../../utils/myanmarDigits';
import { HeadingInfoButton, useHeadingInfo } from '../HeadingInfo';
import type { Lang } from '../../utils/i18n';
import { nameOf, pick, pickTpl } from '../../utils/i18nText';

interface AddFuelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (log: Partial<FuelLog>) => void;
  onDelete?: (id: string) => void;
  editingLog?: FuelLog | null;
  vehicles: Vehicle[];
  wallets: Wallet[];
  selectedVehicleId?: string;
  lang: Lang;
  fuelLogs?: FuelLog[];
  // [v7.6.69] The global wallet pick (VehiclesView, from App):
  // when set, the form opens on the PICKED wallet (new and edit
  // alike). Without it today's vehicle-wallet default stands.
  initialWalletId?: string;
}

const DEFAULT_GAS_STATIONS = ['Denko', 'BOC', 'Max Energy'];

export const AddFuelModal: React.FC<AddFuelModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  editingLog,
  vehicles,
  wallets,
  selectedVehicleId,
  initialWalletId,
  lang,
  fuelLogs = [],
}) => {
  const [vehicleId, setVehicleId] = useState('');
  // [v7.6.64] Heading explanation behind an info icon.
  const fuelInfo = useHeadingInfo();
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [odometer, setOdometer] = useState<number | ''>('');
  const [liters, setLiters] = useState<number | ''>('');
  const [pricePerLiter, setPricePerLiter] = useState<number | ''>('');
  const [totalCost, setTotalCost] = useState<number | ''>('');
  const [isFullTank, setIsFullTank] = useState(true);
  const [odometerBroken, setOdometerBroken] = useState(false);
  const [fuelType, setFuelType] = useState('Octane 92');
  const [gasStation, setGasStation] = useState('Denko');
  const [customGasStation, setCustomGasStation] = useState('');

  const [customStations, setCustomStations] = useSyncedCustomGasStations();
  const [showStationManager, setShowStationManager] = useState(false);
  const [newStationName, setNewStationName] = useState('');

  const allStations = useMemo(() => {
    const seen = new Set<string>();
    const merged: string[] = [];
    DEFAULT_GAS_STATIONS.forEach((s) => {
      if (s && !seen.has(s)) { seen.add(s); merged.push(s); }
    });
    customStations.forEach((s) => {
      if (s && !seen.has(s)) { seen.add(s); merged.push(s); }
    });
    return merged;
  }, [customStations]);

  const handleAddStation = () => {
    const name = newStationName.trim();
    if (!name) return;
    if (allStations.includes(name)) {
      setGasStation(name);
      setNewStationName('');
      setShowStationManager(false);
      return;
    }
    setCustomStations((prev) => [...prev, name]);
    setGasStation(name);
    setNewStationName('');
    setShowStationManager(false);
  };

  const handleDeleteStation = (name: string) => {
    // [v7.5.60 D-N7] Bilingual confirm, not English-only.
    if (
      !window.confirm(
        pickTpl('"{0}" ကို ဆီဆိုင်စာရင်းမှ ဖျက်မလား?', 'Delete "{0}" from your stations?', lang, name)
      )
    )
      return;
    setCustomStations((prev) => prev.filter((s) => s !== name));
    if (gasStation === name) setGasStation(DEFAULT_GAS_STATIONS[0]);
  };

  const [walletId, setWalletId] = useState('');
  const [syncToExpense, setSyncToExpense] = useState(true);
  const [note, setNote] = useState('');

  const currentVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === vehicleId) || vehicles[0];
  }, [vehicles, vehicleId]);

  // Find the last fuel log for this vehicle to compare prices and odometer
  const lastLogForComparison = useMemo(() => {
    if (!fuelLogs || fuelLogs.length === 0) return null;
    const sorted = fuelLogs
      .filter(l => l.vehicleId === vehicleId && l.id !== editingLog?.id)
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        if (dateA !== dateB) return dateB - dateA;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
    let match = sorted.find(l => l.gasStation === gasStation && l.fuelType === fuelType);
    if (!match) match = sorted.find(l => l.fuelType === fuelType);
    if (!match) match = sorted[0];
    return match || null;
  }, [fuelLogs, vehicleId, editingLog, gasStation, fuelType]);

  useEffect(() => {
    // [v7.6.69] A valid global pick opens the form on the PICKED
    // wallet (edit and new alike); without one the branches below
    // keep today's log's-own / vehicle-wallet defaults.
    const pickedWalletId =
      initialWalletId && wallets.some((w) => w.id === initialWalletId)
        ? initialWalletId
        : null;
    if (editingLog) {
      setVehicleId(editingLog.vehicleId);
      setDate(editingLog.date);
      setOdometer(editingLog.odometer);
      setLiters(editingLog.liters);
      setPricePerLiter(editingLog.pricePerLiter);
      setTotalCost(editingLog.totalCost);
      setIsFullTank(editingLog.isFullTank);
      setOdometerBroken(!!editingLog.odometerBroken);
      setFuelType(editingLog.fuelType || 'Octane 92');
      const knownStations = new Set([...DEFAULT_GAS_STATIONS, ...customStations]);
      if (editingLog.gasStation && knownStations.has(editingLog.gasStation)) {
        setGasStation(editingLog.gasStation);
        setCustomGasStation('');
      } else {
        setGasStation('Other');
        setCustomGasStation(editingLog.gasStation || '');
      }
      setWalletId(pickedWalletId || editingLog.walletId);
      setSyncToExpense(editingLog.syncToExpense ?? true);
      setNote(editingLog.note || '');
    } else {
      const vId = selectedVehicleId || vehicles[0]?.id || '';
      const v = vehicles.find((item) => item.id === vId) || vehicles[0];
      setVehicleId(vId);
      setDate(new Date().toISOString().split('T')[0]);
      setOdometer(v?.currentOdometer ?? '');
      setLiters('');
      // [v7.5.60 D-N1] Default to the last log's price for this vehicle —
      // 3100 is only the fallback when there is no previous log.
      const vLogs = (fuelLogs || [])
        .filter((l) => l.vehicleId === vId && l.pricePerLiter > 0)
        .sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          if (dateA !== dateB) return dateB - dateA;
          return (b.createdAt || 0) - (a.createdAt || 0);
        });
      setPricePerLiter(vLogs[0]?.pricePerLiter || 3100);
      setTotalCost('');
      setIsFullTank(true);
      setOdometerBroken(false);
      setFuelType(v?.fuelType || 'Octane 92');
      setGasStation('Denko');
      setCustomGasStation('');
      const vehicleWalletExists = v?.walletId && wallets.some((w) => w.id === v.walletId);
      setWalletId(pickedWalletId || (vehicleWalletExists ? v!.walletId! : (wallets[0]?.id || '')));
      setSyncToExpense(true);
      setNote('');
    }
  }, [editingLog, isOpen, vehicles, selectedVehicleId, wallets, initialWalletId]);

  // Auto-calc logic: Liters = Total Cost / Price per Liter
  // [v7.5.55 D3] Myanmar digits (၀-၉) parse through parseMyanmarNumber.
  const handlePriceChange = (val: string) => {
    const num = val.trim() === '' ? '' : parseMyanmarNumber(val);
    const parsed = num === '' || Number.isNaN(num as number) ? '' : (num as number);
    setPricePerLiter(parsed);
    if (parsed !== '' && parsed > 0 && totalCost !== '') {
      setLiters(Number((Number(totalCost) / parsed).toFixed(2)));
    }
  };

  const handleTotalCostChange = (val: string) => {
    const num = val.trim() === '' ? '' : parseMyanmarNumber(val);
    const parsed = num === '' || Number.isNaN(num as number) ? '' : (num as number);
    setTotalCost(parsed);
    // [v7.5.55 C7] Cost 0 must recalculate liters to 0 too — the old
    // `num > 0` guard left the previous liters value standing.
    if (parsed !== '' && pricePerLiter !== '' && Number(pricePerLiter) > 0) {
      setLiters(Number((parsed / Number(pricePerLiter)).toFixed(2)));
    }
  };

  // [v7.5.60 D-S9] Liters is editable BOTH ways: typing liters fills the
  // total (liters × price/L), typing the total fills liters — the guide
  // used to say "enter liters" while the field was read-only.
  const handleLitersChange = (val: string) => {
    const num = val.trim() === '' ? '' : parseMyanmarNumber(val);
    const parsed = num === '' || Number.isNaN(num as number) ? '' : (num as number);
    setLiters(parsed);
    if (parsed !== '' && pricePerLiter !== '' && Number(pricePerLiter) > 0) {
      setTotalCost(Number((parsed * Number(pricePerLiter)).toFixed(0)));
    }
  };

  // [v7.5.55 D3] Number inputs accept Myanmar digits: parse text input
  // instead of relying on type="number", which cannot type ၀-၉.
  const handleNumberInput = (val: string): number | '' => {
    if (val.trim() === '') return '';
    const n = parseMyanmarNumber(val);
    return Number.isNaN(n) ? '' : n;
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !date || liters === '' || pricePerLiter === '' || totalCost === '') {
      return;
    }

    // Odometer Validation — ပြင်ဆင်နေချိန် (ယာဉ်မပြောင်းရင်) မိုင်တာမကြီးလည်း ရပါတယ်
    // [v7.5.50] အသစ်ထည့်ချိန်မှာလည်း လက်ရှိမိုင်တာနဲ့ တူရင် ရပါတယ် (ဥပမာ- ပြုပြင်ပြီး
    // တူညီသောမိုင်တာမှာ ဆီဖြည့်ခြင်း) — လက်ရှိထက် နည်းနေမှသာ ပိတ်ပါတယ်။
    // အတိအကျ ထပ်နေတဲ့ မှတ်တမ်းကိုတော့ အောက်က Double Entry စစ်ဆေးမှုက တားပါတယ်။
    const isEditingSameVehicle = !!editingLog && editingLog.vehicleId === vehicleId;
    if (!odometerBroken && !isEditingSameVehicle && currentVehicle && Number(odometer) < (currentVehicle.currentOdometer || 0)) {
      // [v7.5.51] Backfill: an older missed entry may legitimately have a lower
      // odometer. Ask instead of blocking — the vehicle odometer itself stays
      // at the highest reading (recalculation uses max), so this cannot lower it.
      const okBackfill = window.confirm(
        pickTpl('မိုင်တာ ({0}) သည် လက်ရှိ မိုင်တာ ({1}) ထက် နည်းနေပါသည်။ အဟောင်းမှတ်တမ်း ပြန်ဖြည့်တာလား?', 'Odometer ({0}) is lower than the current odometer ({1}). Is this a missed older entry?', lang, Number(odometer).toLocaleString('en-US'), (currentVehicle.currentOdometer || 0).toLocaleString('en-US'))
      );
      if (!okBackfill) return;
    }
    if (!odometerBroken && lastLogForComparison && Number(odometer) === lastLogForComparison.odometer) {
      // [v7.5.55 C1] The old check blocked ANY log whose odometer equalled
      // the last log — which is exactly the pre-filled current odometer, so
      // saving was blocked in the normal case. Block only a TRUE duplicate:
      // same odometer AND same date AND same station AND same amount.
      const station = gasStation === 'Other' ? customGasStation.trim() : gasStation;
      const isTrueDuplicate =
        lastLogForComparison.date === date &&
        (lastLogForComparison.gasStation || '') === (station || '') &&
        Number(lastLogForComparison.totalCost) === Number(totalCost);
      if (isTrueDuplicate) {
        alert(pick('ဤမှတ်တမ်းသည် ယခင်မှတ်တမ်းနှင့် အတိအကျ တူနေပါသည်။ (Double Entry ကာကြယ်ရန်)', 'This entry is an exact duplicate of the last entry. (Prevent Double Entry)', lang));
        return;
      }
    }

    const station = gasStation === 'Other' ? customGasStation.trim() : gasStation;
    
    // Save custom station if newly typed
    if (gasStation === 'Other' && station && !customStations.includes(station)) {
      setCustomStations((prev) => [...prev, station]);
    }

    const fuelId = editingLog?.id || `fuel_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    onSave({
      id: fuelId,
      transactionId: editingLog?.transactionId,
      vehicleId,
      vehicleName: currentVehicle?.name,
      date,
      // [v7.8.1] Broken odometer: keep last known reading, flag it;
      // expense saves normally, consumption calc skips the stretch.
      odometer: odometerBroken ? (currentVehicle?.currentOdometer || 0) : (Number(odometer) || 0),
      odometerBroken,
      liters: Number(liters),
      pricePerLiter: Number(pricePerLiter),
      totalCost: Number(totalCost),
      isFullTank,
      fuelType,
      gasStation: station || undefined,
      walletId: walletId || wallets[0]?.id || 'cash',
      syncToExpense,
      note: note.trim(),
      createdAt: editingLog?.createdAt || Date.now(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overscroll-none touch-none" onWheel={(e) => e.stopPropagation()}>
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white backdrop-blur-md shadow-xs shrink-0">
              <Fuel className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h3 className="font-bold text-base min-w-0">
                  {editingLog ? (pick('ဆီထည့်စာရင်း ပြင်ဆင်ရန်', 'Edit Fuel Entry', lang)) : (pick('ဆီထည့်စာရင်း အသစ်မှတ်ရန်', 'Log Fuel Fill-up', lang))}
                </h3>
                {/* [v7.6.64] Heading explanation behind an info icon. */}
                <HeadingInfoButton info={fuelInfo} lang={lang} tone="dark" />
              </div>
              {fuelInfo.open && (
              <p className="text-xs text-amber-100">
                {pick('ဆီစားနှုန်းနှင့် ကုန်ကျစရိတ်များကို အလိုအလျောက် တွက်ချက်မည်', 'Auto-calculates mileage & cost per km', lang)}
              </p>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto overflow-x-hidden overscroll-contain space-y-4 flex-1">
          {/* Vehicle Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {pick('ယာဉ် / ကား / ဆိုင်ကယ် ရွေးချယ်ရန် *', 'Select Vehicle *', lang)}
            </label>
            <select
              value={vehicleId}
              onChange={(e) => {
                setVehicleId(e.target.value);
                const selected = vehicles.find((v) => v.id === e.target.value);
                if (selected) {
                  setFuelType(selected.fuelType || 'Octane 92');
                  if (selected.walletId) setWalletId(selected.walletId);
                  // [v7.5.55 C11] Refresh the odometer prefill to the NEW
                  // vehicle's current odometer — never keep the old one's.
                  if (!editingLog) {
                    setOdometer(selected.currentOdometer ?? '');
                  } else {
                    // [v7.5.60 D-N13] Editing + vehicle changed: the old
                    // odometer belongs to the other vehicle — offer to
                    // refill from the new vehicle instead of leaving a
                    // stale value that only the "ယခင်:" hint contradicts.
                    const okRefill = window.confirm(
                      pickTpl('ယာဉ် ပြောင်းလိုက်ပါသည်။ မိုင်တာကို ယာဉ်အသစ်၏ လက်ရှိမိုင်တာ ({0} {1}) ဖြင့် ပြန်ဖြည့်မလား?', 'Vehicle changed. Refill the odometer with the new vehicle\'s current reading ({0} {1})?', lang, (selected.currentOdometer ?? 0).toLocaleString('en-US'), selected.odometerUnit || 'km')
                    );
                    if (okRefill) setOdometer(selected.currentOdometer ?? '');
                  }
                }
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium cursor-pointer"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} {v.plateNumber ? `(${v.plateNumber})` : ''} - {v.currentOdometer?.toLocaleString('en-US')} {v.odometerUnit || 'km'}
                </option>
              ))}
            </select>
          </div>

          {/* Date & Odometer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('ဆီထည့်သည့် ရက်စွဲ *', 'Date *', lang)}
              </label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  {pick('လက်ရှိ မိုင်/ကီလို *', 'Odometer (Current) *', lang)}
                </label>
                {currentVehicle && (
                  <span className="text-[10px] text-slate-500">
                    {pick('ယခင်:', 'Prev:', lang)} {currentVehicle.currentOdometer?.toLocaleString('en-US')} {currentVehicle.odometerUnit || 'km'}
                  </span>
                )}
              </div>
              <div className="relative">
                <Gauge className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" inputMode="decimal" required={!odometerBroken} disabled={odometerBroken} value={odometerBroken ? '' : odometer} onChange={(e) => setOdometer(handleNumberInput(e.target.value))} placeholder={odometerBroken ? pick('မိုင်းလစ် ပျက်နေ', 'Odometer broken', lang) : 'e.g. 45200'} className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono disabled:opacity-60" />
              </div>
            </div>
          </div>

          {/* [v7.8.1] Broken odometer toggle */}
          <label className="flex items-center gap-2.5 p-3 w-full bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <input type="checkbox" checked={odometerBroken} onChange={(e) => setOdometerBroken(e.target.checked)} className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer" />
            <span className="text-xs font-bold text-slate-800">
              {pick('မိုင်းလစ် ပျက်နေသည် (ဆီစရိတ် သိမ်းမည်၊ ဆီစားနှုန်း မတွက်ပါ)', 'Odometer broken (save expense, skip consumption)', lang)}
            </span>
          </label>

          {/* Price per Liter & Total Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('၁ လီတာ ဈေးနှုန်း (MMK) *', 'Price per Liter (MMK) *', lang)}
              </label>
              <input type="text" inputMode="decimal" required value={pricePerLiter} onChange={(e) => handlePriceChange(e.target.value)} placeholder="e.g. 3150" className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono" />
              {lastLogForComparison && lastLogForComparison.pricePerLiter > 0 && pricePerLiter && (
                <div className="text-[10px] mt-1 flex items-center gap-1">
                  <span className="text-slate-500">{pick('ယခင်ဈေး:', 'Prev:', lang)} {lastLogForComparison.pricePerLiter.toLocaleString('en-US')} Ks</span>
                  {Number(pricePerLiter) > lastLogForComparison.pricePerLiter ? (
                    <span className="text-rose-700 font-bold flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> +{Math.round(((Number(pricePerLiter) - lastLogForComparison.pricePerLiter) / lastLogForComparison.pricePerLiter) * 100)}%
                    </span>
                  ) : Number(pricePerLiter) < lastLogForComparison.pricePerLiter ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                      <TrendingDown className="w-3 h-3" /> {Math.round(((Number(pricePerLiter) - lastLogForComparison.pricePerLiter) / lastLogForComparison.pricePerLiter) * 100)}%
                    </span>
                  ) : (
                    <span className="text-slate-400">(Same)</span>
                  )}
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('ကျသင့်ငွေ စုစုပေါင်း (MMK) *', 'Total Cost (MMK) *', lang)}
              </label>
              <input type="text" inputMode="decimal" required value={totalCost} onChange={(e) => handleTotalCostChange(e.target.value)} placeholder="e.g. 100000" className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold text-amber-900" />
            </div>
          </div>

          {/* Liters (Auto Calculated — editable both ways) */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/70 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-xs text-amber-800 font-medium block">
                {pick('ဆီပမာဏ (လီတာ)', 'Fuel Liters', lang)}
              </span>
              <span className="text-[11px] text-amber-600">
                {totalCost && pricePerLiter
                  ? `${Number(totalCost).toLocaleString('en-US')} Ks ÷ ${Number(pricePerLiter).toLocaleString('en-US')} Ks/L`
                  : pick('လီတာ (သို့) စုစုပေါင်းကျသင့်ငွေ တစ်ခုခု ရိုက်လျှင် ကျန်တစ်ခုကို အလိုအလျောက် တွက်ပေးသည်', 'Enter liters or total cost — the other is calculated automatically', lang)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                inputMode="decimal"
                value={liters}
                onChange={(e) => handleLitersChange(e.target.value)}
                placeholder="0"
                className="w-32 px-2.5 py-1.5 text-right font-mono text-base font-bold text-amber-900 bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-xs font-bold text-amber-900">L</span>
            </div>
          </div>

          {/* Full Tank Toggle & Fuel Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center">
              <label className="flex items-center gap-2.5 p-3 w-full bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                <input type="checkbox" checked={isFullTank} onChange={(e) => setIsFullTank(e.target.checked)} className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer" />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    {pick('ဆီအပြည့်ထည့်ခြင်း', 'Full Tank Fill-up', lang)}
                  </span>
                </div>
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('ဆီအမျိုးအစား', 'Fuel Grade', lang)}
              </label>
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer">
                <option value="Octane 92">Octane 92</option>
                <option value="Octane 95">Octane 95</option>
                <option value="Diesel">Diesel</option>
                <option value="Premium Diesel">Premium Diesel</option>
                <option value="Octane 97">Octane 97</option>
                <option value="EV (Electric)">EV (Electric)</option>
                <option value="CNG">CNG</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Gas Station + Wallet */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {pick('ဆီဆိုင် အမည်', 'Gas Station', lang)}
                  </label>
                  <button type="button" onClick={() => setShowStationManager((v) => !v)} className="text-[10px] font-bold text-amber-700 hover:text-amber-900 hover:underline cursor-pointer">
                    {showStationManager ? (pick('✕ ပိတ်', '✕ Close', lang)) : (pick('⚙️ စီမံ', '⚙️ Manage', lang))}
                  </button>
                </div>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select value={gasStation} onChange={(e) => setGasStation(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer">
                    {allStations.map((gs) => (
                      <option key={gs} value={gs}>{gs}</option>
                    ))}
                    <option value="Other">{pick('➕ အခြား / အသစ်ရေးရန်', '➕ Other / Custom', lang)}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('ငွေပေးချေသည့် ပိုက်ဆံအိတ် *', 'Payment Wallet *', lang)}
                </label>
                <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer">
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {nameOf(w, lang)} ({w.balance.toLocaleString('en-US')} MMK)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {gasStation === 'Other' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('ဆီဆိုင် အမည် ရေးရန်', 'Enter Station Name', lang)}
                </label>
                <input type="text" value={customGasStation} onChange={(e) => setCustomGasStation(e.target.value)} placeholder="Station name..." className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            )}

            {showStationManager && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">{pick('⚙️ ဆီဆိုင် စီမံခန့်ခွဲမှု', '⚙️ Manage Stations', lang)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input type="text" value={newStationName} onChange={(e) => setNewStationName(e.target.value)} placeholder={pick('ဆီဆိုင် အသစ် အမည်...', 'New station name...', lang)} className="flex-1 px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  <button type="button" onClick={handleAddStation} className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer">+ Add</button>
                </div>
                {customStations.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto overflow-x-hidden pr-1">
                    {customStations.map((s) => (
                      <div key={s} className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-amber-200/70 text-xs">
                        <span className="text-slate-800 truncate min-w-0">{s}</span>
                        <button type="button" onClick={() => handleDeleteStation(s)} className="p-1 text-slate-400 hover:text-rose-700 rounded transition-colors cursor-pointer shrink-0"><X className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sync to Expense Checkbox */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={syncToExpense} onChange={(e) => setSyncToExpense(e.target.checked)} className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500 cursor-pointer" />
              <div>
                <span className="text-xs font-bold text-emerald-950 block">{pick('ငွေစာရင်း ထဲသို့ အလိုအလျောက် ထည့်သွင်းမည်', 'Auto-sync to Transactions as Expense', lang)}</span>
              </div>
            </label>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{pick('မှတ်စု', 'Note', lang)}</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder={pick('ဥပမာ - မန္တလေး ခရီးမထွက်မီ ဆီအပြည့်ဖြည့်ခြင်း', 'e.g. Highway trip fill-up', lang)} className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
            {editingLog && onDelete ? (
              <button type="button" onClick={() => { if (confirm(pick('ဤဆီထည့်မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?', 'Are you sure you want to delete this fuel record?', lang))) { onDelete(editingLog.id); onClose(); } }} className="px-3.5 py-2.5 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl font-medium flex items-center gap-1.5 transition-colors cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /><span>{pick('ဖျက်မည်', 'Delete', lang)}</span>
              </button>
            ) : <div />}
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors cursor-pointer">{pick('မလုပ်တော့ပါ', 'Cancel', lang)}</button>
              <button type="submit" className="px-5 py-2.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-md shadow-amber-600/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95">
                <Save className="w-3.5 h-3.5" /><span>{pick('✓ သိမ်းမည်', '✓ Save', lang)}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
