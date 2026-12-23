import { Vehicle, FuelLog, VehicleMaintenance, TirePressureLog, VehicleServiceType } from '../types';
import type { Lang } from './i18n';
import { pick, pickTpl } from './i18nText';
import { getLocalDateString } from './dateUtils';

export interface EnrichedFuelLog extends FuelLog {
  calculatedDistance?: number;
  calculatedEfficiency?: number; // km/L
  calculatedCostPerDistance?: number; // MMK per km
  isFirstFill?: boolean; // [v6.1.4] true only for the earliest fuel log
}

export interface FuelStats {
  totalSpent: number;
  totalLiters: number;
  totalDistance: number;
  avgEfficiency: number; // km/L
  avgPricePerLiter: number;
  latestPricePerLiter: number;
  priceChangeDiff: number; // MMK difference vs previous
  priceChangePercent: number; // % change vs previous
  bestEfficiency: number;
  worstEfficiency: number;
}

export interface MaintenanceLifespanItem {
  id: string;
  vehicleId: string;
  serviceType: VehicleServiceType;
  title: string;
  date: string;
  odometer: number;
  cost: number;
  // [v7.6.49] Service fee carried through the lifespan projection
  // so history cards can show the parts + labor breakdown.
  laborCost?: number;
  sparePartBrand?: string;
  workshopName?: string;
  expectedLifespanKm?: number;
  expectedLifespanDays?: number;
  daysUsed?: number;
  kmUsed?: number;
  costPerKm?: number;
}

export interface ServiceHealthStatus {
  serviceType: VehicleServiceType;
  labelMy: string;
  labelEn: string;
  iconName: string;
  lastServiceDate?: string;
  lastServiceOdometer?: number;
  lastCost?: number;
  expectedLifespanKm: number;
  expectedLifespanDays: number;
  kmDrivenSinceLast: number;
  daysSinceLast: number;
  remainingKm: number;
  remainingDays: number;
  status: 'good' | 'due_soon' | 'overdue' | 'not_recorded';
  healthPercent: number; // 0 to 100% (100 = full life left, 0 = due/overdue)
}

export const SERVICE_TYPE_CONFIG: Record<
  VehicleServiceType,
  { labelMy: string; labelEn: string; labelTh?: string; labelZh?: string; defaultLifespanKm: number; defaultLifespanDays: number }
> = {
  license_renewal: {
    labelMy: '🪪 လိုင်စင် သက်တမ်းတိုးခြင်း',
    labelEn: '🪪 License Renewal', labelTh: '🪪 ต่ออายุใบอนุญาต', labelZh: '🪪 牌照续期',
    defaultLifespanKm: 0,
    defaultLifespanDays: 365,
  },
  engine_oil: {
    labelMy: 'အင်ဂျင်ဝိုင်',
    labelEn: 'Engine Oil', labelTh: 'น้ำมันเครื่อง (Engine Oil)', labelZh: '发动机机油',
    defaultLifespanKm: 5000,
    defaultLifespanDays: 180, // 6 months
  },
  oil_filter: {
    labelMy: 'ဝိုင်စစ်',
    labelEn: 'Oil Filter', labelTh: 'กรองน้ำมันเครื่อง (Oil Filter)', labelZh: '机油滤清器',
    defaultLifespanKm: 10000,
    defaultLifespanDays: 360,
  },
  air_filter: {
    labelMy: 'လေစစ်',
    labelEn: 'Air Filter', labelTh: 'กรองอากาศ (Air Filter)', labelZh: '空气滤清器',
    defaultLifespanKm: 15000,
    defaultLifespanDays: 360,
  },
  // [v7.6.44] Part H — Fuel Filter: distinct from the oil filter.
  fuel_filter: {
    labelMy: 'ဆီစစ်',
    labelEn: 'Fuel Filter', labelTh: 'กรองน้ำมันเชื้อเพลิง (Fuel Filter)', labelZh: '燃油滤清器',
    defaultLifespanKm: 30000,
    defaultLifespanDays: 720,
  },
  brake_pads: {
    labelMy: 'ဘရိတ်ရှူး/ပြား',
    labelEn: 'Brake Pads', labelTh: 'ผ้าเบรก (Brake Pads)', labelZh: '刹车片',
    defaultLifespanKm: 25000,
    defaultLifespanDays: 720,
  },
  // [v7.6.44] Part H — Brake Fluid: distinct from brake pads.
  brake_fluid: {
    labelMy: 'ဘရိတ်ဆီ',
    labelEn: 'Brake Fluid', labelTh: 'น้ำมันเบรก (Brake Fluid)', labelZh: '刹车油',
    defaultLifespanKm: 40000,
    defaultLifespanDays: 720,
  },
  tires: {
    labelMy: 'တာယာအသစ်လဲလှယ်ခြင်း',
    labelEn: 'Tire Replacement', labelTh: 'เปลี่ยนยางใหม่ (Tires)', labelZh: '更换轮胎',
    defaultLifespanKm: 45000,
    defaultLifespanDays: 1080, // 3 years
  },
  battery: {
    labelMy: 'ဘက်ထရီအသစ်',
    labelEn: 'Battery', labelTh: 'แบตเตอรี่ใหม่ (Battery)', labelZh: '新电瓶',
    defaultLifespanKm: 50000,
    defaultLifespanDays: 720, // 2 years
  },
  spark_plugs: {
    labelMy: 'ပလပ်',
    labelEn: 'Spark Plugs', labelTh: 'หัวเทียน (Spark Plugs)', labelZh: '火花塞',
    defaultLifespanKm: 30000,
    defaultLifespanDays: 720,
  },
  transmission_fluid: {
    labelMy: 'ဂီယာဝိုင်',
    labelEn: 'Transmission Fluid', labelTh: 'น้ำมันเกียร์ (Gear/ATF Fluid)', labelZh: '变速箱油',
    defaultLifespanKm: 40000,
    defaultLifespanDays: 720,
  },
  coolant: {
    labelMy: 'ရေတိုင်ကီ အအေးခံရည်',
    labelEn: 'Radiator Coolant', labelTh: 'น้ำหล่อเย็นหม้อน้ำ (Coolant)', labelZh: '散热器冷却液',
    defaultLifespanKm: 40000,
    defaultLifespanDays: 720,
  },
  // [v7.6.44] Part G — Fan Belt: the rubber belt driving the
  // alternator / AC / power steering. 60,000 km or 4 years.
  fan_belt: {
    labelMy: 'ပန်ကာကြိုး',
    labelEn: 'Fan Belt', labelTh: 'สายพานพัดลม (Fan Belt)', labelZh: '风扇皮带',
    defaultLifespanKm: 60000,
    defaultLifespanDays: 1460, // 4 years
  },
  // [v7.6.44] Part H — Timing Belt: the engine-internal timing
  // belt (distinct from the fan belt — a break can damage the
  // engine). 90,000 km or 5 years.
  timing_belt: {
    labelMy: 'တိုင်မင်ကြိုး',
    labelEn: 'Timing Belt', labelTh: 'สายพานไทม์มิ่ง (Timing Belt)', labelZh: '正时皮带',
    defaultLifespanKm: 90000,
    defaultLifespanDays: 1825, // 5 years
  },
  wheel_alignment: {
    labelMy: 'ဘီးချိန်ခြင်း',
    labelEn: 'Wheel Alignment', labelTh: 'ตั้งศูนย์ล้อ (Wheel Alignment)', labelZh: '四轮定位',
    defaultLifespanKm: 10000,
    defaultLifespanDays: 180,
  },
  suspension: {
    labelMy: 'ရှော့ဘား/အောက်ပိုင်း',
    labelEn: 'Suspension & Shocks', labelTh: 'ช่วงล่าง/โช้ก (Suspension)', labelZh: '悬挂与减震',
    defaultLifespanKm: 60000,
    defaultLifespanDays: 1080,
  },
  // [v7.6.44] Part H — Wiper Blades: TIME-ONLY (0 km, the same
  // pattern as license_renewal). Rubber ages by time, not distance.
  wiper_blades: {
    labelMy: 'ဝိုင်ပါ',
    labelEn: 'Wiper Blades', labelTh: 'ใบปัดน้ำฝน (Wiper Blades)', labelZh: '雨刮片',
    defaultLifespanKm: 0,
    defaultLifespanDays: 365,
  },
  general_repair: {
    labelMy: 'အထွေထွေ ပြုပြင်ထိန်းသိမ်းမှု',
    labelEn: 'General Repair', labelTh: 'ซ่อมบำรุงทั่วไป', labelZh: '一般维修',
    defaultLifespanKm: 10000,
    defaultLifespanDays: 180,
  },
  other: {
    labelMy: 'အခြား အပိုပစ္စည်းလဲလှယ်မှု',
    labelEn: 'Other Spare Parts', labelTh: 'เปลี่ยนอะไหล่อื่น ๆ', labelZh: '其他零部件更换',
    defaultLifespanKm: 10000,
    defaultLifespanDays: 180,
  },
};

/**
 * Process fuel logs sorted ascending by date and odometer to compute exact km/L and distance
 */
export function enrichFuelLogs(fuelLogs: FuelLog[]): EnrichedFuelLog[] {
  // Sort by date ascending, then odometer ascending
  const sorted = [...fuelLogs].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.odometer - b.odometer;
  });

  const enriched: EnrichedFuelLog[] = [];
  let prevFullTankLog: FuelLog | null = null;
  // [v7.8.1] A broken-odometer log breaks the stretch: it yields no
  // efficiency, contributes no litres/cost, and the next good log
  // becomes the new baseline with no efficiency of its own.
  let gapPending = false;
  let partialLitersSinceLastFull = 0;
  // [v7.5.55 C23] Partial fills' cost also belongs to the distance driven
  // since the last full tank — a full tank's cost-per-km must include it,
  // and a partial fill gets no cost-per-km of its own (its fuel covers
  // distance that has not been driven yet).
  let partialCostSinceLastFull = 0;

  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    let distance: number | undefined;
    let efficiency: number | undefined;
    let costPerDist: number | undefined;

    if (current.odometerBroken) {
      gapPending = true;
    } else if (gapPending) {
      // First good reading after the gap: new baseline only.
      prevFullTankLog = current;
      partialLitersSinceLastFull = 0;
      partialCostSinceLastFull = 0;
      gapPending = false;
      enriched.push({ ...current, calculatedDistance: undefined, calculatedEfficiency: undefined, calculatedCostPerDistance: undefined, isFirstFill: i === 0 });
      continue;
    } else if (prevFullTankLog && current.odometer > prevFullTankLog.odometer) {
      distance = current.odometer - prevFullTankLog.odometer;
      const effectiveLiters = current.liters + partialLitersSinceLastFull;
      if (current.isFullTank && effectiveLiters > 0) {
        efficiency = Number((distance / effectiveLiters).toFixed(2));
        costPerDist = Number(((current.totalCost + partialCostSinceLastFull) / distance).toFixed(1));
      }
    } else if (i > 0 && current.odometer > sorted[i - 1].odometer) {
      distance = current.odometer - sorted[i - 1].odometer;
      if (current.isFullTank) {
        costPerDist = Number(((current.totalCost + partialCostSinceLastFull) / distance).toFixed(1));
      }
    }

    // [v7.7.2 D-2] An odometer-regression log (below the last sane
    // full tank — typo/backfill/cross-device) must NOT become the
    // new baseline: it inflated the next efficiency (26.67 vs the
    // true 20 km/L). It also contributes no litres/cost to the
    // stretch, matching the hand-computed figure from the last
    // sane baseline.
    const isRegression = !current.odometerBroken && !!prevFullTankLog && current.odometer <= prevFullTankLog.odometer;
    if (isRegression) {
      distance = undefined;
      efficiency = undefined;
      costPerDist = undefined;
    } else if (current.odometerBroken) {
      // Broken log: never a baseline, never partial accumulation.
    } else if (current.isFullTank) {
      prevFullTankLog = current;
      partialLitersSinceLastFull = 0;
      partialCostSinceLastFull = 0;
    } else {
      partialLitersSinceLastFull += current.liters;
      partialCostSinceLastFull += current.totalCost;
    }

    enriched.push({
      ...current,
      calculatedDistance: distance,
      calculatedEfficiency: efficiency,
      calculatedCostPerDistance: costPerDist,
      // [v6.1.4] Only the earliest log (i === 0) is the "first ever fill-up"
      isFirstFill: i === 0,
    });
  }

  // Return in descending order (latest first) for display
  return enriched.reverse();
}

/**
 * Calculate overall fuel statistics
 */
export function calculateFuelStats(logs: FuelLog[]): FuelStats {
  if (logs.length === 0) {
    return {
      totalSpent: 0,
      totalLiters: 0,
      totalDistance: 0,
      avgEfficiency: 0,
      avgPricePerLiter: 0,
      latestPricePerLiter: 0,
      priceChangeDiff: 0,
      priceChangePercent: 0,
      bestEfficiency: 0,
      worstEfficiency: 0,
    };
  }

  const enriched = enrichFuelLogs(logs);
  const totalSpent = logs.reduce((sum, l) => sum + l.totalCost, 0);
  const totalLiters = logs.reduce((sum, l) => sum + l.liters, 0);

  const efficiencyEntries = enriched
    .map((l) => ({ eff: l.calculatedEfficiency, dist: l.calculatedDistance }))
    .filter(
      (e): e is { eff: number; dist: number } =>
        typeof e.eff === 'number' && e.eff > 0 && typeof e.dist === 'number' && e.dist > 0
    );

  // [v7.5.55 C23] Distance-weighted average efficiency — a 500 km stretch
  // at 20 km/L must count far more than a 50 km stretch at 10 km/L.
  const totalEffDistance = efficiencyEntries.reduce((s, e) => s + e.dist, 0);
  const avgEfficiency =
    efficiencyEntries.length > 0 && totalEffDistance > 0
      ? Number(
          (
            efficiencyEntries.reduce((s, e) => s + e.eff * e.dist, 0) / totalEffDistance
          ).toFixed(2)
        )
      : 0;

  const efficiencies = efficiencyEntries.map((e) => e.eff);
  const bestEfficiency = efficiencies.length > 0 ? Math.max(...efficiencies) : 0;
  const worstEfficiency = efficiencies.length > 0 ? Math.min(...efficiencies) : 0;

  const odometers = logs.filter((l) => !l.odometerBroken).map((l) => l.odometer).filter((o) => o > 0);
  const minOdo = odometers.length > 0 ? Math.min(...odometers) : 0;
  const maxOdo = odometers.length > 0 ? Math.max(...odometers) : 0;
  const totalDistance = maxOdo > minOdo ? maxOdo - minOdo : 0;

  const avgPricePerLiter = totalLiters > 0 ? Math.round(totalSpent / totalLiters) : 0;

  // Price difference vs previous
  const sortedByDateDesc = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  const latestPricePerLiter = sortedByDateDesc[0]?.pricePerLiter || 0;
  const previousPrice = sortedByDateDesc[1]?.pricePerLiter || latestPricePerLiter;
  const priceChangeDiff = latestPricePerLiter - previousPrice;
  const priceChangePercent =
    previousPrice > 0 ? Number(((priceChangeDiff / previousPrice) * 100).toFixed(1)) : 0;

  return {
    totalSpent,
    totalLiters,
    totalDistance,
    avgEfficiency,
    avgPricePerLiter,
    latestPricePerLiter,
    priceChangeDiff,
    priceChangePercent,
    bestEfficiency,
    worstEfficiency,
  };
}

/**
 * [v6.1.10] Calculate cost per km across all vehicle expenses.
 * Total Cost = Fuel + Maintenance + Tire
 * Distance = max(fuel odometer) - min(fuel odometer) — from fuel logs only
 */
export interface CostPerKmResult {
  costPerKm: number | null;
  totalCost: number;
  totalDistance: number;
  fuelLogCount: number;
  hasEnoughData: boolean;
}

export function calculateCostPerKm(
  fuelLogs: FuelLog[],
  maintenanceLogs: VehicleMaintenance[],
  tireLogs: TirePressureLog[]
): CostPerKmResult {
  const fuelTotal = fuelLogs.reduce((s, l) => s + (Number(l.totalCost) || 0), 0);
  const maintTotal = maintenanceLogs.reduce((s, l) => s + (Number(l.cost) || 0), 0);
  const tireTotal = tireLogs.reduce((s, l) => s + (Number(l.cost) || 0), 0);
  const totalCost = fuelTotal + maintTotal + tireTotal;

  const odometers = fuelLogs
    .filter((l) => !l.odometerBroken)
    .map((l) => Number(l.odometer) || 0)
    .filter((o) => o > 0);

  let totalDistance = 0;
  if (odometers.length >= 2) {
    totalDistance = Math.max(...odometers) - Math.min(...odometers);
  }

  const hasEnoughData = odometers.length >= 2 && totalDistance > 0;

  return {
    costPerKm: hasEnoughData ? Number((totalCost / totalDistance).toFixed(2)) : null,
    totalCost,
    totalDistance,
    fuelLogCount: fuelLogs.length,
    hasEnoughData,
  };
}

/**
 * Fuel price chart points generator for Recharts
 */
/**
 * Calculate Spare Part Lifespan by comparing consecutive maintenance of each service type
 */
export function calculateMaintenanceLifespans(
  maintenances: VehicleMaintenance[]
): MaintenanceLifespanItem[] {
  // Sort ascending by date & odometer
  const sorted = [...maintenances].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.odometer - b.odometer;
  });

  const lastRecordedByService = new Map<VehicleServiceType, VehicleMaintenance>();
  const result: MaintenanceLifespanItem[] = [];

  for (const m of sorted) {
    const prev = lastRecordedByService.get(m.serviceType);
    let daysUsed: number | undefined;
    let kmUsed: number | undefined;
    let costPerKm: number | undefined;

    if (prev) {
      const prevTime = new Date(prev.date).getTime();
      const currTime = new Date(m.date).getTime();
      daysUsed = Math.max(0, Math.floor((currTime - prevTime) / (1000 * 60 * 60 * 24)));
      if (m.odometer > prev.odometer) {
        kmUsed = m.odometer - prev.odometer;
        if (kmUsed > 0 && m.cost > 0) {
          costPerKm = Number((m.cost / kmUsed).toFixed(2));
        }
      }
    }

    lastRecordedByService.set(m.serviceType, m);

    result.push({
      id: m.id,
      vehicleId: m.vehicleId,
      serviceType: m.serviceType,
      title: m.title,
      date: m.date,
      odometer: m.odometer,
      cost: m.cost,
      laborCost: m.laborCost,
      sparePartBrand: m.sparePartBrand,
      workshopName: m.workshopName,
      expectedLifespanKm: m.expectedLifespanKm,
      expectedLifespanDays: m.expectedLifespanDays,
      daysUsed,
      kmUsed,
      costPerKm,
    });
  }

  // Latest first
  return result.reverse();
}

/**
 * Calculate health and upcoming service status for essential vehicle parts
 */
export function calculateServiceHealthStatuses(
  vehicle: Vehicle,
  maintenances: VehicleMaintenance[]
): ServiceHealthStatus[] {
  const currentOdo = vehicle.currentOdometer || 0;
  const now = Date.now();

  const serviceTypes: VehicleServiceType[] = [
    'engine_oil',
    'oil_filter',
    'air_filter',
    'fuel_filter',
    'brake_pads',
    'brake_fluid',
    'tires',
    'battery',
    'spark_plugs',
    'transmission_fluid',
    'coolant',
    'fan_belt',
    'timing_belt',
    'wheel_alignment',
    'suspension',
    'wiper_blades',
    'general_repair',
    'other',
    'license_renewal',
  ];

  return serviceTypes.map((type) => {
    const config = SERVICE_TYPE_CONFIG[type];
    const matching = maintenances
      .filter((m) => m.vehicleId === vehicle.id && m.serviceType === type)
      .sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer);

    const latest = matching[0];

    if (!latest) {
      return {
        serviceType: type,
        labelMy: config.labelMy,
        labelEn: config.labelEn,
        iconName: type,
        expectedLifespanKm: config.defaultLifespanKm,
        expectedLifespanDays: config.defaultLifespanDays,
        kmDrivenSinceLast: 0,
        daysSinceLast: 0,
        remainingKm: config.defaultLifespanKm,
        remainingDays: config.defaultLifespanDays,
        status: 'not_recorded',
        // [v7.5.55 C20] Never-serviced is NOT healthy — 0/neutral, never a
        // full green bar. VehiclesView renders this grey with a မမှတ်ရသေး pill.
        healthPercent: 0,
      };
    }

    const expKm = latest.expectedLifespanKm || config.defaultLifespanKm;
    const expDays = latest.expectedLifespanDays || config.defaultLifespanDays;

    const kmDrivenSinceLast = Math.max(0, currentOdo - latest.odometer);
    const lastDateMs = new Date(latest.date).getTime();
    const daysSinceLast = Math.max(0, Math.floor((now - lastDateMs) / (1000 * 60 * 60 * 24)));

    const remainingKm = expKm - kmDrivenSinceLast;
    const remainingDays = expDays - daysSinceLast;

    let status: ServiceHealthStatus['status'] = 'good';
    let healthPercent = 100;

    // [v7.6.44] Part H — time-only types (0 km lifespan, e.g.
    // license_renewal, wiper_blades) are judged by days alone: the
    // km branch would divide by zero (NaN health) and mark them
    // overdue on day one (remainingKm 0 <= 0). Judging by the
    // lifespan VALUE keeps any future 0-km type correct too.
    const isTimeOnly = expKm === 0;
    if (type === 'license_renewal' || isTimeOnly) {
      if (remainingDays <= 0) status = 'overdue';
      else if (remainingDays <= 30) status = 'due_soon';
      
      const daysRatio = Math.max(0, Math.min(1, remainingDays / expDays));
      healthPercent = Math.round(daysRatio * 100);
    } else {
      if (remainingKm <= 0 || remainingDays <= 0) {
        status = 'overdue';
      } else if (remainingKm <= 500 || remainingDays <= 15) {
        status = 'due_soon';
      }

      // Health percent based on remaining distance and time
      const kmRatio = Math.max(0, Math.min(1, remainingKm / expKm));
      const daysRatio = Math.max(0, Math.min(1, remainingDays / expDays));
      healthPercent = Math.round(Math.min(kmRatio, daysRatio) * 100);
    }

    return {
      serviceType: type,
      labelMy: config.labelMy,
      labelEn: config.labelEn,
      iconName: type,
      lastServiceDate: latest.date,
      lastServiceOdometer: latest.odometer,
      lastCost: latest.cost,
      expectedLifespanKm: expKm,
      expectedLifespanDays: expDays,
      kmDrivenSinceLast,
      daysSinceLast,
      remainingKm,
      remainingDays,
      status,
      healthPercent,
    };
  });
}

/**
 * Format duration helper (e.g. "၅ လ ၁၂ ရက်" / "5 mos 12 days")
 */
export function formatDurationDays(days: number, lang: Lang): string {
  if (days <= 0) return pick('၀ ရက်', '0 days', lang);
  const months = Math.floor(days / 30);
  const remDays = days % 30;

  if (months === 0) {
    return pickTpl('{0} ရက်', '{0} days', lang, remDays);
  }
  if (remDays === 0) {
    return pickTpl('{0} လ', '{0} mos', lang, months);
  }
  return pickTpl('{0} လ {1} ရက်', '{0} mos {1} days', lang, months, remDays);
}

/**
 * [v7.5.7] Maintenance lifespan alerts.
 * Returns alerts at 50%, 75%, and 100km-to-due milestones.
 * For license renewals, uses day-based thresholds (90/30/14/7/3/0 days).
 */
export interface MaintenanceAlert {
  id: string;
  vehicleId: string;
  vehicleName: string;
  title: string;
  message: string;
  severity: 'danger' | 'warning' | 'info';
  createdAt: number;
  milestone: string;
}

export function getMaintenanceAlerts(
  vehicle: Vehicle,
  logs: VehicleMaintenance[],
  lang: Lang
): MaintenanceAlert[] {
  const out: MaintenanceAlert[] = [];
  const parseLocalMidnightMs = (dateStr: string): number => {
    const localStr = getLocalDateString(dateStr);
    const [y, m, d] = localStr.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
  };
  const todayStr = getLocalDateString();
  const todayMs = parseLocalMidnightMs(todayStr);

  logs.forEach((log) => {
    // License renewal — day-based (local time, never UTC shift; overdue alerts never silently drop)
    if (log.serviceType === 'license_renewal') {
      const days = Number(log.expectedLifespanDays) || 0;
      const baseStr = getLocalDateString(log.date);
      const [by, bm, bd] = baseStr.split('-').map(Number);
      const expiryDateObj = new Date(by, bm - 1, bd + days);
      const expiresAtMs = expiryDateObj.getTime();
      const expiresInDays = Math.round((expiresAtMs - todayMs) / 86400000);

      const milestones = [
        { d: 90, tag: '90d', sev: 'info' as const },
        { d: 30, tag: '30d', sev: 'info' as const },
        { d: 14, tag: '14d', sev: 'warning' as const },
        { d: 7,  tag: '7d',  sev: 'warning' as const },
        { d: 3,  tag: '3d',  sev: 'danger' as const },
        { d: 0,  tag: '0d',  sev: 'danger' as const },
      ];

      // [v7.7.2 D-3] The nearest PASSED milestone stays shown until
      // the next one: the old 3-day windows had silent gaps (50d and
      // 20d showed nothing if the app was not opened inside a window).
      const hit = [...milestones].reverse().find((m) => expiresInDays <= m.d)
        ? milestones.filter((m) => expiresInDays <= m.d).pop()
        : undefined;
      if (hit) {
        const expiryStr = getLocalDateString(expiryDateObj);
        const title =
          expiresInDays < 0
            ? lang === 'my'
              ? '🪪 ' + vehicle.name + ' — လိုင်စင် သက်တမ်းလွန်ပြီး ' + Math.abs(expiresInDays) + ' ရက် ရှိပါပြီ'
              : '🪪 ' + vehicle.name + ' — License EXPIRED ' + Math.abs(expiresInDays) + ' day(s) ago'
            : expiresInDays === 0
            ? lang === 'my'
              ? '🪪 ' + vehicle.name + ' — လိုင်စင် သက်တမ်း ဒီနေ့ ကုန်ဆုံးမည်'
              : '🪪 ' + vehicle.name + ' — License expires TODAY'
            : lang === 'my'
              ? '🪪 ' + vehicle.name + ' — လိုင်စင် သက်တမ်း ' + expiresInDays + ' ရက် ကျန်ရှိ'
              : '🪪 ' + vehicle.name + ' — License expires in ' + expiresInDays + ' day(s)';
        out.push({
          id: 'notif_license_' + log.id + '_' + hit.tag + '_' + log.date,
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          title,
          message:
            lang === 'my'
              ? 'သက်တမ်းကုန်ဆုံးရက်: ' + expiryStr + ' — သက်တမ်းတိုးရန် အချိန်ရောက်ပါပြီ'
              : 'Expiry: ' + expiryStr + ' — renewal due soon',
          severity: hit.sev,
          createdAt: todayMs,
          milestone: hit.tag,
        });
      }
      return;
    }

    // Regular part — km-based
    if (!log.expectedLifespanKm || !log.odometer) return;
    const usedKm = vehicle.currentOdometer - log.odometer;
    const remainingKm = log.expectedLifespanKm - usedKm;
    if (remainingKm <= 0) {
      out.push({
        id: 'notif_maint_overdue_' + log.id + '_' + log.date,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        title:
          lang === 'my'
            ? '🔧 ' + vehicle.name + ' — ' + log.title + ' လဲရန် ကျော်လွန်နေပြီ'
            : '🔧 ' + vehicle.name + ' — ' + log.title + ' is OVERDUE',
        message:
          lang === 'my'
            ? 'ကျော်လွန်: ' + Math.abs(remainingKm).toLocaleString('en-US') + ' km — အမြန်ဆုံး လဲလှယ်ပါ'
            : 'Overdue by ' + Math.abs(remainingKm).toLocaleString('en-US') + ' km — replace ASAP',
        severity: 'danger',
        createdAt: todayMs,
        milestone: 'overdue',
      });
      return;
    }

    const pctUsed = (usedKm / log.expectedLifespanKm) * 100;
    let milestone = '';
    let sev: 'info' | 'warning' | 'danger' = 'info';
    if (pctUsed >= 75) { milestone = '75pct'; sev = 'warning'; }
    else if (pctUsed >= 50) { milestone = '50pct'; sev = 'info'; }

    if (remainingKm <= 100) {
      milestone = '100km';
      sev = 'warning';
    }

    if (milestone) {
      out.push({
        id: 'notif_maint_' + milestone + '_' + log.id + '_' + log.date,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        title:
          lang === 'my'
            ? '🔧 ' + vehicle.name + ' — ' + log.title + ' (' + milestone + ')'
            : '🔧 ' + vehicle.name + ' — ' + log.title + ' (' + milestone + ')',
        message:
          lang === 'my'
            ? 'ကျန်ရှိ ' + remainingKm.toLocaleString('en-US') + ' km (' + Math.round(pctUsed) + '% သုံးပြီး)'
            : remainingKm.toLocaleString('en-US') + ' km remaining (' + Math.round(pctUsed) + '% used)',
        severity: sev,
        createdAt: todayMs,
        milestone,
      });
    }
  });

  return out;
}
