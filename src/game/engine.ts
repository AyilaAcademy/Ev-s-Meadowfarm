import {
  ANIMAL_CLEAN_DURATION_MS,
  ANIMAL_ORDER,
  ANIMAL_SPECS,
  BABY_ANIMAL_SPECS,
  BULL_NAMES,
  COW_NAMES,
  CROPS,
  DEFAULT_NEIGHBORS,
  DEFAULT_WORKER_PROFILES,
  DUCK_NAMES,
  EXTRA_WORKER_PROFILES,
  FARM_DAY_DURATION_MS,
  FARM_WORKER_MAP,
  FARM_WORKERS,
  FARMHAND_TIERS,
  FIELD_COLS,
  FIELD_COUNT,
  FIELD_ROWS,
  GOAT_NAMES,
  HEN_NAMES,
  HORSE_NAMES,
  LEVEL_THRESHOLDS,
  MACHINERY,
  MAX_FIELD_COUNT,
  MAX_SCARECROWS,
  OWL_NAMES,
  PEN_UPGRADE_TIERS,
  PIG_NAMES,
  PLOTS_PER_FIELD,
  PRODUCTS,
  RANK_TITLES,
  SCARECROW_COST,
  SCARECROW_COVERAGE_PLOTS,
  SHEEP_NAMES,
  SHEEPDOG_NAMES,
  TOTAL_PLOTS,
  WOOL_CRAFT_RECIPE_MAP,
} from './data';
import { FarmSfxType } from './audio';
import {
  AnimalPenState,
  AnimalType,
  BabyAnimal,
  BullRideDifficulty,
  BullRideRecord,
  CanvasEffectEvent,
  CoFarmerGiftType,
  CraftedWoolProductId,
  CropId,
  CustomFarmerAvatar,
  DailyReport,
  FairJudgingResult,
  FairRibbonSpec,
  FarmAssistantState,
  FarmDayPhase,
  FARMER_AVATAR_IDS,
  FarmerProfile,
  FarmStaffingOverview,
  FarmState,
  FarmWorkerId,
  FarmWorkerProfile,
  IllAnimalEntry,
  LeaderboardEntry,
  MachineryId,
  MarketListing,
  PenUpgradeTierSpec,
  PlayStyleMode,
  PlotState,
  ProductId,
  RodeoBuckleSpec,
  RodeoEventId,
  RodeoRunRecord,
  SaleLesson,
  SavedProfileSummary,
  Season,
  SeasonalFairCategory,
  SeasonalFairEntry,
  SeasonalFairRibbonKind,
  Weather,
  WorkerRoleStaffing,
  WorkerZoneId,
} from './types';

export const HEALTH_ILL_THRESHOLD = 40;
export const HEALTH_RECOVER_THRESHOLD = 75;
export const MAX_BABIES_PER_PEN = 3;
export const BABY_MEADOW_GRADUATION_GIFT = 25;

export function getPenBuildingTier(pen: AnimalPenState): number {
  const raw = typeof pen.buildingTier === 'number' && Number.isFinite(pen.buildingTier)
    ? Math.floor(pen.buildingTier)
    : 0;
  return Math.max(0, Math.min(3, raw));
}

export function getPenCurrentTierSpec(
  animalType: AnimalType,
  pen: AnimalPenState
): PenUpgradeTierSpec {
  const tiers = PEN_UPGRADE_TIERS[animalType];
  const tier = getPenBuildingTier(pen);
  return tiers[Math.min(tier, tiers.length - 1)] || tiers[0];
}

export function getNextPenUpgrade(
  animalType: AnimalType,
  pen: AnimalPenState
): PenUpgradeTierSpec | null {
  const tiers = PEN_UPGRADE_TIERS[animalType];
  const tier = getPenBuildingTier(pen);
  return tier + 1 < tiers.length ? tiers[tier + 1] : null;
}

export function getPenMaxCount(animalType: AnimalType, pen: AnimalPenState): number {
  return getPenCurrentTierSpec(animalType, pen).maxAdults;
}

export function getPenMaxBabies(animalType: AnimalType, pen: AnimalPenState): number {
  return getPenCurrentTierSpec(animalType, pen).maxBabies;
}

export function getFarmFieldCount(state: Pick<FarmState, 'plots'>): number {
  return Math.max(FIELD_COUNT, Math.floor(state.plots.length / PLOTS_PER_FIELD));
}

export function getUnlockedPenCount(state: Pick<FarmState, 'animals'>): number {
  return ANIMAL_ORDER.filter((type) => Boolean(state.animals?.[type]?.unlocked)).length;
}

export function getMachineryTier(
  state: Pick<FarmState, 'machinery' | 'machineryTiers'>,
  id: MachineryId
): number {
  if (!state.machinery?.[id]) return 0;
  const spec = MACHINERY[id];
  const raw = state.machineryTiers?.[id];
  const maxTier = spec.fieldUpgrade ? 2 : 1;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(1, Math.min(maxTier, Math.floor(raw)));
  }
  return 1;
}

export function hasFieldWideMachinery(
  state: Pick<FarmState, 'machinery' | 'machineryTiers'>,
  id: MachineryId
): boolean {
  return getMachineryTier(state, id) >= 2;
}

export function isAnimalCleanNow(
  pen: AnimalPenState,
  index: number,
  nowMs: number = Date.now()
): boolean {
  const map = pen.cleanedAtByIndex;
  const ts = map ? map[String(index)] : undefined;
  if (typeof ts === 'number' && ts > 0) {
    return nowMs - ts < ANIMAL_CLEAN_DURATION_MS;
  }
  // Legacy fallback for saves created before 30-min timestamps existed
  if (!map || Object.keys(map).length === 0) {
    if (Array.isArray(pen.caredIndicesToday) && pen.caredIndicesToday.includes(index)) {
      return true;
    }
    if (pen.caredToday) {
      return true;
    }
  }
  return false;
}

export function getCleanMinutesRemaining(
  pen: AnimalPenState,
  index: number,
  nowMs: number = Date.now()
): number {
  const ts = pen.cleanedAtByIndex?.[String(index)];
  if (typeof ts !== 'number' || ts <= 0) return 0;
  const remainingMs = ANIMAL_CLEAN_DURATION_MS - (nowMs - ts);
  if (remainingMs <= 0) return 0;
  return Math.max(1, Math.min(30, Math.ceil(remainingMs / 60000)));
}

export function upgradeAnimalPen(state: FarmState, animalType: AnimalType): ActionOutcome {
  const pen = { ...state.animals[animalType] };
  const spec = ANIMAL_SPECS[animalType];
  if (!pen.unlocked) {
    return {
      state,
      message: `Unlock the ${spec.name} pasture first before upgrading!`,
      effects: [],
      sfx: 'click',
    };
  }

  const nextTier = getNextPenUpgrade(animalType, pen);
  if (!nextTier) {
    const current = getPenCurrentTierSpec(animalType, pen);
    return {
      state,
      message: `Your ${current.name} is already upgraded to the largest, prettiest level (${current.maxAdults} ${spec.name}, ${current.maxBabies} babies)!`,
      effects: [],
      sfx: 'click',
    };
  }

  if (state.coins < nextTier.cost) {
    return {
      state,
      message: `Need $${nextTier.cost} to upgrade to the ${nextTier.name} (fits ${nextTier.maxAdults} ${spec.name} & ${nextTier.maxBabies} babies).`,
      effects: [],
      sfx: 'click',
    };
  }

  pen.buildingTier = nextTier.tier;
  pen.happiness = Math.min(100, pen.happiness + 10);

  const xp = state.xp + 35;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins - nextTier.cost,
      xp,
      level: newLevel,
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + nextTier.cost,
      },
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message: `Upgraded to the ${nextTier.name}! Now holds up to ${nextTier.maxAdults} ${spec.name} & ${nextTier.maxBabies} babies — check out your new building on the Barnyard field!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType,
        label: `${nextTier.name}!`,
      },
    ],
    sfx: 'levelUp',
    leveledUp,
  };
}

/**
 * Automatically maps the device's current calendar date to the real-world season
 * (Spring: Mar 20–Jun 20, Summer: Jun 21–Sep 21, Autumn: Sep 22–Dec 20, Winter: Dec 21–Mar 19).
 */
export function getCurrentRealWorldSeason(date: Date = new Date()): Season {
  const month = date.getMonth() + 1; // 1..12
  const dayOfMonth = date.getDate(); // 1..31
  if (
    (month === 3 && dayOfMonth >= 20) ||
    month === 4 ||
    month === 5 ||
    (month === 6 && dayOfMonth <= 20)
  ) {
    return 'Spring';
  }
  if (
    (month === 6 && dayOfMonth >= 21) ||
    month === 7 ||
    month === 8 ||
    (month === 9 && dayOfMonth <= 21)
  ) {
    return 'Summer';
  }
  if (
    (month === 9 && dayOfMonth >= 22) ||
    month === 10 ||
    month === 11 ||
    (month === 12 && dayOfMonth <= 20)
  ) {
    return 'Autumn';
  }
  return 'Winter';
}

export function getDayKey(state: Pick<FarmState, 'year' | 'season' | 'day'>): string {
  return `Y${state.year}-${state.season}-D${state.day}`;
}

export function getAnimalDisplayName(type: AnimalType, index: number): string {
  const lists: Record<AnimalType, string[]> = {
    chickens: HEN_NAMES,
    ducks: DUCK_NAMES,
    cows: COW_NAMES,
    goats: GOAT_NAMES,
    sheep: SHEEP_NAMES,
    horses: HORSE_NAMES,
    bulls: BULL_NAMES,
    pigs: PIG_NAMES,
    sheepdog: SHEEPDOG_NAMES,
    owls: OWL_NAMES,
  };
  return lists[type]?.[index] || `${ANIMAL_SPECS[type].singular} #${index + 1}`;
}

export function getAnimalHealths(pen: AnimalPenState): number[] {
  const count = Math.max(0, pen.count);
  if (count === 0) return [];
  const defaultHp = Math.max(55, Math.min(100, Math.round(pen.happiness || 90)));
  return Array.from({ length: count }, (_, i) => {
    const val = pen.animalHealths?.[i];
    return typeof val === 'number' && Number.isFinite(val)
      ? Math.max(5, Math.min(100, Math.round(val)))
      : defaultHp;
  });
}

export function getIllIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const healths = getAnimalHealths(pen);
  const existing = new Set((pen.illIndices ?? []).filter((idx) => idx >= 0 && idx < pen.count));
  healths.forEach((hp, idx) => {
    if (hp <= HEALTH_ILL_THRESHOLD) {
      existing.add(idx);
    }
  });
  return Array.from(existing).sort((a, b) => a - b);
}

export function getPenAverageHealth(pen: AnimalPenState): number {
  const healths = getAnimalHealths(pen);
  if (healths.length === 0) return 100;
  return Math.round(healths.reduce((sum, n) => sum + n, 0) / healths.length);
}

export function getAllIllAnimals(state: FarmState): IllAnimalEntry[] {
  const list: IllAnimalEntry[] = [];
  ANIMAL_ORDER.forEach((type) => {
    const pen = state.animals[type];
    if (!pen?.unlocked || pen.count <= 0) return;
    const healths = getAnimalHealths(pen);
    const illList = getIllIndices(pen);
    illList.forEach((idx) => {
      list.push({
        animalType: type,
        animalIndex: idx,
        name: getAnimalDisplayName(type, idx),
        speciesSingular: ANIMAL_SPECS[type].singular,
        health: healths[idx] ?? 35,
      });
    });
  });
  return list;
}

export function getFarmAverageAnimalHealth(state: FarmState): number {
  let total = 0;
  let count = 0;
  ANIMAL_ORDER.forEach((type) => {
    const pen = state.animals[type];
    if (!pen?.unlocked || pen.count <= 0) return;
    getAnimalHealths(pen).forEach((hp) => {
      total += hp;
      count += 1;
    });
  });
  return count > 0 ? Math.round(total / count) : 100;
}

const LEGACY_GUEST_PROFILE_ID = 'guest-farmer';
const STORAGE_KEY_SAVE = 'meadowbrook_farm_save_v1';
const STORAGE_KEY_PROFILES = 'evs_meadowfarm_profiles_v2';
const STORAGE_KEY_ACTIVE_PROFILE = 'evs_meadowfarm_active_profile_v2';
const STORAGE_KEY_FRIENDS = 'meadowbrook_farm_friends_v1';

export function formatTimeUntilNextDay(
  dayStartedAt: number,
  now = Date.now()
): { msLeft: number; shortLabel: string; longLabel: string; ready: boolean } {
  const safeStart = typeof dayStartedAt === 'number' && Number.isFinite(dayStartedAt) ? dayStartedAt : now;
  const elapsed = Math.max(0, now - safeStart);
  const msLeft = Math.max(0, FARM_DAY_DURATION_MS - elapsed);

  if (msLeft <= 0) {
    return {
      msLeft: 0,
      shortLabel: 'Sunrise!',
      longLabel: 'a new farm morning is starting now',
      ready: true,
    };
  }

  const totalSeconds = Math.ceil(msLeft / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    const shortLabel = `${hours}h ${String(minutes).padStart(2, '0')}m`;
    const longLabel =
      minutes > 0
        ? `${hours} ${hours === 1 ? 'hour' : 'hours'} and ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
        : `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    return { msLeft, shortLabel, longLabel, ready: false };
  }

  const shortLabel = `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  const longLabel =
    minutes > 0
      ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} and ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
      : `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
  return { msLeft, shortLabel, longLabel, ready: false };
}

export interface FarmDayPhaseInfo {
  phase: FarmDayPhase;
  label: 'Morning' | 'Afternoon' | 'Night';
  progress: number;
  nextPhaseLabel: 'Afternoon' | 'Night' | 'Sunrise';
  nextPhaseShortCountdown: string;
}

function formatShortDurationMs(ms: number): string {
  const safeMs = Math.max(0, ms);
  if (safeMs <= 0) return 'now';
  const totalSeconds = Math.ceil(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  }
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

export function getFarmDayPhase(dayStartedAt: number, now = Date.now()): FarmDayPhaseInfo {
  const safeStart = typeof dayStartedAt === 'number' && Number.isFinite(dayStartedAt) ? dayStartedAt : now;
  const elapsed = Math.max(0, now - safeStart);
  const progress = Math.max(0, Math.min(1, elapsed / FARM_DAY_DURATION_MS));
  const phaseDuration = FARM_DAY_DURATION_MS / 3;

  if (progress < 1 / 3) {
    return {
      phase: 'morning',
      label: 'Morning',
      progress,
      nextPhaseLabel: 'Afternoon',
      nextPhaseShortCountdown: formatShortDurationMs(phaseDuration - elapsed),
    };
  }
  if (progress < 2 / 3) {
    return {
      phase: 'afternoon',
      label: 'Afternoon',
      progress,
      nextPhaseLabel: 'Night',
      nextPhaseShortCountdown: formatShortDurationMs(phaseDuration * 2 - elapsed),
    };
  }
  return {
    phase: 'night',
    label: 'Night',
    progress,
    nextPhaseLabel: 'Sunrise',
    nextPhaseShortCountdown: formatShortDurationMs(FARM_DAY_DURATION_MS - elapsed),
  };
}

export function getLevelFromXp(xp: number): number {
  let lvl = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      lvl = i + 1;
    }
  }
  return lvl;
}

export function getRankTitle(level: number): string {
  return RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)] || 'Master Farmer';
}

export function getXpProgress(xp: number, level: number): { current: number; needed: number; pct: number } {
  const prev = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const next = LEVEL_THRESHOLDS[level] ?? prev + 600;
  const current = Math.max(0, xp - prev);
  const needed = Math.max(1, next - prev);
  return { current, needed, pct: Math.min(100, Math.round((current / needed) * 100)) };
}

export function rollWeather(season: Season): Weather {
  const r = Math.random();
  if (season === 'Spring') {
    if (r < 0.36) return 'Rainy';
    if (r < 0.72) return 'Sunny';
    return 'Partly Cloudy';
  }
  if (season === 'Summer') {
    if (r < 0.52) return 'Sunny';
    if (r < 0.8) return 'Warm Breeze';
    if (r < 0.92) return 'Partly Cloudy';
    return 'Rainy';
  }
  if (season === 'Autumn') {
    if (r < 0.36) return 'Partly Cloudy';
    if (r < 0.66) return 'Sunny';
    if (r < 0.88) return 'Rainy';
    return 'Crisp Frost';
  }
  // Winter
  if (r < 0.58) return 'Crisp Frost';
  if (r < 0.85) return 'Partly Cloudy';
  return 'Sunny';
}

export function getSupplyLabel(level: number): string {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  const labels = ['Almost Gone', 'Low', 'Normal', 'Plentiful', 'Overflowing'];
  return labels[clamped - 1];
}

export function getDemandLabel(level: number): string {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  const labels = ['Very Quiet', 'Slow', 'Steady', 'Busy', 'Huge Line!'];
  return labels[clamped - 1];
}

export function computeSupplyDemandPrice(
  basePrice: number,
  supplyLevel: number,
  demandLevel: number
): { price: number; trend: 'high' | 'steady' | 'low'; multiplier: number } {
  const s = Math.max(1, Math.min(5, Math.round(supplyLevel)));
  const d = Math.max(1, Math.min(5, Math.round(demandLevel)));
  const diff = d - s; // -4 to +4

  const multiplierMap: Record<number, number> = {
    4: 1.44,
    3: 1.34,
    2: 1.24,
    1: 1.12,
    0: 1.0,
    [-1]: 0.9,
    [-2]: 0.8,
    [-3]: 0.72,
    [-4]: 0.64,
  };

  const multiplier = multiplierMap[diff] ?? 1.0;
  const price = Math.max(4, Math.round(basePrice * multiplier));
  const trend: 'high' | 'steady' | 'low' = diff >= 1 ? 'high' : diff <= -2 ? 'low' : 'steady';
  return { price, trend, multiplier };
}

export function hydrateMarketListing(listing: MarketListing): MarketListing {
  if (
    typeof listing.supplyLevel === 'number' &&
    typeof listing.demandLevel === 'number' &&
    typeof listing.soldToday === 'number'
  ) {
    return listing;
  }

  let supplyLevel = 3;
  let demandLevel = 3;
  if (listing.trend === 'high') {
    const ratio = listing.basePrice > 0 ? listing.price / listing.basePrice : 1.2;
    supplyLevel = ratio >= 1.3 ? 1 : 2;
    demandLevel = ratio >= 1.25 ? 5 : 4;
  } else if (listing.trend === 'low') {
    supplyLevel = 4;
    demandLevel = 2;
  }

  const computed = computeSupplyDemandPrice(listing.basePrice, supplyLevel, demandLevel);
  return {
    ...listing,
    price: listing.price || computed.price,
    supplyLevel,
    demandLevel,
    soldToday: 0,
  };
}

export function generateMarket(season: Season, day: number): Record<ProductId, MarketListing> {
  const result = {} as Record<ProductId, MarketListing>;
  const allIds = Object.keys(PRODUCTS) as ProductId[];

  let highCount = 0;
  let lowCount = 0;

  allIds.forEach((id) => {
    const meta = PRODUCTS[id];
    const base = meta.baseSellPrice;

    let supplyLevel = 3;
    let demandLevel = 3;
    let reason = 'Shelves and shoppers match evenly today for a fair normal price.';

    const roll = Math.random();

    if (id === 'pumpkins' && season === 'Autumn') {
      supplyLevel = 2;
      demandLevel = 5;
      reason = 'Families are baking autumn pies and carving pumpkins — lots of shoppers!';
    } else if (id === 'strawberries' && (season === 'Winter' || season === 'Autumn')) {
      supplyLevel = 1;
      demandLevel = 5;
      reason = 'Fresh berries are rare in cold weather, so tiny supply makes prices jump!';
    } else if ((id === 'sweater' || id === 'socks') && season === 'Autumn') {
      supplyLevel = 1;
      demandLevel = 5;
      reason = 'Crisp Autumn breezes have everyone shopping for cozy hand-knit sweaters and warm socks!';
    } else if ((id === 'winterHat' || id === 'scarf' || id === 'gloves') && season === 'Winter') {
      supplyLevel = 1;
      demandLevel = 5;
      reason = 'Chilly Winter snow makes hats, scarves, and knit gloves the hottest items at the market!';
    } else if (id === 'blanket' && (season === 'Autumn' || season === 'Winter')) {
      supplyLevel = 2;
      demandLevel = 5;
      reason = 'Cool evenings have families lining up for soft handmade wool blankets!';
    } else if (id === 'yarn' && (season === 'Autumn' || season === 'Winter')) {
      supplyLevel = 2;
      demandLevel = 4;
      reason = 'Neighborhood knitters want extra spun wool yarn for Fall & Winter crafting!';
    } else if ((id === 'eggs' || id === 'duckEggs' || id === 'milk' || id === 'goatMilk' || id === 'wool') && season === 'Winter') {
      supplyLevel = 2;
      demandLevel = 4;
      reason = 'Cozy winter baking, warm cocoa, and knit sweaters bring extra shoppers!';
    } else if (id === 'horseRides' && (season === 'Spring' || season === 'Summer' || season === 'Autumn')) {
      supplyLevel = 2;
      demandLevel = 4;
      reason = 'Sunny meadow weather makes families eager for scenic horseback trail rides!';
    } else if (id === 'kale' && season === 'Winter') {
      supplyLevel = 2;
      demandLevel = 4;
      reason = 'Sweet frost-kissed winter greens are scarce and in high demand!';
    } else if (id === 'corn' && season === 'Summer' && day >= 4) {
      supplyLevel = 2;
      demandLevel = 4;
      reason = 'Summer picnic week means everyone wants fresh sweet corn!';
    } else if (roll < 0.28) {
      supplyLevel = roll < 0.14 ? 1 : 2;
      demandLevel = roll < 0.14 ? 4 : 5;
      reason = 'Town shelves are running low while lots of shoppers want to buy today!';
    } else if (roll > 0.72) {
      supplyLevel = roll > 0.86 ? 5 : 4;
      demandLevel = roll > 0.86 ? 2 : 2;
      reason = 'Nearby farms dropped off big crates — overflowing shelves lower the price!';
    } else {
      const balanced = roll < 0.48 ? 3 : 2;
      supplyLevel = balanced;
      demandLevel = balanced;
      reason = 'Shelves and shoppers match evenly today for a fair normal price.';
    }

    const computed = computeSupplyDemandPrice(base, supplyLevel, demandLevel);
    if (computed.trend === 'high') highCount++;
    if (computed.trend === 'low') lowCount++;

    result[id] = {
      productId: id,
      price: computed.price,
      basePrice: base,
      trend: computed.trend,
      reason,
      supplyLevel,
      demandLevel,
      soldToday: 0,
    };
  });

  // Guarantee Eva always sees real Supply & Demand contrast every day (at least 2 High & 2 Low)
  const steadyIds = allIds.filter((id) => result[id].trend === 'steady');
  let cursor = 0;
  while (highCount < 2 && cursor < steadyIds.length) {
    const id = steadyIds[cursor++];
    const base = PRODUCTS[id].baseSellPrice;
    const computed = computeSupplyDemandPrice(base, 2, 4);
    result[id] = {
      ...result[id],
      supplyLevel: 2,
      demandLevel: 4,
      price: computed.price,
      trend: computed.trend,
      reason: 'Local bakers ran low today — strong shopper demand lifts the price!',
    };
    highCount++;
  }
  while (lowCount < 2 && cursor < steadyIds.length) {
    const id = steadyIds[cursor++];
    const base = PRODUCTS[id].baseSellPrice;
    const computed = computeSupplyDemandPrice(base, 4, 2);
    result[id] = {
      ...result[id],
      supplyLevel: 4,
      demandLevel: 2,
      price: computed.price,
      trend: computed.trend,
      reason: 'Extra crates arrived from nearby farms — full shelves cool down the price!',
    };
    lowCount++;
  }

  return result;
}

export function createInitialBarn(): Record<ProductId, number> {
  return {
    peas: 0,
    lettuce: 0,
    strawberries: 0,
    corn: 0,
    tomatoes: 0,
    hay: 6, // Starter hay for cows, goats, sheep & horses
    pumpkins: 0,
    carrots: 0,
    wheat: 6, // Starter wheat to feed laying hens free
    kale: 0,
    eggs: 0,
    duckEggs: 0,
    milk: 0,
    goatMilk: 0,
    wool: 0,
    horseRides: 0,
    yarn: 0,
    blanket: 0,
    sweater: 0,
    socks: 0,
    winterHat: 0,
    scarf: 0,
    gloves: 0,
  };
}

export function createInitialAnimals(): Record<AnimalType, AnimalPenState> {
  return {
    chickens: {
      type: 'chickens',
      unlocked: true,
      count: 2,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 78,
      readyProduce: 2, // Fresh morning eggs ready to collect & sell right away!
      daysUntilProduce: 1,
      milkedIndicesToday: [],
      eggsPerHenToday: [1, 1],
      fedIndicesToday: [],
      wateredIndicesToday: [],
      caredIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    cows: {
      type: 'cows',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 78,
      readyProduce: 0,
      daysUntilProduce: 1,
      milkedIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    goats: {
      type: 'goats',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 78,
      readyProduce: 0,
      daysUntilProduce: 1,
      milkedIndicesToday: [],
      shornIndicesToday: [],
      groomedIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    sheep: {
      type: 'sheep',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 78,
      readyProduce: 0,
      daysUntilProduce: 1,
      milkedIndicesToday: [],
      shornIndicesToday: [],
      groomedIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    horses: {
      type: 'horses',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 78,
      readyProduce: 0,
      daysUntilProduce: 1,
      milkedIndicesToday: [],
      shornIndicesToday: [],
      groomedIndicesToday: [],
      manurePilesToday: 0,
      babies: [],
      bredToday: false,
    },
    pigs: {
      type: 'pigs',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 80,
      readyProduce: 0,
      daysUntilProduce: 1,
      bristledIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    sheepdog: {
      type: 'sheepdog',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 88,
      readyProduce: 0,
      daysUntilProduce: 1,
      playedIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    ducks: {
      type: 'ducks',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 82,
      readyProduce: 0,
      daysUntilProduce: 1,
      collectedDuckIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    owls: {
      type: 'owls',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 86,
      readyProduce: 0,
      daysUntilProduce: 1,
      patrolledIndicesToday: [],
      babies: [],
      bredToday: false,
    },
    bulls: {
      type: 'bulls',
      unlocked: false,
      count: 0,
      fedToday: false,
      wateredToday: false,
      caredToday: false,
      happiness: 84,
      readyProduce: 0,
      daysUntilProduce: 1,
      babies: [],
      bredToday: false,
    },
  };
}

export function createInitialFarmState(
  profile?: Partial<FarmerProfile>,
  withTutorial = true
): FarmState {
  const plots: PlotState[] = [];
  for (let f = 0; f < FIELD_COUNT; f++) {
    for (let r = 0; r < FIELD_ROWS; r++) {
      for (let c = 0; c < FIELD_COLS; c++) {
        plots.push({
          id: f * PLOTS_PER_FIELD + r * FIELD_COLS + c,
          row: f * FIELD_ROWS + r,
          col: c,
          stage: 'fallow',
          cropId: null,
          growthDays: 0,
          wateredToday: false,
          composted: false,
          soilHealth: 85,
          lastFamily: null,
          withered: false,
        });
      }
    }
  }

  const currentSeason = getCurrentRealWorldSeason();
  const initialWeather: Weather = currentSeason === 'Winter' ? 'Partly Cloudy' : 'Sunny';

  return {
    profile: {
      id: profile?.id || `player-${Math.random().toString(36).slice(2, 8)}`,
      farmerName: profile?.farmerName?.trim() || 'Ev',
      farmName: profile?.farmName?.trim() || "Ev's Meadowfarm",
      avatarId: profile?.avatarId || 'sunflower',
      ...(profile?.customFarmer ? { customFarmer: { ...profile.customFarmer } } : {}),
      isGuest: Boolean(profile?.isGuest),
    },
    day: 1,
    dayStartedAt: Date.now(),
    season: currentSeason,
    year: 1,
    weather: initialWeather,
    tomorrowWeather: rollWeather(currentSeason),
    coins: 350,
    xp: 0,
    level: 1,
    compostBags: 0,
    pigBristles: 0,
    horseBrushes: 0,
    horseManure: 0,
    scarecrows: 0,
    selectedTool: 'till',
    selectedCrop: getBestCropForSeason(currentSeason, false),
    plots,
    animals: createInitialAnimals(),
    barn: createInitialBarn(),
    machinery: {
      composter: false,
      sprinklers: false,
      tractor: false,
      harvester: false,
      greenhouse: false,
    },
    market: generateMarket(currentSeason, 1),
    stats: {
      totalEarned: 0,
      totalSpent: 0,
      cropsHarvested: 0,
      animalGoodsCollected: 0,
      happyAnimalDays: 0,
      cropsRotatedCount: 0,
      daysPlayed: 1,
    },
    tutorialActive: withTutorial,
    tutorialStep: withTutorial ? 0 : 8,
    lastReport: null,
  };
}

export function canCropGrowInSeason(cropId: CropId, season: Season, hasGreenhouse: boolean): boolean {
  if (hasGreenhouse) return true;
  return CROPS[cropId].seasons.includes(season);
}

export function getBestCropForSeason(season: Season, hasGreenhouse: boolean): CropId {
  if (season === 'Spring') return 'peas';
  if (season === 'Summer') return 'corn';
  if (season === 'Autumn') return 'pumpkins';
  return hasGreenhouse ? 'strawberries' : 'kale';
}

export interface ActionOutcome {
  state: FarmState;
  message?: string;
  effects: CanvasEffectEvent[];
  sfx?: FarmSfxType;
  leveledUp?: boolean;
  saleLesson?: SaleLesson;
}

let effectSeq = 1;

export function checkCanPlantPlot(
  state: FarmState,
  plotIndex: number
): { canPlant: boolean; reason?: string } {
  const plot = state.plots[plotIndex];
  if (!plot) return { canPlant: false };
  const crop = CROPS[state.selectedCrop];
  if (!canCropGrowInSeason(crop.id, state.season, state.machinery.greenhouse)) {
    return {
      canPlant: false,
      reason: `${crop.name} grows best in ${crop.seasons.join(' or ')}. Try a ${state.season} crop (or unlock the Solar Greenhouse)!`,
    };
  }
  if (plot.stage !== 'tilled') {
    return {
      canPlant: false,
      reason: 'Till the grassy plot first to loosen the soil before digging holes to plant seeds!',
    };
  }
  if (state.coins < crop.seedCost) {
    return {
      canPlant: false,
      reason: `Need $${crop.seedCost} for ${crop.name} seeds. Sell goods at the Market or collect Eggs!`,
    };
  }
  return { canPlant: true };
}

export function applyPlotAction(
  state: FarmState,
  plotIndex: number,
  cropOverride?: CropId
): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot) return { state, effects: [] };

  const plots = state.plots.map((p) => ({ ...p }));
  const tool = state.selectedTool;
  const activeCropId = cropOverride ?? state.selectedCrop;
  let coins = state.coins;
  let xp = state.xp;
  let compostBags = state.compostBags;
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let tutorialStep = state.tutorialStep;
  const effects: CanvasEffectEvent[] = [];
  let message: string | undefined;
  let sfx: ActionOutcome['sfx'] = 'click';

  const composterTier = getMachineryTier(state, 'composter');
  const sprinklerTier = getMachineryTier(state, 'sprinklers');
  const tractorTier = getMachineryTier(state, 'tractor');
  const harvesterTier = getMachineryTier(state, 'harvester');
  const hasTractor = tractorTier >= 1;
  const hasFieldTractor = tractorTier >= 2;
  const hasSprinklers = sprinklerTier >= 1;
  const hasFieldSprinklers = sprinklerTier >= 2;
  const hasHarvester = harvesterTier >= 1;
  const hasFieldHarvester = harvesterTier >= 2;
  const hasGreenhouse = state.machinery.greenhouse;
  const targetField = Math.floor(plotIndex / PLOTS_PER_FIELD);
  const isInTargetField = (p: PlotState) => Math.floor(p.id / PLOTS_PER_FIELD) === targetField;
  const isInTargetRow = (p: PlotState) => p.row === plot.row;

  // Helper to apply XP & check level up
  const finish = (): ActionOutcome => {
    const newLevel = getLevelFromXp(xp);
    const leveledUp = newLevel > state.level;
    return {
      state: {
        ...state,
        selectedCrop: activeCropId,
        plots,
        coins,
        xp,
        level: newLevel,
        compostBags,
        barn,
        stats,
        tutorialStep,
      },
      message,
      effects,
      sfx: leveledUp ? 'levelUp' : sfx,
      leveledUp,
    };
  };

  if (tool === 'till') {
    const targetIndices = hasFieldTractor
      ? [
          ...(plots[plotIndex].stage === 'fallow' || plots[plotIndex].withered ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetField(p) && p.id !== plotIndex && (p.stage === 'fallow' || p.withered))
            .map((p) => p.id),
        ]
      : hasTractor
      ? [
          ...(plots[plotIndex].stage === 'fallow' || plots[plotIndex].withered ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetRow(p) && p.id !== plotIndex && (p.stage === 'fallow' || p.withered))
            .map((p) => p.id),
        ]
      : [plotIndex];

    let tilledCount = 0;
    const tilledRows = new Set<number>();
    targetIndices.forEach((idx) => {
      const p = plots[idx];
      if (p.stage === 'fallow' || p.withered) {
        p.stage = 'tilled';
        p.cropId = null;
        p.growthDays = 0;
        p.withered = false;
        p.wateredToday = state.weather === 'Rainy';
        tilledCount++;
        tilledRows.add(p.row);
        effects.push({ id: effectSeq++, type: 'till', plotIndex: idx, label: 'Tilled' });
      }
    });

    if (tilledCount === 0) {
      message = hasFieldTractor
        ? `Every plot in Field ${targetField + 1} is already tilled or growing a crop!`
        : hasTractor
        ? 'Every plot in this row is already tilled or growing a crop!'
        : 'This plot is already tilled or growing a crop!';
      return { state, message, effects: [] };
    }

    if (hasTractor && tilledCount > 1) {
      Array.from(tilledRows)
        .sort((a, b) => a - b)
        .forEach((rowIdx, i) => {
          effects.push({
            id: effectSeq++,
            type: 'tractor',
            row: rowIdx,
            plotIndex: i === 0 ? plotIndex : undefined,
            label:
              i === 0
                ? hasFieldTractor
                  ? `Field ${targetField + 1} Tilled (${tilledCount})`
                  : `Row Tilled (${tilledCount})`
                : undefined,
          });
        });
      message = hasFieldTractor
        ? `Field Tractor tilled Field ${targetField + 1} (${tilledCount} plots)!`
        : `Tractor tilled ${tilledCount} plots in this row!`;
      sfx = 'tractor';
    } else {
      sfx = 'till';
    }
    xp += tilledCount * 3;
    if (state.tutorialActive && tutorialStep === 0) {
      tutorialStep = 1;
    }
    return finish();
  }

  if (tool === 'plant') {
    const crop = CROPS[activeCropId];
    if (!canCropGrowInSeason(crop.id, state.season, hasGreenhouse)) {
      message = `${crop.name} grows best in ${crop.seasons.join(' or ')}. Try a ${state.season} crop (or unlock the Solar Greenhouse)!`;
      return { state, message, effects: [] };
    }

    const candidateIndices = hasFieldTractor
      ? [
          ...(plots[plotIndex].stage === 'tilled' ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetField(p) && p.id !== plotIndex && p.stage === 'tilled')
            .map((p) => p.id),
        ]
      : hasTractor
      ? [
          ...(plots[plotIndex].stage === 'tilled' ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetRow(p) && p.id !== plotIndex && p.stage === 'tilled')
            .map((p) => p.id),
        ]
      : plots[plotIndex].stage === 'tilled'
      ? [plotIndex]
      : [];

    if (candidateIndices.length === 0) {
      message = hasFieldTractor
        ? `Till Field ${targetField + 1} first before planting seeds!`
        : hasTractor
        ? 'Till this row first before planting seeds!'
        : 'Till the grassy plot first before planting seeds!';
      return { state, message, effects: [] };
    }

    let plantedCount = 0;
    const plantedRows = new Set<number>();
    for (const idx of candidateIndices) {
      if (coins < crop.seedCost) break;
      const p = plots[idx];
      coins -= crop.seedCost;
      stats.totalSpent += crop.seedCost;
      p.stage = 'planted';
      p.cropId = crop.id;
      p.growthDays = 0;
      p.withered = false;
      p.dryDays = 0;
      p.wateredToday = state.weather === 'Rainy';

      // Crop rotation reward!
      if (p.lastFamily && p.lastFamily !== crop.soilFamily) {
        stats.cropsRotatedCount += 1;
        p.soilHealth = Math.min(100, p.soilHealth + 6);
      }

      plantedCount++;
      plantedRows.add(p.row);
      effects.push({
        id: effectSeq++,
        type: 'plant',
        plotIndex: idx,
        label: `-${crop.seedCost}$`,
        color: crop.color,
      });
    }

    if (plantedCount === 0) {
      message = `Need $${crop.seedCost} for ${crop.name} seeds. Sell goods at the Market or collect Eggs!`;
      return { state, message, effects: [] };
    }

    if (hasTractor && plantedCount > 1) {
      Array.from(plantedRows)
        .sort((a, b) => a - b)
        .forEach((rowIdx, i) => {
          effects.push({
            id: effectSeq++,
            type: 'tractor',
            row: rowIdx,
            plotIndex: i === 0 ? plotIndex : undefined,
            label: i === 0 ? `Planted ${plantedCount} ${crop.name}` : undefined,
          });
        });
      sfx = 'tractor';
      if (hasFieldTractor) {
        message =
          plantedCount < candidateIndices.length
            ? `Field Tractor planted ${plantedCount} ${crop.name} in Field ${targetField + 1} (remaining plots need more seed coins)!`
            : `Field Tractor planted Field ${targetField + 1} with ${plantedCount} ${crop.name}!`;
      } else {
        message =
          plantedCount < candidateIndices.length
            ? `Tractor planted ${plantedCount} ${crop.name} in this row (remaining plots need more seed coins)!`
            : `Tractor planted ${plantedCount} ${crop.name} across this row!`;
      }
    } else {
      sfx = 'plant';
    }
    xp += plantedCount * 5;
    if (state.tutorialActive && tutorialStep === 1) {
      tutorialStep = 2;
    }
    const afterPlanted = plots.filter((p) => p.stage === 'planted' && !p.withered).length;
    const neededNow = Math.ceil(afterPlanted / SCARECROW_COVERAGE_PLOTS);
    const ownedNow = Math.max(0, Math.floor(state.scarecrows ?? 0));
    if (!message && neededNow > ownedNow && afterPlanted >= 4 && afterPlanted % SCARECROW_COVERAGE_PLOTS === 0) {
      const more = neededNow - ownedNow;
      message = `You now have ${afterPlanted} planted crops! Add ${more} more ${more === 1 ? 'Scarecrow' : 'Scarecrows'} ($${SCARECROW_COST} each) to keep hungry crows away.`;
    }
    return finish();
  }

  if (tool === 'water') {
    const targetIndices = hasFieldSprinklers
      ? plots
          .filter((p) => isInTargetField(p) && p.stage === 'planted' && !p.withered && !p.wateredToday)
          .map((p) => p.id)
      : hasSprinklers
      ? plots
          .filter((p) => isInTargetRow(p) && p.stage === 'planted' && !p.withered && !p.wateredToday)
          .map((p) => p.id)
      : [plotIndex];

    let wateredCount = 0;
    const wateredRows = new Set<number>();
    targetIndices.forEach((idx) => {
      const p = plots[idx];
      if (p.stage === 'planted' && !p.withered && !p.wateredToday) {
        p.wateredToday = true;
        p.dryDays = 0;
        wateredCount++;
        wateredRows.add(p.row);
        effects.push({ id: effectSeq++, type: 'water', plotIndex: idx, label: 'Watered' });
      }
    });

    if (wateredCount === 0) {
      if (plot.stage === 'planted' && plot.withered) {
        message = 'This crop wilted without water! Use the Till Hoe to clear it and plant fresh seeds.';
      } else if (hasFieldSprinklers) {
        const hasGrowingInField = plots.some((p) => isInTargetField(p) && p.stage === 'planted' && !p.withered);
        message = hasGrowingInField
          ? `Every growing crop in Field ${targetField + 1} is already watered today!`
          : `Plant seeds in Field ${targetField + 1} first, then tap to sprinkle the entire field!`;
      } else if (hasSprinklers) {
        const hasGrowingInRow = plots.some((p) => isInTargetRow(p) && p.stage === 'planted' && !p.withered);
        message = hasGrowingInRow
          ? 'Every growing crop in this row is already watered today!'
          : 'Plant seeds in this row first, then tap to sprinkle the whole row!';
      } else if (plot.stage === 'planted' && plot.wateredToday) {
        message = 'This plot already has plenty of water today!';
      } else {
        message = 'Plant seeds in this plot first, then water them every day!';
      }
      return { state, message, effects: [] };
    }

    if (hasSprinklers && wateredCount > 1) {
      Array.from(wateredRows)
        .sort((a, b) => a - b)
        .forEach((rowIdx, i) => {
          effects.push({
            id: effectSeq++,
            type: 'sprinkler',
            row: rowIdx,
            plotIndex: i === 0 ? plotIndex : undefined,
          });
        });
      message = hasFieldSprinklers
        ? `Field Sprinklers watered Field ${targetField + 1} (${wateredCount} crops)!`
        : `Row Sprinklers watered ${wateredCount} crops in this row!`;
    }
    sfx = 'water';
    xp += wateredCount * 3;
    if (state.tutorialActive && tutorialStep === 2) {
      tutorialStep = 3;
    }
    return finish();
  }

  if (tool === 'compost') {
    if (compostBags <= 0) {
      const horsePen = state.animals.horses;
      const canAdoptMoreHorses =
        horsePen.unlocked && horsePen.count < getPenMaxCount('horses', horsePen);
      message =
        state.horseManure > 0
          ? `You have ${state.horseManure} shoveled Horse Manure! Visit the Horse Stable to mix it into FREE Compost Soil, or buy bagged Compost at the Market.`
          : canAdoptMoreHorses
          ? `Out of Compost! Shovel manure in the Horse Stable (adopt more horses for more FREE daily soil!) or buy bagged Compost ($${STORE_COMPOST_BAG_COST}) at the Market.`
          : `Out of Compost! Shovel horse manure in the Horse Stable tomorrow for free soil, or buy bagged Compost ($${STORE_COMPOST_BAG_COST}) at the Market.`;
      return { state, message, effects: [] };
    }

    const canFieldCompost = composterTier >= 2 || hasFieldTractor;
    const canRowCompost = composterTier >= 1;
    const needsCompost = (p: PlotState) => !(p.composted && p.soilHealth >= 95);
    const candidateIndices = canFieldCompost
      ? [
          ...(needsCompost(plots[plotIndex]) ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetField(p) && p.id !== plotIndex && needsCompost(p))
            .map((p) => p.id),
        ]
      : canRowCompost
      ? [
          ...(needsCompost(plots[plotIndex]) ? [plotIndex] : []),
          ...plots
            .filter((p) => isInTargetRow(p) && p.id !== plotIndex && needsCompost(p))
            .map((p) => p.id),
        ]
      : needsCompost(plots[plotIndex])
      ? [plotIndex]
      : [];

    if (candidateIndices.length === 0) {
      message = canFieldCompost
        ? `Every plot in Field ${targetField + 1} already has rich, healthy soil!`
        : canRowCompost
        ? 'Every plot in this row already has rich, healthy soil!'
        : 'This soil is already rich and healthy!';
      return { state, message, effects: [] };
    }

    let compostedCount = 0;
    const compostedRows = new Set<number>();
    for (const idx of candidateIndices) {
      if (compostBags <= 0) break;
      const p = plots[idx];
      compostBags = Math.max(0, compostBags - 1);
      p.composted = true;
      p.soilHealth = Math.min(100, p.soilHealth + 35);
      compostedCount++;
      compostedRows.add(p.row);
      effects.push({ id: effectSeq++, type: 'compost', plotIndex: idx, label: '+Manure Soil' });
    }

    xp += compostedCount * 8;
    if ((canFieldCompost || canRowCompost) && compostedCount > 1) {
      if (hasFieldTractor) {
        Array.from(compostedRows)
          .sort((a, b) => a - b)
          .forEach((rowIdx, i) => {
            effects.push({
              id: effectSeq++,
              type: 'tractor',
              row: rowIdx,
              plotIndex: i === 0 ? plotIndex : undefined,
              label: i === 0 ? `Field ${targetField + 1} Composted (${compostedCount})` : undefined,
            });
          });
        sfx = 'tractor';
      } else {
        sfx = 'compost';
      }
      const machineLabel = hasFieldTractor ? 'Field Tractor' : 'Compost Spreader';
      const areaLabel = canFieldCompost ? `Field ${targetField + 1}` : 'this row';
      if (compostedCount < candidateIndices.length && compostBags === 0) {
        message = `${machineLabel} composted ${compostedCount} plots in ${areaLabel} before your compost bags ran out!`;
      } else {
        message = `${machineLabel} enriched ${areaLabel} (${compostedCount} plots)!`;
      }
    } else {
      sfx = 'compost';
    }
    return finish();
  }

  if (tool === 'harvest') {
    const isMature = (p: PlotState) =>
      p.stage === 'planted' && p.cropId !== null && !p.withered && p.growthDays >= CROPS[p.cropId].growthDays;

    const targetIndices = hasFieldHarvester
      ? plots
          .filter((p) => isInTargetField(p) && isMature(p))
          .map((p) => p.id)
      : hasHarvester
      ? plots
          .filter((p) => isInTargetRow(p) && isMature(p))
          .map((p) => p.id)
      : isMature(plot)
      ? [plotIndex]
      : [];

    if (targetIndices.length === 0) {
      if (plot.withered) {
        message = 'This crop wilted! Use the Till Hoe to clear it and remember to water crops every day.';
      } else if (plot.stage === 'planted' && plot.cropId) {
        const left = CROPS[plot.cropId].growthDays - plot.growthDays;
        message = `${CROPS[plot.cropId].name} needs ${left} more ${left === 1 ? 'day' : 'days'} of watering to ripen!`;
      } else {
        message = hasFieldHarvester
          ? `No ripe crops in Field ${targetField + 1} yet — tap a field with ripe crops to harvest it!`
          : hasHarvester
          ? 'No ripe crops in this row yet — tap a row with ripe crops to harvest it!'
          : 'Tap a fully grown ripe crop to harvest it!';
      }
      return { state, message, effects: [] };
    }

    const coverage = getScarecrowCoverage(state);
    const allPlantedIds = state.plots
      .filter((p) => p.stage === 'planted' && !p.withered)
      .map((p) => p.id);
    const protectedPlotIds = new Set(allPlantedIds.slice(0, coverage.coveredPlots));

    let totalUnits = 0;
    let nibbledPlots = 0;
    const harvestedRows = new Set<number>();
    targetIndices.forEach((idx) => {
      const p = plots[idx];
      if (!p.cropId) return;
      const crop = CROPS[p.cropId];
      harvestedRows.add(p.row);

      // Realistic yield calculation: healthy soil, compost & Combine Harvester give bonus harvest!
      let qty = crop.yieldPerPlot;
      if (p.composted) qty += 1;
      if (p.soilHealth >= 80) qty += 1;
      else if (p.soilHealth < 45) qty = Math.max(1, qty - 1);
      if (hasHarvester) qty += 1;

      // Unprotected crops beyond scarecrow coverage can lose 1 yield to hungry crows!
      const isPlotProtected = protectedPlotIds.has(idx);
      if (!isPlotProtected && qty > 1) {
        qty -= 1;
        nibbledPlots += 1;
      }

      barn[crop.id] = (barn[crop.id] || 0) + qty;
      totalUnits += qty;
      stats.cropsHarvested += qty;

      // Update soil health based on crop biology (legumes restore nitrogen!)
      p.soilHealth = Math.max(25, Math.min(100, p.soilHealth + crop.nitrogenDelta));
      p.lastFamily = crop.soilFamily;
      p.stage = 'tilled';
      p.cropId = null;
      p.growthDays = 0;
      p.composted = false;
      p.wateredToday = state.weather === 'Rainy';

      const bonusXp = hasHarvester ? Math.round(crop.xpPerHarvest * 1.15) : crop.xpPerHarvest;
      xp += bonusXp;

      effects.push({
        id: effectSeq++,
        type: 'harvest',
        plotIndex: idx,
        label: isPlotProtected ? `+${qty} ${crop.name}` : `+${qty} ${crop.name} (Crow!)`,
        color: crop.color,
      });
    });

    if (nibbledPlots > 0) {
      const moreNeeded = Math.max(1, coverage.needed - coverage.owned);
      message = `Hungry crows nibbled ${nibbledPlots} unprotected ${nibbledPlots === 1 ? 'plot' : 'plots'} (-1 harvest)! Buy ${moreNeeded} more ${moreNeeded === 1 ? 'Scarecrow' : 'Scarecrows'} ($${SCARECROW_COST} each) to guard all your crops.`;
    } else if (hasHarvester && targetIndices.length > 1) {
      message = hasFieldHarvester
        ? `Field Harvester cleared Field ${targetField + 1} (+${totalUnits} crops)!`
        : `Combine Harvester cleared this row (+${totalUnits} crops)!`;
    }

    if (hasHarvester) {
      const rowsToSweep = Array.from(harvestedRows).sort((a, b) => a - b);
      rowsToSweep.forEach((rowIdx, idx) => {
        effects.push({
          id: effectSeq++,
          type: 'harvester',
          row: rowIdx,
          plotIndex: idx === 0 ? plotIndex : undefined,
        });
      });
    }

    sfx = 'harvest';
    if (state.tutorialActive && tutorialStep === 5) {
      tutorialStep = 6;
    }
    return finish();
  }

  return { state, effects: [] };
}

export function getNextFieldCost(currentPlotCount: number): number {
  const currentFields = Math.max(FIELD_COUNT, Math.floor(currentPlotCount / PLOTS_PER_FIELD));
  const extraOwned = Math.max(0, currentFields - FIELD_COUNT);
  return 75 + extraOwned * 35;
}

export function buyNewField(state: FarmState): ActionOutcome {
  const currentFields = Math.max(FIELD_COUNT, Math.floor(state.plots.length / PLOTS_PER_FIELD));
  if (currentFields >= MAX_FIELD_COUNT) {
    return {
      state,
      message: `Your farm already has all ${MAX_FIELD_COUNT} cropland fields (${MAX_FIELD_COUNT * PLOTS_PER_FIELD} plots)!`,
      effects: [],
      sfx: 'click',
    };
  }

  const cost = getNextFieldCost(state.plots.length);
  if (state.coins < cost) {
    return {
      state,
      message: `Need $${cost} to add Field ${currentFields + 1} (+${PLOTS_PER_FIELD} plots). Sell crops or animal goods at the Market!`,
      effects: [],
      sfx: 'click',
    };
  }

  const newFieldIndex = currentFields;
  const newPlots: PlotState[] = [];
  const effects: CanvasEffectEvent[] = [];

  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const id = newFieldIndex * PLOTS_PER_FIELD + r * FIELD_COLS + c;
      newPlots.push({
        id,
        row: newFieldIndex * FIELD_ROWS + r,
        col: c,
        stage: 'fallow',
        cropId: null,
        growthDays: 0,
        wateredToday: false,
        dryDays: 0,
        composted: false,
        soilHealth: 85,
        lastFamily: null,
        withered: false,
      });
    }
  }

  effects.push({
    id: effectSeq++,
    type: 'compost',
    plotIndex: newFieldIndex * PLOTS_PER_FIELD + 5,
    label: `Field ${newFieldIndex + 1} Ready!`,
    color: '#2D5A27',
  });

  const xp = state.xp + 30;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins - cost,
      xp,
      level: newLevel,
      plots: [...state.plots, ...newPlots],
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + cost,
      },
    },
    message: `Added Field ${newFieldIndex + 1} (+${PLOTS_PER_FIELD} plots)! Scroll down to till and plant your new land.`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

export interface AnimalValuation {
  price: number;
  maxPrice: number;
  careScore: number; // 0..100 combined score of happiness + today's care
  grade: 'Needs Care' | 'Fair Care' | 'Well-Cared-For' | 'Blue-Ribbon Care';
  isPrize: boolean;
  tip: string;
}

export function getAnimalSellPrice(
  animalType: AnimalType,
  pen: Pick<AnimalPenState, 'happiness' | 'fedToday' | 'wateredToday' | 'caredToday'>
): AnimalValuation {
  const baseCost = ANIMAL_SPECS[animalType].extraAnimalCost;
  const maxPrice = Math.round(baseCost * 1.5);

  // Daily care checklist gives immediate visible feedback when the child feeds, waters, and brushes!
  const dailyCareChecks =
    (pen.fedToday ? 1 : 0) + (pen.wateredToday ? 1 : 0) + (pen.caredToday ? 1 : 0);

  // Combine long-term happiness (85% weight) with today's completed care (15% weight)
  const careScore = Math.max(
    0,
    Math.min(100, Math.round(pen.happiness * 0.85 + (dailyCareChecks / 3) * 15))
  );

  // Smooth continuous worth multiplier from 0.50x (neglected) up to 1.50x (100% Blue-Ribbon Care)
  let multiplier: number;
  let grade: AnimalValuation['grade'];
  let isPrize = false;
  let tip: string;

  if (careScore < 50) {
    multiplier = 0.5 + (careScore / 50) * 0.18;
    grade = 'Needs Care';
    tip = 'Feed, water, and brush daily so your animals feel great and grow in value!';
  } else if (careScore < 76) {
    multiplier = 0.68 + ((careScore - 50) / 26) * 0.28;
    grade = 'Fair Care';
    tip =
      dailyCareChecks < 3
        ? 'Finish feeding, watering, and brushing today to raise their value right now!'
        : 'Keep caring for them each morning to reach Well-Cared-For value!';
  } else if (careScore < 90) {
    multiplier = 0.96 + ((careScore - 76) / 14) * 0.28;
    grade = 'Well-Cared-For';
    tip = `Almost Blue-Ribbon! Care daily to reach top value (up to $${maxPrice}).`;
  } else {
    multiplier = 1.24 + ((careScore - 90) / 10) * 0.26;
    grade = 'Blue-Ribbon Care';
    isPrize = true;
    tip = 'Top neighbor farm offer! Loving daily care makes healthy, prized animals.';
  }

  const price = Math.min(maxPrice, Math.max(10, Math.round(baseCost * multiplier)));

  return {
    price,
    maxPrice,
    careScore,
    grade,
    isPrize,
    tip,
  };
}

export function performAnimalCare(
  state: FarmState,
  animalType: AnimalType,
  action: 'feed' | 'water' | 'brush' | 'collect' | 'buy' | 'sell'
): ActionOutcome {
  const pen = { ...state.animals[animalType] };
  const spec = ANIMAL_SPECS[animalType];
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let coins = state.coins;
  let xp = state.xp;
  let tutorialStep = state.tutorialStep;
  const effects: CanvasEffectEvent[] = [];
  let message: string | undefined;
  let sfx: ActionOutcome['sfx'] = 'click';

  if (action === 'sell') {
    if (!pen.unlocked || pen.count <= 0) {
      return { state, message: `You don't have any ${spec.name.toLowerCase()} in this pasture to sell right now.`, effects: [] };
    }
    const valuation = getAnimalSellPrice(animalType, pen);
    const prevHealths = getAnimalHealths(pen);
    const prevIll = getIllIndices(pen);
    pen.count -= 1;
    pen.animalHealths = prevHealths.slice(0, pen.count);
    pen.illIndices = prevIll.filter((idx) => idx < pen.count);
    // Trim any daily interaction indices above the remaining animal count
    if (Array.isArray(pen.milkedIndicesToday)) {
      pen.milkedIndicesToday = pen.milkedIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.shornIndicesToday)) {
      pen.shornIndicesToday = pen.shornIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.groomedIndicesToday)) {
      pen.groomedIndicesToday = pen.groomedIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.bristledIndicesToday)) {
      pen.bristledIndicesToday = pen.bristledIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.playedIndicesToday)) {
      pen.playedIndicesToday = pen.playedIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.collectedDuckIndicesToday)) {
      pen.collectedDuckIndicesToday = pen.collectedDuckIndicesToday.filter((idx) => idx < pen.count);
    }
    if (Array.isArray(pen.patrolledIndicesToday)) {
      pen.patrolledIndicesToday = pen.patrolledIndicesToday.filter((idx) => idx < pen.count);
    }
    if (pen.cleanedAtByIndex) {
      const trimmedClean: Record<string, number> = {};
      Object.entries(pen.cleanedAtByIndex).forEach(([k, v]) => {
        const idxNum = Number(k);
        if (Number.isInteger(idxNum) && idxNum >= 0 && idxNum < pen.count) {
          trimmedClean[k] = v;
        }
      });
      pen.cleanedAtByIndex = trimmedClean;
    }
    if (animalType === 'chickens') {
      const nextEggs = getHenEggCounts({ ...pen, count: pen.count + 1 }).slice(0, pen.count);
      pen.eggsPerHenToday = nextEggs;
      pen.readyProduce = nextEggs.reduce((sum, n) => sum + n, 0);
      pen.fedIndicesToday = (pen.fedIndicesToday ?? []).filter((idx) => idx < pen.count);
      pen.wateredIndicesToday = (pen.wateredIndicesToday ?? []).filter((idx) => idx < pen.count);
      pen.caredIndicesToday = (pen.caredIndicesToday ?? []).filter((idx) => idx < pen.count);
    }
    coins += valuation.price;
    stats.totalEarned += valuation.price;
    xp += valuation.isPrize ? 16 : 10;
    sfx = 'coin';
    if (state.tutorialActive && tutorialStep === 6) {
      tutorialStep = 7;
    }
    message = valuation.isPrize
      ? `Sold 1 Blue-Ribbon ${spec.singular} (${valuation.careScore}% Care) to a neighbor farm for $${valuation.price}!`
      : `Sold 1 ${spec.singular} (${valuation.grade} · ${valuation.careScore}% Care) for $${valuation.price}!`;
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: `+$${valuation.price}` });
  } else if (action === 'buy') {
    if (!pen.unlocked) {
      if (state.level < spec.unlockLevel) {
        return { state, message: `Reach Level ${spec.unlockLevel} to welcome ${spec.name}!`, effects: [] };
      }
      if (coins < spec.unlockCost) {
        return { state, message: `You need $${spec.unlockCost} to build the ${spec.name} pasture.`, effects: [] };
      }
      coins -= spec.unlockCost;
      stats.totalSpent += spec.unlockCost;
      pen.unlocked = true;
      pen.buildingTier = 0;
      pen.count = 1;
      pen.happiness = 82;
      pen.animalHealths = [96];
      pen.illIndices = [];
      pen.milkedIndicesToday = [];
      pen.shornIndicesToday = [];
      pen.groomedIndicesToday = [];
      pen.bristledIndicesToday = [];
      pen.playedIndicesToday = [];
      pen.collectedDuckIndicesToday = [];
      pen.patrolledIndicesToday = [];
      if (animalType === 'horses') {
        pen.manurePilesToday = 1;
      }
      xp += 35;
      message =
        animalType === 'cows'
          ? `Welcome ${COW_NAMES[0]}! Visit the Dairy Barn to place a bucket and milk ${COW_NAMES[0]}!`
          : animalType === 'goats'
          ? `Welcome ${GOAT_NAMES[0]}! Visit the Goat Barn to place a bucket and milk ${GOAT_NAMES[0]}!`
          : animalType === 'sheep'
          ? `Welcome ${SHEEP_NAMES[0]}! Visit the Shearing Barn to shear fresh Merino Wool!`
          : animalType === 'horses'
          ? `Welcome ${HORSE_NAMES[0]}! Visit the Horse Barnyard to groom ${HORSE_NAMES[0]} and shovel manure for free compost soil!`
          : animalType === 'pigs'
          ? `Welcome ${PIG_NAMES[0]}! Visit the Pig Barn to collect bristles and craft handmade horse brushes!`
          : animalType === 'sheepdog'
          ? `Welcome ${SHEEPDOG_NAMES[0]}! Visit the Sheepdog Pasture to hear him bark and play fetch!`
          : animalType === 'ducks'
          ? `Welcome ${DUCK_NAMES[0]}! Visit the Duck Pond to hear happy quacks and gather Fresh Duck Eggs!`
          : animalType === 'owls'
          ? `Welcome ${OWL_NAMES[0]}! Visit the Barn Owl Loft to send ${OWL_NAMES[0]} on barn patrol and keep every barn calm & safe!`
          : `Welcome! Your first ${spec.singular} moved into the pasture!`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: `New ${spec.singular}!` });
    } else {
      const maxCount = getPenMaxCount(animalType, pen);
      if (pen.count >= maxCount) {
        const nextUpgrade = getNextPenUpgrade(animalType, pen);
        return {
          state,
          message: nextUpgrade
            ? `Your ${spec.name} pen is full (${maxCount}/${maxCount})! Expand & upgrade to the ${nextUpgrade.name} ($${nextUpgrade.cost}) for up to ${nextUpgrade.maxAdults} ${spec.name}.`
            : `Your ${spec.name} pasture is cozy and full (${maxCount}/${maxCount})!`,
          effects: [],
        };
      }
      if (coins < spec.extraAnimalCost) {
        return { state, message: `Need $${spec.extraAnimalCost} to adopt another ${spec.singular}.`, effects: [] };
      }
      coins -= spec.extraAnimalCost;
      stats.totalSpent += spec.extraAnimalCost;
      const prevHealths = getAnimalHealths(pen);
      const prevCare = getIndividualCareSets(pen);
      pen.count += 1;
      pen.animalHealths = [...prevHealths, 96];
      pen.fedIndicesToday = Array.from(prevCare.fedSet).sort((a, b) => a - b);
      pen.wateredIndicesToday = Array.from(prevCare.wateredSet).sort((a, b) => a - b);
      pen.caredIndicesToday = Array.from(prevCare.caredSet).sort((a, b) => a - b);
      pen.fedToday = false;
      pen.wateredToday = false;
      pen.caredToday = false;
      if (pen.count === 1) {
        pen.happiness = 78;
      }
      if (animalType === 'horses') {
        pen.manurePilesToday = Math.min(pen.count, (pen.manurePilesToday || 0) + 1);
      }
      if (animalType === 'chickens') {
        const currentEggs = getHenEggCounts({ ...pen, count: pen.count - 1 });
        pen.eggsPerHenToday = [...currentEggs, 1];
        pen.readyProduce = pen.eggsPerHenToday.reduce((sum, n) => sum + n, 0);
      }
      xp += 20;
      message = `Adopted another happy ${spec.singular}!`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: `+1 ${spec.singular}` });
    }
  } else if (action === 'feed') {
    if (pen.fedToday) return { state, message: `Your ${spec.name} already ate today!`, effects: [] };
    const feedNeeded = Math.max(1, Math.ceil(pen.count / 2));
    const illSet = new Set(getIllIndices(pen));
    const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
    const currentHealths = getAnimalHealths(pen);
    if (barn[spec.feedCrop] >= feedNeeded) {
      barn[spec.feedCrop] -= feedNeeded;
      pen.fedToday = true;
      pen.fedIndicesToday = healthyIndices;
      pen.happiness = Math.min(100, pen.happiness + 8);
      pen.animalHealths = currentHealths.map((hp, i) => (illSet.has(i) ? hp : Math.min(100, hp + 12)));
      xp += 10;
      message = `Fed ${spec.name} using your homegrown ${CROPS[spec.feedCrop].name}! (+Health · Saved $${spec.feedBagCost})`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: 'Fed (+Health!)' });
    } else if (coins >= spec.feedBagCost) {
      coins -= spec.feedBagCost;
      stats.totalSpent += spec.feedBagCost;
      pen.fedToday = true;
      pen.fedIndicesToday = healthyIndices;
      pen.happiness = Math.min(100, pen.happiness + 6);
      pen.animalHealths = currentHealths.map((hp, i) => (illSet.has(i) ? hp : Math.min(100, hp + 10)));
      xp += 8;
      message = `Bought a feed bag ($${spec.feedBagCost}) for your ${spec.name}. (+Health · Grow ${CROPS[spec.feedCrop].name} to feed free!)`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: `-$${spec.feedBagCost} Feed` });
    } else {
      return {
        state,
        message: `Need ${feedNeeded} ${CROPS[spec.feedCrop].name} or $${spec.feedBagCost} to buy feed.`,
        effects: [],
      };
    }
  } else if (action === 'water') {
    if (pen.wateredToday) return { state, message: `Water trough is already full and fresh!`, effects: [] };
    const illSet = new Set(getIllIndices(pen));
    const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
    const currentHealths = getAnimalHealths(pen);
    pen.wateredToday = true;
    pen.wateredIndicesToday = healthyIndices;
    pen.happiness = Math.min(100, pen.happiness + 6);
    pen.animalHealths = currentHealths.map((hp, i) => (illSet.has(i) ? hp : Math.min(100, hp + 10)));
    xp += 6;
    sfx = 'water';
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: 'Fresh Water (+HP)' });
  } else if (action === 'brush') {
    const now = Date.now();
    const illSet = new Set(getIllIndices(pen));
    const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
    const allCleanNow =
      healthyIndices.length > 0 && healthyIndices.every((i) => isAnimalCleanNow(pen, i, now));
    if (allCleanNow) {
      return { state, message: `Your ${spec.name} are already brushed and sparkling clean!`, effects: [] };
    }
    const currentHealths = getAnimalHealths(pen);
    const nextCleanedAt: Record<string, number> = { ...(pen.cleanedAtByIndex || {}) };
    healthyIndices.forEach((i) => {
      nextCleanedAt[String(i)] = now;
    });
    pen.cleanedAtByIndex = nextCleanedAt;
    pen.caredToday = true;
    pen.caredIndicesToday = healthyIndices;
    pen.happiness = Math.min(100, pen.happiness + 10);
    pen.animalHealths = currentHealths.map((hp, i) => (illSet.has(i) ? hp : Math.min(100, hp + 8)));
    xp += 8;
    message = `Brushed and cleaned your ${spec.name}! They'll stay sparkling clean for 30 minutes.`;
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: 'Clean 30 min!' });
  } else if (action === 'collect') {
    if (!spec.productId || pen.readyProduce <= 0) {
      return { state, message: `No ${spec.productName} ready yet — check back tomorrow morning!`, effects: [] };
    }
    const collected = pen.readyProduce;
    barn[spec.productId] = (barn[spec.productId] || 0) + collected;
    pen.readyProduce = 0;
    if (animalType === 'chickens') {
      pen.eggsPerHenToday = Array.from({ length: pen.count }, () => 0);
    }
    stats.animalGoodsCollected += collected;
    xp += collected * 12;
    sfx = 'harvest';
    message = `Collected ${collected} ${spec.productName} into your barn!`;
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: `+${collected} ${spec.productName}` });
  }

  // Advance tutorial step 3 once chickens are both fed AND watered
  if (state.tutorialActive && tutorialStep === 3 && animalType === 'chickens' && pen.fedToday && pen.wateredToday) {
    tutorialStep = 4;
  }

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      barn,
      stats,
      tutorialStep,
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message,
    effects,
    sfx: leveledUp ? 'levelUp' : sfx,
    leveledUp,
  };
}

export function getUnmilkedCowIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const milked = new Set(pen.milkedIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!milked.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUnmilkedGoatIndices(pen: AnimalPenState): number[] {
  return getUnmilkedCowIndices(pen);
}

export function getUnshornSheepIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const shorn = new Set(pen.shornIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!shorn.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUngroomedHorseIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const groomed = new Set(pen.groomedIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!groomed.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUnbristledPigIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const done = new Set(pen.bristledIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!done.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUnplayedSheepdogIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const done = new Set(pen.playedIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!done.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUncollectedDuckIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const done = new Set(pen.collectedDuckIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!done.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export function getUnpatrolledOwlIndices(pen: AnimalPenState): number[] {
  if (!pen.unlocked || pen.count <= 0) return [];
  const done = new Set(pen.patrolledIndicesToday ?? []);
  const ill = new Set(getIllIndices(pen));
  const remaining: number[] = [];
  for (let i = 0; i < pen.count; i++) {
    if (!done.has(i) && !ill.has(i)) remaining.push(i);
  }
  return remaining;
}

export interface ScarecrowCoverage {
  owned: number;
  plantedPlots: number;
  needed: number;
  coveredPlots: number;
  unprotectedPlots: number;
  isProtected: boolean;
}

export function getPlantedPlotCount(state: FarmState): number {
  return state.plots.filter((p) => p.stage === 'planted' && !p.withered).length;
}

export function getNeededScarecrows(state: FarmState): number {
  const planted = getPlantedPlotCount(state);
  return planted === 0 ? 0 : Math.ceil(planted / SCARECROW_COVERAGE_PLOTS);
}

export function getScarecrowCoverage(state: FarmState): ScarecrowCoverage {
  const owned = Math.max(0, Math.floor(state.scarecrows ?? 0));
  const plantedPlots = getPlantedPlotCount(state);
  const needed = plantedPlots === 0 ? 0 : Math.ceil(plantedPlots / SCARECROW_COVERAGE_PLOTS);
  const coveredPlots = owned * SCARECROW_COVERAGE_PLOTS;
  const unprotectedPlots = Math.max(0, plantedPlots - coveredPlots);
  return {
    owned,
    plantedPlots,
    needed,
    coveredPlots,
    unprotectedPlots,
    isProtected: unprotectedPlots === 0,
  };
}

export function buyScarecrow(state: FarmState): ActionOutcome {
  const owned = Math.max(0, Math.floor(state.scarecrows ?? 0));
  if (owned >= MAX_SCARECROWS) {
    return {
      state,
      message: `Your fields already have the maximum ${MAX_SCARECROWS} Scarecrows standing guard!`,
      effects: [],
      sfx: 'click',
    };
  }
  if (state.coins < SCARECROW_COST) {
    return {
      state,
      message: `Need $${SCARECROW_COST} to buy a Field Scarecrow (each protects ${SCARECROW_COVERAGE_PLOTS} planted crop plots from crows!).`,
      effects: [],
      sfx: 'click',
    };
  }

  const nextCount = owned + 1;
  const xp = state.xp + 12;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const nextState: FarmState = {
    ...state,
    coins: state.coins - SCARECROW_COST,
    scarecrows: nextCount,
    xp,
    level: newLevel,
    stats: {
      ...state.stats,
      totalSpent: state.stats.totalSpent + SCARECROW_COST,
    },
  };
  const nextCov = getScarecrowCoverage(nextState);

  return {
    state: nextState,
    message: nextCov.isProtected
      ? `Placed Scarecrow #${nextCount} in your fields! All ${nextCov.plantedPlots} planted crops are safe from crows (covers up to ${nextCov.coveredPlots} plots).`
      : `Placed Scarecrow #${nextCount} in your fields! Covers ${nextCov.coveredPlots}/${nextCov.plantedPlots} planted plots — add ${nextCov.needed - nextCount} more to protect every crop!`,
    effects: [
      {
        id: effectSeq++,
        type: 'compost',
        plotIndex: 0,
        label: `Scarecrow #${nextCount}!`,
        color: '#B45309',
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'craft',
    leveledUp,
  };
}

export function milkCow(state: FarmState, cowIndex: number): ActionOutcome {
  const pen = { ...state.animals.cows };
  if (!pen.unlocked || cowIndex < 0 || cowIndex >= pen.count) {
    return { state, effects: [] };
  }
  const milkedSet = new Set(pen.milkedIndicesToday ?? []);
  if (milkedSet.has(cowIndex)) {
    const cowName = COW_NAMES[cowIndex] || `Cow #${cowIndex + 1}`;
    return {
      state,
      message: `${cowName} already gave fresh milk today! Check back tomorrow morning.`,
      effects: [],
    };
  }

  milkedSet.add(cowIndex);
  pen.milkedIndicesToday = Array.from(milkedSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + 4);

  // Well-fed, hydrated, happy cows give rich cream bonus (+2 jugs instead of 1)!
  const { fedSet, wateredSet } = getIndividualCareSets(pen);
  const richCreamBonus =
    ((fedSet.has(cowIndex) && wateredSet.has(cowIndex)) || (pen.fedToday && pen.wateredToday)) &&
    pen.happiness >= 85;
  const jugs = richCreamBonus ? 2 : 1;

  const barn = {
    ...state.barn,
    milk: (state.barn.milk || 0) + jugs,
  };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + jugs,
  };
  const xp = state.xp + 14;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const cowName = COW_NAMES[cowIndex] || `Cow #${cowIndex + 1}`;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        cows: pen,
      },
    },
    message: richCreamBonus
      ? `Great milking! Happy ${cowName} gave ${jugs} jugs of Fresh Cow Milk (bonus!) — ready to sell at the Market!`
      : `Milked ${cowName} for ${jugs} jug of Fresh Cow Milk — now in your barn ready to sell at the Market!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'cows',
        label: `+${jugs} Cow Milk`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

export function milkGoat(state: FarmState, goatIndex: number): ActionOutcome {
  const pen = { ...state.animals.goats };
  if (!pen.unlocked || goatIndex < 0 || goatIndex >= pen.count) {
    return { state, effects: [] };
  }
  const milkedSet = new Set(pen.milkedIndicesToday ?? []);
  if (milkedSet.has(goatIndex)) {
    const goatName = GOAT_NAMES[goatIndex] || `Goat #${goatIndex + 1}`;
    return {
      state,
      message: `${goatName} already gave fresh goat milk today! Check back tomorrow morning.`,
      effects: [],
    };
  }

  milkedSet.add(goatIndex);
  pen.milkedIndicesToday = Array.from(milkedSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + 4);

  const { fedSet, wateredSet } = getIndividualCareSets(pen);
  const richBonus =
    ((fedSet.has(goatIndex) && wateredSet.has(goatIndex)) || (pen.fedToday && pen.wateredToday)) &&
    pen.happiness >= 85;
  const bottles = richBonus ? 2 : 1;

  const barn = {
    ...state.barn,
    goatMilk: (state.barn.goatMilk || 0) + bottles,
  };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + bottles,
  };
  const xp = state.xp + 14;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const goatName = GOAT_NAMES[goatIndex] || `Goat #${goatIndex + 1}`;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        goats: pen,
      },
    },
    message: richBonus
      ? `Great job! Happy ${goatName} gave ${bottles} bottles of Fresh Goat Milk — ready for the Market!`
      : `Milked ${goatName} for ${bottles} bottle of Fresh Goat Milk — ready to sell at the Market!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'goats',
        label: `+${bottles} Goat Milk`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

export function shearSheep(state: FarmState, sheepIndex: number): ActionOutcome {
  const pen = { ...state.animals.sheep };
  if (!pen.unlocked || sheepIndex < 0 || sheepIndex >= pen.count) {
    return { state, effects: [] };
  }
  const shornSet = new Set(pen.shornIndicesToday ?? []);
  if (shornSet.has(sheepIndex)) {
    const sheepName = SHEEP_NAMES[sheepIndex] || `Sheep #${sheepIndex + 1}`;
    return {
      state,
      message: `${sheepName} already got a cool haircut today! Fluffy wool grows back tomorrow.`,
      effects: [],
    };
  }

  shornSet.add(sheepIndex);
  pen.shornIndicesToday = Array.from(shornSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + 5);

  const { fedSet, wateredSet } = getIndividualCareSets(pen);
  const lushBonus =
    ((fedSet.has(sheepIndex) && wateredSet.has(sheepIndex)) || (pen.fedToday && pen.wateredToday)) &&
    pen.happiness >= 85;
  const fleeces = lushBonus ? 2 : 1;

  const barn = {
    ...state.barn,
    wool: (state.barn.wool || 0) + fleeces,
  };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + fleeces,
  };
  const xp = state.xp + 15;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const sheepName = SHEEP_NAMES[sheepIndex] || `Sheep #${sheepIndex + 1}`;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        sheep: pen,
      },
    },
    message: lushBonus
      ? `So fluffy! ${sheepName} gave ${fleeces} bundles of Soft Merino Wool — ready to sell at the Market!`
      : `Gently sheared ${sheepName} for ${fleeces} bundle of Soft Merino Wool — ready for the Market!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'sheep',
        label: `+${fleeces} Merino Wool`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'harvest',
    leveledUp,
  };
}

export function groomHorse(state: FarmState, horseIndex: number): ActionOutcome {
  const pen = { ...state.animals.horses };
  if (!pen.unlocked || horseIndex < 0 || horseIndex >= pen.count) {
    return { state, effects: [] };
  }
  const availableBrushes = Math.max(0, state.horseBrushes ?? 0);
  if (availableBrushes <= 0) {
    return {
      state,
      message:
        'You need a Handmade Horse Brush first! Visit the Pig Barn to comb pig bristles and craft a brush for free.',
      effects: [],
      sfx: 'click',
    };
  }

  const groomedSet = new Set(pen.groomedIndicesToday ?? []);
  const horseName = HORSE_NAMES[horseIndex] || `Horse #${horseIndex + 1}`;
  const remainingBrushes = availableBrushes - 1;
  const now = Date.now();

  if (groomedSet.has(horseIndex)) {
    pen.happiness = Math.min(100, pen.happiness + 3);
    pen.cleanedAtByIndex = {
      ...(pen.cleanedAtByIndex || {}),
      [String(horseIndex)]: now,
    };
    return {
      state: {
        ...state,
        horseBrushes: remainingBrushes,
        animals: {
          ...state.animals,
          horses: pen,
        },
      },
      message: `${horseName} loved the extra handmade-brush grooming and stays sparkling clean for 30 min! (${remainingBrushes} ${
        remainingBrushes === 1 ? 'brush' : 'brushes'
      } left)`,
      effects: [
        {
          id: effectSeq++,
          type: 'animal',
          animalType: 'horses',
          label: `${horseName} Clean 30m!`,
        },
      ],
      sfx: 'horse',
    };
  }

  groomedSet.add(horseIndex);
  pen.groomedIndicesToday = Array.from(groomedSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + 6);
  const { fedSet, wateredSet, caredSet } = getIndividualCareSets(pen);
  const wasFedBefore = fedSet.has(horseIndex);
  const wasCaredBefore = caredSet.has(horseIndex);
  fedSet.add(horseIndex);
  caredSet.add(horseIndex);
  pen.fedIndicesToday = Array.from(fedSet).sort((a, b) => a - b);
  pen.caredIndicesToday = Array.from(caredSet).sort((a, b) => a - b);
  pen.cleanedAtByIndex = {
    ...(pen.cleanedAtByIndex || {}),
    [String(horseIndex)]: now,
  };
  const illSet = new Set(getIllIndices(pen));
  if (!illSet.has(horseIndex) && (!wasFedBefore || !wasCaredBefore)) {
    const healths = getAnimalHealths(pen);
    const boost = (!wasFedBefore ? 10 : 0) + (!wasCaredBefore ? 8 : 0);
    healths[horseIndex] = Math.min(100, (healths[horseIndex] ?? 90) + boost);
    pen.animalHealths = healths;
  }
  const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
  pen.fedToday = healthyIndices.length > 0 && healthyIndices.every((i) => fedSet.has(i));
  pen.caredToday = healthyIndices.length > 0 && healthyIndices.every((i) => caredSet.has(i));

  const happyBonus =
    ((fedSet.has(horseIndex) && wateredSet.has(horseIndex)) || (pen.fedToday && pen.wateredToday)) &&
    pen.happiness >= 88;
  const passes = happyBonus ? 2 : 1;

  const barn = {
    ...state.barn,
    horseRides: (state.barn.horseRides || 0) + passes,
  };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + passes,
  };
  const xp = state.xp + 16;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      horseBrushes: remainingBrushes,
      barn,
      stats,
      animals: {
        ...state.animals,
        horses: pen,
      },
    },
    message: `Used 1 handmade brush — ${horseName} is gleaming, clean, and full! Earned +${passes} Meadow Trail Ride ${
      passes === 1 ? 'Pass' : 'Passes'
    } for the Market!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'horses',
        label: `+${passes} Trail Ride`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

export function groomPigBristles(state: FarmState, pigIndex: number): ActionOutcome {
  const pen = { ...state.animals.pigs };
  if (!pen.unlocked || pigIndex < 0 || pigIndex >= pen.count) {
    return { state, effects: [] };
  }
  const bristledSet = new Set(pen.bristledIndicesToday ?? []);
  const pigName = PIG_NAMES[pigIndex] || `Pig #${pigIndex + 1}`;

  if (bristledSet.has(pigIndex)) {
    return {
      state,
      message: `${pigName}'s coarse bristles were already trimmed with the clippers today! Fresh bristles are ready tomorrow.`,
      effects: [],
      sfx: 'pig',
    };
  }

  bristledSet.add(pigIndex);
  pen.bristledIndicesToday = Array.from(bristledSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + 5);
  const { fedSet, wateredSet } = getIndividualCareSets(pen);

  const happyBonus =
    ((fedSet.has(pigIndex) && wateredSet.has(pigIndex)) || (pen.fedToday && pen.wateredToday)) &&
    pen.happiness >= 85;
  const bristlesGained = happyBonus ? 2 : 1;
  const nextBristles = Math.max(0, state.pigBristles ?? 0) + bristlesGained;
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + bristlesGained,
  };
  const xp = state.xp + 14;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      pigBristles: nextBristles,
      stats,
      animals: {
        ...state.animals,
        pigs: pen,
      },
    },
    message: `Oink! Carefully trimmed ${pigName}'s bristles with the clippers and collected +${bristlesGained} ${
      bristlesGained === 1 ? 'bundle' : 'bundles'
    } of Pig Bristles! Craft a Handmade Horse Brush right here for free.`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'pigs',
        label: `+${bristlesGained} Pig Bristles`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'pig',
    leveledUp,
  };
}

export function craftHorseBrush(state: FarmState): ActionOutcome {
  const bristles = Math.max(0, state.pigBristles ?? 0);
  if (bristles < 1) {
    return {
      state,
      message: 'Use the Clippers on a pig first to gather 1 bundle of Pig Bristles before crafting a brush!',
      effects: [],
      sfx: 'click',
    };
  }

  const nextBristles = bristles - 1;
  const nextBrushes = Math.max(0, state.horseBrushes ?? 0) + 1;
  const xp = state.xp + 12;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      pigBristles: nextBristles,
      horseBrushes: nextBrushes,
      stats: {
        ...state.stats,
        brushesCrafted: (state.stats.brushesCrafted ?? 0) + 1,
      },
    },
    message: `Resourceful crafting! Made +1 Handmade Horse Brush for $0 (you now have ${nextBrushes}). Take it to the Horse Barnyard!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'pigs',
        label: '+1 Horse Brush',
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'craft',
    leveledUp,
  };
}

export function shovelHorseManure(state: FarmState): ActionOutcome {
  const pen = { ...state.animals.horses };
  if (!pen.unlocked) {
    return { state, effects: [] };
  }
  const piles = Math.max(0, pen.manurePilesToday ?? 0);
  if (piles <= 0) {
    return {
      state,
      message: 'The horse paddock is spotless! Fresh manure piles appear each morning.',
      effects: [],
      sfx: 'click',
    };
  }

  pen.manurePilesToday = piles - 1;
  pen.happiness = Math.min(100, pen.happiness + 2);
  const nextManure = Math.max(0, state.horseManure ?? 0) + 1;
  const xp = state.xp + 10;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      horseManure: nextManure,
      animals: {
        ...state.animals,
        horses: pen,
      },
    },
    message: `Shoveled +1 scoop of Horse Manure! Mix it into FREE Rich Compost Soil to feed your crops and save money.`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'horses',
        label: '+1 Manure Scoop',
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'shovel',
    leveledUp,
  };
}

export function makeManureCompostSoil(state: FarmState): ActionOutcome {
  const manure = Math.max(0, state.horseManure ?? 0);
  if (manure < 1) {
    return {
      state,
      message: 'Shovel at least 1 pile of Horse Manure from the paddock before mixing Rich Compost Soil!',
      effects: [],
      sfx: 'click',
    };
  }

  const bagsMade = state.machinery.composter ? 3 : 2;
  const nextManure = manure - 1;
  const nextCompost = Math.max(0, state.compostBags ?? 0) + bagsMade;
  const xp = state.xp + 14;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      horseManure: nextManure,
      compostBags: nextCompost,
      stats: {
        ...state.stats,
        manureSoilMade: (state.stats.manureSoilMade ?? 0) + 1,
      },
    },
    message: `Smart resourcefulness! Turned 1 Horse Manure into +${bagsMade} FREE bags of Rich Compost Soil ($0 spent! Total: ${nextCompost}).`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'horses',
        label: `+${bagsMade} Compost Soil`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'craft',
    leveledUp,
  };
}

export const STORE_COMPOST_BAG_COST = 8;
export const STORE_COMPOST_BUNDLE_COST = 21; // 3 bags ($7 each)

export function buyCompostBags(state: FarmState, quantity: 1 | 3 = 1): ActionOutcome {
  const cost = quantity === 3 ? STORE_COMPOST_BUNDLE_COST : STORE_COMPOST_BAG_COST;
  if (state.coins < cost) {
    return {
      state,
      message: `Need $${cost} to buy ${quantity} ${quantity === 1 ? 'bag' : 'bags'} of Compost — or shovel Horse Manure in the Horse Stable for FREE soil!`,
      effects: [],
      sfx: 'click',
    };
  }

  const nextCompost = Math.max(0, state.compostBags ?? 0) + quantity;
  const horsePen = state.animals.horses;
  const canAdoptMoreHorses =
    horsePen.unlocked && horsePen.count < getPenMaxCount('horses', horsePen);
  const bagsPerHorse = state.machinery.composter ? 3 : 2;

  return {
    state: {
      ...state,
      coins: state.coins - cost,
      compostBags: nextCompost,
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + cost,
      },
    },
    message: canAdoptMoreHorses
      ? `Bought +${quantity} bagged Compost for $${cost} (Total: ${nextCompost}). Tip: Adopting another horse gives +${bagsPerHorse} FREE bags every morning!`
      : `Bought +${quantity} bagged Compost for $${cost} (Total: ${nextCompost}) to top off your fields!`,
    effects: [
      {
        id: effectSeq++,
        type: 'compost',
        label: `+${quantity} Compost`,
      },
    ],
    sfx: 'coin',
  };
}

export const STORE_HORSE_BRUSH_COST = 12;

export function buyHorseBrush(state: FarmState): ActionOutcome {
  if (state.coins < STORE_HORSE_BRUSH_COST) {
    return {
      state,
      message: `Need $${STORE_HORSE_BRUSH_COST} for a store Horse Brush — or comb Pigs in the Pig Barn to craft one FREE!`,
      effects: [],
      sfx: 'click',
    };
  }

  const nextBrushes = Math.max(0, state.horseBrushes ?? 0) + 1;
  return {
    state: {
      ...state,
      coins: state.coins - STORE_HORSE_BRUSH_COST,
      horseBrushes: nextBrushes,
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + STORE_HORSE_BRUSH_COST,
      },
    },
    message: `Bought +1 store Horse Brush for $${STORE_HORSE_BRUSH_COST} (Total: ${nextBrushes}). Tip: Combing Pigs crafts FREE brushes!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'horses',
        label: '+1 Brush',
      },
    ],
    sfx: 'coin',
  };
}

export interface FarmBalanceReport {
  overallPct: number;
  tierLabel: string;
  compost: {
    dailyNeed: number;
    dailyFreeSupply: number;
    coveragePct: number;
    inBarn: number;
    bagsPerHorse: number;
    horseCount: number;
    maxHorses: number;
    horsesUnlocked: boolean;
    dailySavings: number;
    activePlots: number;
    totalPlots: number;
  };
  brushes: {
    active: boolean;
    dailyNeed: number;
    dailyFreeSupply: number;
    coveragePct: number;
    inBarn: number;
    pigCount: number;
    maxPigs: number;
    pigsUnlocked: boolean;
    dailySavings: number;
  };
  feed: {
    dailyWheatNeed: number;
    wheatInBarn: number;
    wheatDaysLeft: number;
    dailyHayNeed: number;
    hayInBarn: number;
    hayDaysLeft: number;
    pensUnlocked: number;
    pensCoveredFreeToday: number;
    coveragePct: number;
    dailyStoreCostIfBought: number;
  };
}

export function computeFarmBalance(state: FarmState): FarmBalanceReport {
  const totalPlots = state.plots.length;
  const activePlots = state.plots.filter((p) => p.stage !== 'fallow').length;
  // Growing crops rotate every ~2-3 days, so keeping active plots enriched averages ~1 bag per 2 active plots (min 4/day)
  const dailyCompostNeed = Math.max(4, Math.ceil(Math.max(activePlots, 8) / 2));
  const horsePen = state.animals.horses;
  const horseSpec = ANIMAL_SPECS.horses;
  const bagsPerHorse = state.machinery.composter ? 3 : 2;
  const dailyCompostSupply = horsePen.unlocked ? horsePen.count * bagsPerHorse : 0;
  const compostCoveragePct = Math.min(100, Math.round((dailyCompostSupply / dailyCompostNeed) * 100));

  const pigPen = state.animals.pigs;
  const pigSpec = ANIMAL_SPECS.pigs;
  const brushesActive = horsePen.unlocked && horsePen.count > 0;
  const dailyBrushNeed = brushesActive ? horsePen.count : 0;
  // Each pig yields 1 bristle tuft/day (2 when happy >= 80); 2 tufts craft 1 free brush
  const dailyBristles = pigPen.unlocked ? pigPen.count * (pigPen.happiness >= 80 ? 2 : 1) : 0;
  const dailyBrushSupply = Math.floor(dailyBristles / 2);
  const brushCoveragePct = !brushesActive
    ? 100
    : Math.min(100, Math.round((dailyBrushSupply / Math.max(1, dailyBrushNeed)) * 100));

  let dailyWheatNeed = 0;
  let dailyHayNeed = 0;
  let pensUnlocked = 0;
  let pensCoveredFreeToday = 0;
  let dailyStoreCostIfBought = 0;
  let remainingWheat = state.barn.wheat || 0;
  let remainingHay = state.barn.hay || 0;

  ANIMAL_ORDER.forEach((type) => {
    const pen = state.animals[type];
    if (!pen || !pen.unlocked || pen.count <= 0) return;
    const spec = ANIMAL_SPECS[type];
    const needed = Math.max(1, Math.ceil(pen.count / 2));
    pensUnlocked += 1;
    dailyStoreCostIfBought += spec.feedBagCost;

    if (spec.feedCrop === 'wheat') {
      dailyWheatNeed += needed;
      if (remainingWheat >= needed) {
        remainingWheat -= needed;
        pensCoveredFreeToday += 1;
      }
    } else if (spec.feedCrop === 'hay') {
      dailyHayNeed += needed;
      if (remainingHay >= needed) {
        remainingHay -= needed;
        pensCoveredFreeToday += 1;
      }
    }
  });

  const wheatInBarn = state.barn.wheat || 0;
  const hayInBarn = state.barn.hay || 0;
  const wheatDaysLeft = dailyWheatNeed > 0 ? Math.floor(wheatInBarn / dailyWheatNeed) : 0;
  const hayDaysLeft = dailyHayNeed > 0 ? Math.floor(hayInBarn / dailyHayNeed) : 0;
  const feedCoveragePct =
    pensUnlocked > 0 ? Math.round((pensCoveredFreeToday / pensUnlocked) * 100) : 100;

  const scores = brushesActive
    ? [compostCoveragePct, brushCoveragePct, feedCoveragePct]
    : [compostCoveragePct, feedCoveragePct];
  const overallPct = Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);

  const tierLabel =
    overallPct >= 85
      ? 'Self-Sufficient Homestead'
      : overallPct >= 55
      ? 'Resourceful Growing Farm'
      : 'Market-Assisted Farm';

  return {
    overallPct,
    tierLabel,
    compost: {
      dailyNeed: dailyCompostNeed,
      dailyFreeSupply: dailyCompostSupply,
      coveragePct: compostCoveragePct,
      inBarn: state.compostBags ?? 0,
      bagsPerHorse,
      horseCount: horsePen.unlocked ? horsePen.count : 0,
      maxHorses: getPenMaxCount('horses', horsePen),
      horsesUnlocked: horsePen.unlocked,
      dailySavings: dailyCompostSupply * STORE_COMPOST_BAG_COST,
      activePlots,
      totalPlots,
    },
    brushes: {
      active: brushesActive,
      dailyNeed: dailyBrushNeed,
      dailyFreeSupply: dailyBrushSupply,
      coveragePct: brushCoveragePct,
      inBarn: state.horseBrushes ?? 0,
      pigCount: pigPen.unlocked ? pigPen.count : 0,
      maxPigs: getPenMaxCount('pigs', pigPen),
      pigsUnlocked: pigPen.unlocked,
      dailySavings: dailyBrushSupply * STORE_HORSE_BRUSH_COST,
    },
    feed: {
      dailyWheatNeed,
      wheatInBarn,
      wheatDaysLeft,
      dailyHayNeed,
      hayInBarn,
      hayDaysLeft,
      pensUnlocked,
      pensCoveredFreeToday,
      coveragePct: feedCoveragePct,
      dailyStoreCostIfBought,
    },
  };
}

export function playWithSheepdog(state: FarmState, dogIndex: number): ActionOutcome {
  const pen = { ...state.animals.sheepdog };
  if (!pen.unlocked || dogIndex < 0 || dogIndex >= pen.count) {
    return { state, effects: [] };
  }
  const playedSet = new Set(pen.playedIndicesToday ?? []);
  const dogName = SHEEPDOG_NAMES[dogIndex] || `Sheepdog #${dogIndex + 1}`;
  const alreadyPlayed = playedSet.has(dogIndex);
  const illSet = new Set(getIllIndices(pen));
  const animalHealths = getAnimalHealths(pen);

  playedSet.add(dogIndex);
  pen.playedIndicesToday = Array.from(playedSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + (alreadyPlayed ? 2 : 7));
  if (!alreadyPlayed && !illSet.has(dogIndex)) {
    animalHealths[dogIndex] = Math.min(100, (animalHealths[dogIndex] ?? 90) + 8);
    pen.animalHealths = animalHealths;
  }

  const nextAnimals = {
    ...state.animals,
    sheepdog: pen,
  };

  if (!alreadyPlayed) {
    if (nextAnimals.sheep.unlocked) {
      nextAnimals.sheep = {
        ...nextAnimals.sheep,
        happiness: Math.min(100, nextAnimals.sheep.happiness + 5),
      };
    }
    if (nextAnimals.goats.unlocked) {
      nextAnimals.goats = {
        ...nextAnimals.goats,
        happiness: Math.min(100, nextAnimals.goats.happiness + 4),
      };
    }
  }

  const xp = state.xp + (alreadyPlayed ? 4 : 15);
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      animals: nextAnimals,
    },
    message: alreadyPlayed
      ? `Woof! ${dogName} wagged happily and loved playing fetch again!`
      : `Woof! ${dogName} played fetch and herded the meadow — your Sheep (+5%) and Goats (+4%) feel extra safe and happy!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'sheepdog',
        label: `${dogName} Herded!`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'dog',
    leveledUp,
  };
}

export function collectDuckEgg(state: FarmState, duckIndex: number): ActionOutcome {
  const pen = { ...state.animals.ducks };
  if (!pen.unlocked || duckIndex < 0 || duckIndex >= pen.count) {
    return { state, effects: [] };
  }
  const duckName = DUCK_NAMES[duckIndex] || `Duck #${duckIndex + 1}`;
  const illSet = new Set(getIllIndices(pen));
  if (illSet.has(duckIndex)) {
    return {
      state,
      message: `${duckName} is resting in the Cozy Care Hut — nurse ${duckName} back to health first!`,
      effects: [],
      sfx: 'click',
    };
  }
  const collectedSet = new Set(pen.collectedDuckIndicesToday ?? []);
  if (collectedSet.has(duckIndex)) {
    return {
      state,
      message: `Quack! ${duckName} already shared fresh duck eggs today — check back tomorrow morning!`,
      effects: [],
      sfx: 'duck',
    };
  }

  collectedSet.add(duckIndex);
  pen.collectedDuckIndicesToday = Array.from(collectedSet).sort((a, b) => a - b);
  const { fedSet, wateredSet } = getIndividualCareSets(pen);
  const bonusEgg = (fedSet.has(duckIndex) && wateredSet.has(duckIndex)) || pen.happiness >= 88 ? 2 : 1;
  pen.happiness = Math.min(100, pen.happiness + 4);

  const barn = { ...state.barn, duckEggs: (state.barn.duckEggs || 0) + bonusEgg };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + bonusEgg,
  };
  const xp = state.xp + bonusEgg * 12;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        ducks: pen,
      },
    },
    message:
      bonusEgg > 1
        ? `Quack! Gathered ${bonusEgg} Fresh Duck Eggs from happy ${duckName}'s pond nest (+1 bonus for great care)!`
        : `Quack! Gathered 1 Fresh Duck Egg from ${duckName}'s pond nest! Feed & water ${duckName} for bonus eggs.`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'ducks',
        label: `+${bonusEgg} Duck Eggs`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'duck',
    leveledUp,
  };
}

export function patrolWithOwl(state: FarmState, owlIndex: number): ActionOutcome {
  const pen = { ...state.animals.owls };
  if (!pen.unlocked || owlIndex < 0 || owlIndex >= pen.count) {
    return { state, effects: [] };
  }
  const owlName = OWL_NAMES[owlIndex] || `Barn Owl #${owlIndex + 1}`;
  const illSet = new Set(getIllIndices(pen));
  if (illSet.has(owlIndex)) {
    return {
      state,
      message: `${owlName} is resting in the Cozy Care Hut — nurse ${owlName} back to health first!`,
      effects: [],
      sfx: 'click',
    };
  }
  const patrolledSet = new Set(pen.patrolledIndicesToday ?? []);
  const alreadyPatrolled = patrolledSet.has(owlIndex);
  const animalHealths = getAnimalHealths(pen);

  patrolledSet.add(owlIndex);
  pen.patrolledIndicesToday = Array.from(patrolledSet).sort((a, b) => a - b);
  pen.happiness = Math.min(100, pen.happiness + (alreadyPatrolled ? 2 : 7));
  if (!alreadyPatrolled) {
    animalHealths[owlIndex] = Math.min(100, (animalHealths[owlIndex] ?? 92) + 8);
    pen.animalHealths = animalHealths;
  }

  const nextAnimals: Record<AnimalType, AnimalPenState> = {
    ...state.animals,
    owls: pen,
  };

  let guardedBarnsCount = 0;
  if (!alreadyPatrolled) {
    ANIMAL_ORDER.forEach((otherType) => {
      if (otherType === 'owls') return;
      const otherPen = nextAnimals[otherType];
      if (otherPen?.unlocked && otherPen.count > 0) {
        guardedBarnsCount += 1;
        const otherHealths = getAnimalHealths(otherPen);
        const otherIll = new Set(getIllIndices(otherPen));
        nextAnimals[otherType] = {
          ...otherPen,
          happiness: Math.min(100, otherPen.happiness + 4),
          animalHealths: otherHealths.map((hp, i) => (otherIll.has(i) ? hp : Math.min(100, hp + 3))),
        };
      }
    });
  }

  const xp = state.xp + (alreadyPatrolled ? 4 : 16);
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      animals: nextAnimals,
    },
    message: alreadyPatrolled
      ? `Hoo-hoooo! ${owlName} fluttered gently along the barn rafters and gave a cozy hoot!`
      : guardedBarnsCount > 0
      ? `Hoo-hoooo! ${owlName} swept quietly through all ${guardedBarnsCount} active barns, keeping pests away (+4% happiness & +3 HP for every barn)!`
      : `Hoo-hoooo! ${owlName} patrolled the rafters and is watching proudly over your barns!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'owls',
        label: `${owlName} Guarded Barns!`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'owl',
    leveledUp,
  };
}

export function getHenEggCounts(pen: AnimalPenState): number[] {
  const count = Math.max(0, pen.count);
  if (count === 0) return [];
  if (Array.isArray(pen.eggsPerHenToday) && pen.eggsPerHenToday.length === count) {
    return pen.eggsPerHenToday.map((n) => Math.max(0, Math.floor(n)));
  }
  const counts = Array.from({ length: count }, () => 0);
  const total = Math.max(0, Math.floor(pen.readyProduce || 0));
  for (let i = 0; i < total; i++) {
    counts[i % count] += 1;
  }
  return counts;
}

export function careForIndividualHen(
  state: FarmState,
  henIndex: number,
  action: 'feed' | 'water' | 'brush'
): ActionOutcome {
  const pen = { ...state.animals.chickens };
  if (!pen.unlocked || henIndex < 0 || henIndex >= pen.count) {
    return { state, effects: [] };
  }

  const henName = HEN_NAMES[henIndex] || `Hen #${henIndex + 1}`;
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let coins = state.coins;
  let xp = state.xp;
  let tutorialStep = state.tutorialStep;
  const effects: CanvasEffectEvent[] = [];
  let message: string | undefined;
  let sfx: ActionOutcome['sfx'] = 'chicken';

  const fedSet = new Set(pen.fedIndicesToday ?? (pen.fedToday ? Array.from({ length: pen.count }, (_, i) => i) : []));
  const wateredSet = new Set(
    pen.wateredIndicesToday ?? (pen.wateredToday ? Array.from({ length: pen.count }, (_, i) => i) : [])
  );
  const caredSet = new Set(
    pen.caredIndicesToday ?? (pen.caredToday ? Array.from({ length: pen.count }, (_, i) => i) : [])
  );

  const henHealths = getAnimalHealths(pen);
  const illSet = new Set(getIllIndices(pen));
  if (illSet.has(henIndex)) {
    return {
      state,
      message: `${henName} is resting in the Cozy Care Hut right now — visit the Care Hut to nurse her back to health!`,
      effects: [],
    };
  }

  const singleHenFeedCost = 2;

  if (action === 'feed') {
    if (fedSet.has(henIndex)) {
      return { state, message: `${henName} already enjoyed her grain today!`, effects: [] };
    }
    if ((barn.wheat || 0) >= 1) {
      barn.wheat -= 1;
      fedSet.add(henIndex);
      pen.happiness = Math.min(100, pen.happiness + 3);
      henHealths[henIndex] = Math.min(100, (henHealths[henIndex] ?? 90) + 12);
      xp += 5;
      message = `Fed ${henName} fresh homegrown Wheat! (+Health)`;
      effects.push({ id: effectSeq++, type: 'animal', animalType: 'chickens', label: `Fed ${henName}` });
    } else if (coins >= singleHenFeedCost) {
      coins -= singleHenFeedCost;
      stats.totalSpent += singleHenFeedCost;
      fedSet.add(henIndex);
      pen.happiness = Math.min(100, pen.happiness + 3);
      henHealths[henIndex] = Math.min(100, (henHealths[henIndex] ?? 90) + 10);
      xp += 4;
      message = `Fed ${henName} a scoop of scratch grain ($${singleHenFeedCost}). Grow Wheat to feed free!`;
      effects.push({ id: effectSeq++, type: 'animal', animalType: 'chickens', label: `Fed ${henName}` });
    } else {
      return {
        state,
        message: `Need 1 Wheat or $${singleHenFeedCost} to feed ${henName}.`,
        effects: [],
      };
    }
  } else if (action === 'water') {
    if (wateredSet.has(henIndex)) {
      return { state, message: `${henName}'s water cup is already fresh and full!`, effects: [] };
    }
    wateredSet.add(henIndex);
    pen.happiness = Math.min(100, pen.happiness + 3);
    henHealths[henIndex] = Math.min(100, (henHealths[henIndex] ?? 90) + 10);
    xp += 4;
    sfx = 'water';
    message = `Refilled ${henName}'s cool water cup! (+Health)`;
    effects.push({ id: effectSeq++, type: 'animal', animalType: 'chickens', label: `Watered ${henName}` });
  } else if (action === 'brush') {
    const now = Date.now();
    if (isAnimalCleanNow(pen, henIndex, now)) {
      const minsLeft = getCleanMinutesRemaining(pen, henIndex, now);
      return {
        state,
        message:
          minsLeft > 0
            ? `${henName} is already sparkling clean (${minsLeft} min left)!`
            : `${henName}'s straw nest is already clean and cozy!`,
        effects: [],
      };
    }
    caredSet.add(henIndex);
    pen.cleanedAtByIndex = {
      ...(pen.cleanedAtByIndex || {}),
      [String(henIndex)]: now,
    };
    pen.happiness = Math.min(100, pen.happiness + 4);
    henHealths[henIndex] = Math.min(100, (henHealths[henIndex] ?? 90) + 8);
    xp += 5;
    sfx = 'chicken';
    message = `Fluffed ${henName}'s straw nest and brushed her clean for 30 min! (+Health)`;
    effects.push({ id: effectSeq++, type: 'animal', animalType: 'chickens', label: `Clean ${henName} (30m)!` });
  }

  pen.animalHealths = henHealths;
  pen.fedIndicesToday = Array.from(fedSet).sort((a, b) => a - b);
  pen.wateredIndicesToday = Array.from(wateredSet).sort((a, b) => a - b);
  pen.caredIndicesToday = Array.from(caredSet).sort((a, b) => a - b);

  const healthyCount = Math.max(1, pen.count - illSet.size);
  pen.fedToday = pen.fedIndicesToday.length >= healthyCount;
  pen.wateredToday = pen.wateredIndicesToday.length >= healthyCount;
  pen.caredToday = pen.caredIndicesToday.length >= healthyCount;

  // Advance tutorial step 3 once at least one hen is fed & watered
  if (state.tutorialActive && tutorialStep === 3 && fedSet.size > 0 && wateredSet.size > 0) {
    tutorialStep = 4;
  }

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      barn,
      stats,
      tutorialStep,
      animals: {
        ...state.animals,
        chickens: pen,
      },
    },
    message,
    effects,
    sfx: leveledUp ? 'levelUp' : sfx,
    leveledUp,
  };
}

export function getIndividualCareSets(pen: AnimalPenState): {
  fedSet: Set<number>;
  wateredSet: Set<number>;
  caredSet: Set<number>;
} {
  const allIndices = Array.from({ length: pen.count }, (_, i) => i);
  const rawFed = Array.isArray(pen.fedIndicesToday)
    ? pen.fedIndicesToday.filter((i) => i >= 0 && i < pen.count)
    : [];
  const rawWatered = Array.isArray(pen.wateredIndicesToday)
    ? pen.wateredIndicesToday.filter((i) => i >= 0 && i < pen.count)
    : [];
  const rawCared = Array.isArray(pen.caredIndicesToday)
    ? pen.caredIndicesToday.filter((i) => i >= 0 && i < pen.count)
    : [];

  return {
    fedSet: new Set(rawFed.length > 0 ? rawFed : pen.fedToday ? allIndices : []),
    wateredSet: new Set(rawWatered.length > 0 ? rawWatered : pen.wateredToday ? allIndices : []),
    caredSet: new Set(rawCared.length > 0 ? rawCared : pen.caredToday ? allIndices : []),
  };
}

export function getIndividualAnimalFeedCost(animalType: AnimalType): number {
  if (animalType === 'chickens') return 2;
  return Math.max(2, Math.ceil(ANIMAL_SPECS[animalType].feedBagCost / 2));
}

export function careForIndividualAnimal(
  state: FarmState,
  animalType: AnimalType,
  animalIndex: number,
  action: 'feed' | 'water' | 'brush'
): ActionOutcome {
  if (animalType === 'chickens') {
    return careForIndividualHen(state, animalIndex, action);
  }

  const pen = { ...state.animals[animalType] };
  if (!pen.unlocked || animalIndex < 0 || animalIndex >= pen.count) {
    return { state, effects: [] };
  }

  const spec = ANIMAL_SPECS[animalType];
  const animalName = getAnimalDisplayName(animalType, animalIndex);
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let coins = state.coins;
  let xp = state.xp;
  const effects: CanvasEffectEvent[] = [];
  let message: string | undefined;

  const soundMap: Record<Exclude<AnimalType, 'chickens'>, NonNullable<ActionOutcome['sfx']>> = {
    ducks: 'duck',
    cows: 'cow',
    goats: 'goat',
    sheep: 'sheep',
    horses: 'horse',
    bulls: 'bull',
    pigs: 'pig',
    sheepdog: 'dog',
    owls: 'owl',
  };
  let sfx: ActionOutcome['sfx'] = soundMap[animalType];

  const { fedSet, wateredSet, caredSet } = getIndividualCareSets(pen);
  const animalHealths = getAnimalHealths(pen);
  const illSet = new Set(getIllIndices(pen));

  if (illSet.has(animalIndex)) {
    return {
      state,
      message: `${animalName} is resting in the Cozy Care Hut right now — visit the Care Hut to nurse ${animalName} back to health!`,
      effects: [],
    };
  }

  const singleFeedCost = getIndividualAnimalFeedCost(animalType);

  if (action === 'feed') {
    if (fedSet.has(animalIndex)) {
      return { state, message: `${animalName} already ate today!`, effects: [] };
    }
    if ((barn[spec.feedCrop] || 0) >= 1) {
      barn[spec.feedCrop] -= 1;
      fedSet.add(animalIndex);
      pen.happiness = Math.min(100, pen.happiness + 4);
      animalHealths[animalIndex] = Math.min(100, (animalHealths[animalIndex] ?? 90) + 12);
      xp += 6;
      message = `Fed ${animalName} 1 homegrown ${CROPS[spec.feedCrop].name}! (+Health · Saved $${singleFeedCost})`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: `Fed ${animalName}` });
    } else if (coins >= singleFeedCost) {
      coins -= singleFeedCost;
      stats.totalSpent += singleFeedCost;
      fedSet.add(animalIndex);
      pen.happiness = Math.min(100, pen.happiness + 3);
      animalHealths[animalIndex] = Math.min(100, (animalHealths[animalIndex] ?? 90) + 10);
      xp += 5;
      message = `Fed ${animalName} store feed ($${singleFeedCost}). Grow ${CROPS[spec.feedCrop].name} to feed free!`;
      effects.push({ id: effectSeq++, type: 'animal', animalType, label: `Fed ${animalName}` });
    } else {
      return {
        state,
        message: `Need 1 ${CROPS[spec.feedCrop].name} or $${singleFeedCost} to feed ${animalName}.`,
        effects: [],
      };
    }
  } else if (action === 'water') {
    if (wateredSet.has(animalIndex)) {
      return { state, message: `${animalName} already has fresh water today!`, effects: [] };
    }
    wateredSet.add(animalIndex);
    pen.happiness = Math.min(100, pen.happiness + 3);
    animalHealths[animalIndex] = Math.min(100, (animalHealths[animalIndex] ?? 90) + 10);
    xp += 4;
    sfx = 'water';
    message = `Gave ${animalName} fresh cool water! (+Health)`;
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: `Watered ${animalName}` });
  } else if (action === 'brush') {
    const now = Date.now();
    if (isAnimalCleanNow(pen, animalIndex, now)) {
      const minsLeft = getCleanMinutesRemaining(pen, animalIndex, now);
      return {
        state,
        message:
          minsLeft > 0
            ? `${animalName} is already sparkling clean (${minsLeft} min left)!`
            : `${animalName} is already brushed and cozy!`,
        effects: [],
      };
    }
    caredSet.add(animalIndex);
    pen.cleanedAtByIndex = {
      ...(pen.cleanedAtByIndex || {}),
      [String(animalIndex)]: now,
    };
    pen.happiness = Math.min(100, pen.happiness + 5);
    animalHealths[animalIndex] = Math.min(100, (animalHealths[animalIndex] ?? 90) + 8);
    xp += 5;
    message = `Brushed and cleaned ${animalName}! Sparkling clean for 30 min (+Health).`;
    effects.push({ id: effectSeq++, type: 'animal', animalType, label: `Clean ${animalName} (30m)!` });
  }

  pen.animalHealths = animalHealths;
  pen.fedIndicesToday = Array.from(fedSet).sort((a, b) => a - b);
  pen.wateredIndicesToday = Array.from(wateredSet).sort((a, b) => a - b);
  pen.caredIndicesToday = Array.from(caredSet).sort((a, b) => a - b);

  const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
  pen.fedToday = healthyIndices.length > 0 && healthyIndices.every((i) => fedSet.has(i));
  pen.wateredToday = healthyIndices.length > 0 && healthyIndices.every((i) => wateredSet.has(i));
  pen.caredToday = healthyIndices.length > 0 && healthyIndices.every((i) => caredSet.has(i));

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message,
    effects,
    sfx: leveledUp ? 'levelUp' : sfx,
    leveledUp,
  };
}

export interface PenAutoCareNeeds {
  healthyCount: number;
  hungryCount: number;
  thirstyCount: number;
  dirtyCount: number;
  totalPending: number;
}

export function getPenAutoCareNeeds(
  pen: AnimalPenState,
  includeBrush: boolean,
  nowMs: number = Date.now()
): PenAutoCareNeeds {
  if (!pen.unlocked || pen.count <= 0) {
    return { healthyCount: 0, hungryCount: 0, thirstyCount: 0, dirtyCount: 0, totalPending: 0 };
  }
  const illSet = new Set(getIllIndices(pen));
  const { fedSet, wateredSet } = getIndividualCareSets(pen);
  let healthyCount = 0;
  let hungryCount = 0;
  let thirstyCount = 0;
  let dirtyCount = 0;
  for (let i = 0; i < pen.count; i++) {
    if (illSet.has(i)) continue;
    healthyCount += 1;
    if (!fedSet.has(i)) hungryCount += 1;
    if (!wateredSet.has(i)) thirstyCount += 1;
    if (includeBrush && !isAnimalCleanNow(pen, i, nowMs)) dirtyCount += 1;
  }
  return {
    healthyCount,
    hungryCount,
    thirstyCount,
    dirtyCount,
    totalPending: hungryCount + thirstyCount + dirtyCount,
  };
}

export interface BarnyardAutoCareNeeds {
  pensNeedingCare: number;
  hungryCount: number;
  thirstyCount: number;
  dirtyCount: number;
  totalPending: number;
}

export const DEFAULT_ASSISTANT_AVATAR: CustomFarmerAvatar = {
  skinTone: 'tan',
  bodyBuild: 'classic',
  hairStyle: 'short',
  hairColor: 'auburn',
  faceStyle: 'cheerful',
  outfitStyle: 'overalls',
  outfitColor: 'forest',
  hatStyle: 'straw',
  bootsStyle: 'cowboyBoots',
};

export function getFarmAssistant(state: Pick<FarmState, 'farmAssistant'>): FarmAssistantState {
  const raw = state.farmAssistant;
  const tier: 0 | 1 | 2 = raw?.tier === 2 ? 2 : raw?.tier === 1 ? 1 : 0;
  const cleanName = typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 18) : 'Sunny Helper';
  const avatar: CustomFarmerAvatar = raw?.avatar
    ? { ...DEFAULT_ASSISTANT_AVATAR, ...raw.avatar }
    : { ...DEFAULT_ASSISTANT_AVATAR };
  return {
    tier,
    name: cleanName,
    avatar,
  };
}

export function getFarmhandTier(state: Pick<FarmState, 'farmAssistant'>): 0 | 1 | 2 {
  return getFarmAssistant(state).tier;
}

export function hireOrUpgradeFarmAssistant(
  state: FarmState,
  assistantName: string,
  assistantAvatar: CustomFarmerAvatar
): ActionOutcome {
  const current = getFarmAssistant(state);
  const nextTier = current.tier === 0 ? 1 : current.tier === 1 ? 2 : null;
  const cleanName = assistantName.trim().slice(0, 18) || current.name || 'Sunny Helper';
  const nextAvatar: CustomFarmerAvatar = { ...DEFAULT_ASSISTANT_AVATAR, ...assistantAvatar };

  if (!nextTier) {
    return {
      state: {
        ...state,
        farmAssistant: {
          tier: current.tier,
          name: cleanName,
          avatar: nextAvatar,
        },
      },
      message: `Saved ${cleanName}'s updated outfit & look!`,
      effects: [],
      sfx: 'click',
    };
  }

  const spec = FARMHAND_TIERS.find((t) => t.tier === nextTier)!;
  if (state.level < spec.unlockLevel) {
    return {
      state,
      message: `Reach Farm Level ${spec.unlockLevel} to hire ${spec.name}.`,
      effects: [],
    };
  }
  const unlockedPens = getUnlockedPenCount(state);
  if (unlockedPens < spec.minUnlockedPens) {
    return {
      state,
      message: `Unlock ${spec.minUnlockedPens} animal pens (you have ${unlockedPens}) to unlock ${spec.name}.`,
      effects: [],
    };
  }
  if (state.coins < spec.cost) {
    return {
      state,
      message: `You need $${spec.cost} to hire ${spec.name}.`,
      effects: [],
    };
  }

  const xp = state.xp + (nextTier === 2 ? 75 : 50);
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins - spec.cost,
      xp,
      level: newLevel,
      farmAssistant: {
        tier: nextTier,
        name: cleanName,
        avatar: nextAvatar,
      },
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + spec.cost,
      },
    },
    message:
      nextTier === 1
        ? `Hired ${cleanName} as your ${spec.name}! ${spec.benefitLabel}`
        : `${cleanName} is now your ${spec.name}! ${spec.benefitLabel}`,
    effects: [],
    sfx: 'levelUp',
    leveledUp,
  };
}

export function updateFarmAssistantProfile(
  state: FarmState,
  assistantName: string,
  assistantAvatar: CustomFarmerAvatar
): ActionOutcome {
  const current = getFarmAssistant(state);
  const cleanName = assistantName.trim().slice(0, 18) || current.name || 'Sunny Helper';
  const nextAvatar: CustomFarmerAvatar = { ...DEFAULT_ASSISTANT_AVATAR, ...assistantAvatar };
  return {
    state: {
      ...state,
      farmAssistant: {
        tier: current.tier,
        name: cleanName,
        avatar: nextAvatar,
      },
    },
    message: `Updated ${cleanName}'s avatar & outfit!`,
    effects: [],
    sfx: 'click',
  };
}

export function getBarnyardAutoCareNeeds(
  state: Pick<FarmState, 'animals' | 'farmAssistant'>,
  nowMs: number = Date.now()
): BarnyardAutoCareNeeds {
  const includeBrush = getFarmhandTier(state) >= 2;
  let pensNeedingCare = 0;
  let hungryCount = 0;
  let thirstyCount = 0;
  let dirtyCount = 0;
  for (const animalType of ANIMAL_ORDER) {
    const pen = state.animals[animalType];
    const needs = getPenAutoCareNeeds(pen, includeBrush, nowMs);
    if (needs.totalPending > 0) {
      pensNeedingCare += 1;
      hungryCount += needs.hungryCount;
      thirstyCount += needs.thirstyCount;
      dirtyCount += needs.dirtyCount;
    }
  }
  return {
    pensNeedingCare,
    hungryCount,
    thirstyCount,
    dirtyCount,
    totalPending: hungryCount + thirstyCount + dirtyCount,
  };
}

interface PenAutoCareDetail {
  state: FarmState;
  fedCount: number;
  wateredCount: number;
  brushedCount: number;
  cropUsed: number;
  coinsSpent: number;
  ranOutOfFeed: boolean;
  xpEarned: number;
}

function applyPenAutoCareInternal(
  state: FarmState,
  animalType: AnimalType,
  includeBrush: boolean,
  nowMs: number
): PenAutoCareDetail {
  const pen = { ...state.animals[animalType] };
  if (!pen.unlocked || pen.count <= 0) {
    return {
      state,
      fedCount: 0,
      wateredCount: 0,
      brushedCount: 0,
      cropUsed: 0,
      coinsSpent: 0,
      ranOutOfFeed: false,
      xpEarned: 0,
    };
  }

  const spec = ANIMAL_SPECS[animalType];
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let coins = state.coins;
  let xpEarned = 0;
  let tutorialStep = state.tutorialStep;

  const { fedSet, wateredSet, caredSet } = getIndividualCareSets(pen);
  const animalHealths = getAnimalHealths(pen);
  const illSet = new Set(getIllIndices(pen));
  const cleanedAtByIndex: Record<string, number> = { ...(pen.cleanedAtByIndex || {}) };
  const singleFeedCost = getIndividualAnimalFeedCost(animalType);

  let fedCount = 0;
  let wateredCount = 0;
  let brushedCount = 0;
  let cropUsed = 0;
  let coinsSpent = 0;
  let ranOutOfFeed = false;

  for (let i = 0; i < pen.count; i++) {
    if (illSet.has(i)) continue;

    if (!fedSet.has(i)) {
      if ((barn[spec.feedCrop] || 0) >= 1) {
        barn[spec.feedCrop] -= 1;
        fedSet.add(i);
        pen.happiness = Math.min(100, pen.happiness + (animalType === 'chickens' ? 3 : 4));
        animalHealths[i] = Math.min(100, (animalHealths[i] ?? 90) + 12);
        xpEarned += animalType === 'chickens' ? 5 : 6;
        cropUsed += 1;
        fedCount += 1;
      } else if (coins >= singleFeedCost) {
        coins -= singleFeedCost;
        stats.totalSpent += singleFeedCost;
        coinsSpent += singleFeedCost;
        fedSet.add(i);
        pen.happiness = Math.min(100, pen.happiness + 3);
        animalHealths[i] = Math.min(100, (animalHealths[i] ?? 90) + 10);
        xpEarned += animalType === 'chickens' ? 4 : 5;
        fedCount += 1;
      } else {
        ranOutOfFeed = true;
      }
    }

    if (!wateredSet.has(i)) {
      wateredSet.add(i);
      pen.happiness = Math.min(100, pen.happiness + 3);
      animalHealths[i] = Math.min(100, (animalHealths[i] ?? 90) + 10);
      xpEarned += 4;
      wateredCount += 1;
    }

    if (includeBrush && !isAnimalCleanNow(pen, i, nowMs)) {
      caredSet.add(i);
      cleanedAtByIndex[String(i)] = nowMs;
      pen.happiness = Math.min(100, pen.happiness + (animalType === 'chickens' ? 4 : 5));
      animalHealths[i] = Math.min(100, (animalHealths[i] ?? 90) + 8);
      xpEarned += 5;
      brushedCount += 1;
    }
  }

  if (fedCount === 0 && wateredCount === 0 && brushedCount === 0) {
    return {
      state,
      fedCount: 0,
      wateredCount: 0,
      brushedCount: 0,
      cropUsed: 0,
      coinsSpent: 0,
      ranOutOfFeed,
      xpEarned: 0,
    };
  }

  pen.animalHealths = animalHealths;
  pen.cleanedAtByIndex = cleanedAtByIndex;
  pen.fedIndicesToday = Array.from(fedSet).sort((a, b) => a - b);
  pen.wateredIndicesToday = Array.from(wateredSet).sort((a, b) => a - b);
  pen.caredIndicesToday = Array.from(caredSet).sort((a, b) => a - b);

  const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
  pen.fedToday = healthyIndices.length > 0 && healthyIndices.every((i) => fedSet.has(i));
  pen.wateredToday = healthyIndices.length > 0 && healthyIndices.every((i) => wateredSet.has(i));
  pen.caredToday = healthyIndices.length > 0 && healthyIndices.every((i) => caredSet.has(i));

  if (animalType === 'chickens' && state.tutorialActive && tutorialStep === 3 && fedSet.size > 0 && wateredSet.size > 0) {
    tutorialStep = 4;
  }

  const nextXp = state.xp + xpEarned;
  const newLevel = getLevelFromXp(nextXp);

  return {
    state: {
      ...state,
      coins,
      xp: nextXp,
      level: newLevel,
      barn,
      stats,
      tutorialStep,
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    fedCount,
    wateredCount,
    brushedCount,
    cropUsed,
    coinsSpent,
    ranOutOfFeed,
    xpEarned,
  };
}

export function runPenAutoCare(
  state: FarmState,
  animalType: AnimalType,
  nowMs: number = Date.now()
): ActionOutcome {
  const assistant = getFarmAssistant(state);
  if (assistant.tier < 1) {
    return {
      state,
      message: 'Hire your Barn Helper Assistant in the Barnyard first!',
      effects: [],
    };
  }
  const pen = state.animals[animalType];
  const spec = ANIMAL_SPECS[animalType];
  if (!pen.unlocked || pen.count <= 0) {
    return { state, message: `No ${spec.name.toLowerCase()} in this pen yet.`, effects: [] };
  }

  const includeBrush = assistant.tier >= 2;
  const detail = applyPenAutoCareInternal(state, animalType, includeBrush, nowMs);
  if (detail.fedCount === 0 && detail.wateredCount === 0 && detail.brushedCount === 0) {
    return {
      state,
      message: detail.ranOutOfFeed
        ? `Need ${CROPS[spec.feedCrop].name} or coins so ${assistant.name} can feed ${spec.name}!`
        : includeBrush
        ? `Every ${spec.singular.toLowerCase()} in ${spec.name} is already fed, watered & clean!`
        : `Every ${spec.singular.toLowerCase()} in ${spec.name} is already fed & watered today!`,
      effects: [],
    };
  }

  const parts: string[] = [];
  if (detail.fedCount > 0) parts.push(`fed ${detail.fedCount}`);
  if (detail.wateredCount > 0) parts.push(`watered ${detail.wateredCount}`);
  if (detail.brushedCount > 0) parts.push(`brushed ${detail.brushedCount}`);

  const costNote =
    detail.coinsSpent > 0 ? ` · Spent $${detail.coinsSpent} store feed` : detail.cropUsed > 0 ? ` · Used ${detail.cropUsed} ${CROPS[spec.feedCrop].name}` : '';
  const shortageNote = detail.ranOutOfFeed ? ` (Ran short of ${CROPS[spec.feedCrop].name} & coins for remaining animals)` : '';
  const leveledUp = detail.state.level > state.level;

  const soundMap: Record<AnimalType, NonNullable<ActionOutcome['sfx']>> = {
    chickens: 'chicken',
    ducks: 'duck',
    cows: 'cow',
    goats: 'goat',
    sheep: 'sheep',
    horses: 'horse',
    bulls: 'bull',
    pigs: 'pig',
    sheepdog: 'dog',
    owls: 'owl',
  };

  return {
    state: detail.state,
    message: `${assistant.name} ${parts.join(', ')} in ${spec.name}!${costNote}${shortageNote}`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType,
        label: includeBrush ? `${assistant.name} Cared!` : `${assistant.name} Fed & Watered!`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : detail.wateredCount > 0 && detail.fedCount === 0 ? 'water' : soundMap[animalType],
    leveledUp,
  };
}

export function runWholeBarnyardAutoCare(
  state: FarmState,
  nowMs: number = Date.now()
): ActionOutcome {
  const assistant = getFarmAssistant(state);
  if (assistant.tier < 2) {
    return {
      state,
      message: `Upgrade ${assistant.name} to Head Barnyard Farmhand to help care for every pen at once!`,
      effects: [],
    };
  }

  let running = state;
  let pensCared = 0;
  let fedTotal = 0;
  let wateredTotal = 0;
  let brushedTotal = 0;
  let coinsSpent = 0;
  let wheatUsed = 0;
  let hayUsed = 0;
  let ranOutOfFeed = false;
  const effects: CanvasEffectEvent[] = [];

  for (const animalType of ANIMAL_ORDER) {
    const pen = running.animals[animalType];
    if (!pen.unlocked || pen.count <= 0) continue;
    const detail = applyPenAutoCareInternal(running, animalType, true, nowMs);
    running = detail.state;
    if (detail.fedCount > 0 || detail.wateredCount > 0 || detail.brushedCount > 0) {
      pensCared += 1;
      fedTotal += detail.fedCount;
      wateredTotal += detail.wateredCount;
      brushedTotal += detail.brushedCount;
      coinsSpent += detail.coinsSpent;
      if (ANIMAL_SPECS[animalType].feedCrop === 'hay') {
        hayUsed += detail.cropUsed;
      } else {
        wheatUsed += detail.cropUsed;
      }
      effects.push({
        id: effectSeq++,
        type: 'animal',
        animalType,
        label: `${assistant.name} Helped!`,
      });
    }
    if (detail.ranOutOfFeed) {
      ranOutOfFeed = true;
    }
  }

  if (pensCared === 0) {
    return {
      state,
      message: ranOutOfFeed
        ? `Need Wheat, Hay, or coins so ${assistant.name} can feed your hungry animals!`
        : 'All unlocked barnyard pens are already fed, watered & brushed clean!',
      effects: [],
    };
  }

  const actionParts: string[] = [];
  if (fedTotal > 0) actionParts.push(`fed ${fedTotal}`);
  if (wateredTotal > 0) actionParts.push(`watered ${wateredTotal}`);
  if (brushedTotal > 0) actionParts.push(`brushed ${brushedTotal}`);

  const feedUsedParts: string[] = [];
  if (wheatUsed > 0) feedUsedParts.push(`${wheatUsed} Wheat`);
  if (hayUsed > 0) feedUsedParts.push(`${hayUsed} Hay`);
  if (coinsSpent > 0) feedUsedParts.push(`$${coinsSpent} feed`);
  const resourceNote = feedUsedParts.length > 0 ? ` (${feedUsedParts.join(' · ')})` : '';
  const shortageNote = ranOutOfFeed ? ' · Some animals still need feed!' : '';
  const leveledUp = running.level > state.level;

  return {
    state: running,
    message: `${assistant.name} helped across ${pensCared} ${pensCared === 1 ? 'pen' : 'pens'}: ${actionParts.join(', ')}!${resourceNote}${shortageNote}`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

/* ============================================================================
 * SPECIALIST FARM WORKERS (Size-Scaled Staffing, Multi-Slot Rosters & Actions)
 * ========================================================================== */
const WORKER_ROLE_ZONE: Record<FarmWorkerId, { zone: WorkerZoneId; zoneLabel: string }> = {
  field_hand: { zone: 'fields', zoneLabel: 'Crop Fields' },
  irrigation_tech: { zone: 'fields', zoneLabel: 'Crop Fields' },
  equipment_operator: { zone: 'fields', zoneLabel: 'Crop Fields & Machinery' },
  shearer_farrier: { zone: 'barnyard', zoneLabel: 'Sheep, Horse & Pig Pens' },
  farm_vet: { zone: 'barnyard', zoneLabel: 'Care Hut & Pastures' },
  market_helper: { zone: 'market', zoneLabel: 'Market & Wagons' },
};

export function getDefaultWorkerProfileForSlot(
  workerId: FarmWorkerId,
  slotIndex: number = 0
): FarmWorkerProfile {
  const base = DEFAULT_WORKER_PROFILES[workerId];
  if (slotIndex <= 0) {
    return { name: base.name, avatar: { ...base.avatar } };
  }
  const extras = EXTRA_WORKER_PROFILES[workerId] ?? [];
  const chosen = extras[slotIndex - 1];
  if (chosen) {
    return { name: chosen.name, avatar: { ...chosen.avatar } };
  }
  return {
    name: `${base.name} #${slotIndex + 1}`,
    avatar: { ...base.avatar },
  };
}

export function getHiredWorkerCountForRole(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts'>,
  workerId: FarmWorkerId
): number {
  const rawCount = state.workerCounts?.[workerId];
  const numericCount =
    typeof rawCount === 'number' && Number.isFinite(rawCount) ? Math.max(0, Math.floor(rawCount)) : 0;
  return Math.max(numericCount, state.hiredWorkers?.[workerId] ? 1 : 0);
}

export function hasHiredWorker(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts'>,
  workerId: FarmWorkerId
): boolean {
  return getHiredWorkerCountForRole(state, workerId) > 0;
}

export function getHiredWorkerCount(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts' | 'farmAssistant'>
): number {
  const assistantCount = getFarmhandTier(state) > 0 ? 1 : 0;
  const specialistCount = FARM_WORKERS.reduce(
    (sum, w) => sum + getHiredWorkerCountForRole(state, w.id),
    0
  );
  return assistantCount + specialistCount;
}

export function getMachineryDiscountRate(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts'>
): number {
  const opCount = getHiredWorkerCountForRole(state, 'equipment_operator');
  if (opCount <= 0) return 0;
  return Math.min(0.28, 0.15 + (opCount - 1) * 0.07);
}

export function getMachineryEffectiveCost(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts'>,
  baseCost: number
): number {
  const discount = getMachineryDiscountRate(state);
  return discount > 0 ? Math.max(1, Math.round(baseCost * (1 - discount))) : baseCost;
}

export function getMarketSaleBonusRate(
  state: Pick<FarmState, 'hiredWorkers' | 'workerCounts'>
): number {
  const helperCount = getHiredWorkerCountForRole(state, 'market_helper');
  if (helperCount <= 0) return 0;
  return Math.min(0.24, 0.12 + (helperCount - 1) * 0.06);
}

export function getWorkerNextHireCost(workerId: FarmWorkerId, currentHiredCount: number): number {
  const spec = FARM_WORKER_MAP[workerId];
  if (!spec) return 0;
  return Math.round(spec.cost * (1 + 0.35 * Math.max(0, currentHiredCount)));
}

export function getFarmWorkerProfile(
  state: Pick<FarmState, 'workerProfiles' | 'workerRosters'>,
  workerId: FarmWorkerId,
  slotIndex: number = 0
): FarmWorkerProfile {
  const fallback = getDefaultWorkerProfileForSlot(workerId, slotIndex);
  const rosterEntry = state.workerRosters?.[workerId]?.[slotIndex];
  const raw = rosterEntry ?? (slotIndex === 0 ? state.workerProfiles?.[workerId] : undefined);
  const cleanName =
    typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 22) : fallback.name;
  const avatar: CustomFarmerAvatar = raw?.avatar
    ? { ...fallback.avatar, ...raw.avatar }
    : { ...fallback.avatar };
  return {
    name: cleanName,
    avatar,
  };
}

export function getWorkerStaffingOverview(
  state: Pick<
    FarmState,
    'plots' | 'animals' | 'hiredWorkers' | 'workerCounts' | 'workerProfiles' | 'workerRosters'
  >
): FarmStaffingOverview {
  const fieldCount = getFarmFieldCount(state);
  const plotCount = state.plots.length;
  const unlockedPens = getUnlockedPenCount(state);
  const totalAnimals = ANIMAL_ORDER.reduce(
    (sum, type) => sum + (state.animals[type]?.unlocked ? state.animals[type].count : 0),
    0
  );
  const groomableAnimals = (['sheep', 'horses', 'pigs'] as AnimalType[]).reduce(
    (sum, type) => sum + (state.animals[type]?.unlocked ? state.animals[type].count : 0),
    0
  );

  const buildRole = (
    workerId: FarmWorkerId,
    neededRaw: number,
    capacityPerWorker: number,
    capacityUnit: string,
    currentLoad: number,
    sizeSummary: string
  ): WorkerRoleStaffing => {
    const hired = getHiredWorkerCountForRole(state, workerId);
    const needed = Math.max(1, neededRaw);
    const missing = Math.max(0, needed - hired);
    const slotTotal = Math.max(1, hired, needed);
    const roster: FarmWorkerProfile[] = [];
    for (let i = 0; i < slotTotal; i++) {
      roster.push(getFarmWorkerProfile(state, workerId, i));
    }
    const meta = WORKER_ROLE_ZONE[workerId];
    return {
      workerId,
      zone: meta.zone,
      zoneLabel: meta.zoneLabel,
      hired,
      needed,
      missing,
      capacityPerWorker,
      capacityUnit,
      currentLoad,
      sizeSummary,
      nextHireCost: getWorkerNextHireCost(workerId, hired),
      roster,
    };
  };

  const fieldHandsNeeded = Math.min(4, Math.max(1, Math.ceil(fieldCount / 3)));
  const irrigationNeeded = Math.min(4, Math.max(1, Math.ceil(fieldCount / 3)));
  const operatorsNeeded = Math.min(3, Math.max(1, Math.ceil(fieldCount / 4)));
  const farriersNeeded = Math.min(3, Math.max(1, Math.ceil(Math.max(1, groomableAnimals) / 10)));
  const vetsNeeded = Math.min(
    3,
    Math.max(1, Math.ceil(Math.max(1, totalAnimals) / 16), Math.ceil(Math.max(1, unlockedPens) / 4))
  );
  const marketNeeded = Math.min(3, Math.max(1, Math.ceil((fieldCount + unlockedPens) / 7)));

  const roles: Record<FarmWorkerId, WorkerRoleStaffing> = {
    field_hand: buildRole(
      'field_hand',
      fieldHandsNeeded,
      48,
      'plots',
      plotCount,
      `1 per 3 Fields (have ${fieldCount} ${fieldCount === 1 ? 'Field' : 'Fields'})`
    ),
    irrigation_tech: buildRole(
      'irrigation_tech',
      irrigationNeeded,
      48,
      'plots',
      plotCount,
      `1 per 3 Fields (have ${fieldCount} ${fieldCount === 1 ? 'Field' : 'Fields'})`
    ),
    equipment_operator: buildRole(
      'equipment_operator',
      operatorsNeeded,
      64,
      'plots',
      plotCount,
      `1 per 4 Fields (have ${fieldCount} ${fieldCount === 1 ? 'Field' : 'Fields'})`
    ),
    shearer_farrier: buildRole(
      'shearer_farrier',
      farriersNeeded,
      10,
      'animals',
      groomableAnimals,
      `1 per 10 Sheep/Horses/Pigs (have ${groomableAnimals})`
    ),
    farm_vet: buildRole(
      'farm_vet',
      vetsNeeded,
      16,
      'animals',
      totalAnimals,
      `1 per 16 Animals or 4 Pens (${totalAnimals} animals · ${unlockedPens} pens)`
    ),
    market_helper: buildRole(
      'market_helper',
      marketNeeded,
      7,
      'areas',
      fieldCount + unlockedPens,
      `1 per 7 Fields+Pens (have ${fieldCount + unlockedPens} areas)`
    ),
  };

  const roleList = FARM_WORKERS.map((w) => roles[w.id]);
  const totalHiredSpecialists = roleList.reduce((sum, r) => sum + r.hired, 0);
  const totalNeededSpecialists = roleList.reduce((sum, r) => sum + r.needed, 0);
  const missingRoles = roleList.filter((r) => r.missing > 0);
  const totalMissingSpecialists = missingRoles.reduce((sum, r) => sum + r.missing, 0);

  return {
    fieldCount,
    plotCount,
    unlockedPens,
    totalAnimals,
    groomableAnimals,
    totalHiredSpecialists,
    totalNeededSpecialists,
    totalMissingSpecialists,
    roles,
    missingRoles,
  };
}

function sanitizeWorkerProfiles(
  rawProfiles?: Partial<Record<FarmWorkerId, FarmWorkerProfile>>
): Partial<Record<FarmWorkerId, FarmWorkerProfile>> | undefined {
  if (!rawProfiles || typeof rawProfiles !== 'object') return undefined;
  const result: Partial<Record<FarmWorkerId, FarmWorkerProfile>> = {};
  let hasAny = false;
  for (const worker of FARM_WORKERS) {
    if (rawProfiles[worker.id]) {
      result[worker.id] = getFarmWorkerProfile({ workerProfiles: rawProfiles }, worker.id, 0);
      hasAny = true;
    }
  }
  return hasAny ? result : undefined;
}

function sanitizeWorkerCounts(
  rawCounts?: Partial<Record<FarmWorkerId, number>>,
  rawHired?: Partial<Record<FarmWorkerId, boolean>>
): Partial<Record<FarmWorkerId, number>> | undefined {
  const result: Partial<Record<FarmWorkerId, number>> = {};
  let hasAny = false;
  for (const worker of FARM_WORKERS) {
    const raw = rawCounts?.[worker.id];
    const parsed = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
    const effective = Math.max(parsed, rawHired?.[worker.id] ? 1 : 0);
    if (effective > 0) {
      result[worker.id] = Math.min(4, effective);
      hasAny = true;
    }
  }
  return hasAny ? result : undefined;
}

function sanitizeWorkerRosters(
  rawRosters?: Partial<Record<FarmWorkerId, FarmWorkerProfile[]>>,
  rawProfiles?: Partial<Record<FarmWorkerId, FarmWorkerProfile>>
): Partial<Record<FarmWorkerId, FarmWorkerProfile[]>> | undefined {
  if (!rawRosters && !rawProfiles) return undefined;
  const result: Partial<Record<FarmWorkerId, FarmWorkerProfile[]>> = {};
  let hasAny = false;
  for (const worker of FARM_WORKERS) {
    const list = Array.isArray(rawRosters?.[worker.id]) ? rawRosters![worker.id]! : [];
    const maxLen = Math.max(list.length, rawProfiles?.[worker.id] ? 1 : 0);
    if (maxLen > 0) {
      const cleaned: FarmWorkerProfile[] = [];
      for (let i = 0; i < Math.min(4, maxLen); i++) {
        cleaned.push(
          getFarmWorkerProfile({ workerRosters: rawRosters, workerProfiles: rawProfiles }, worker.id, i)
        );
      }
      result[worker.id] = cleaned;
      hasAny = true;
    }
  }
  return hasAny ? result : undefined;
}

export function updateFarmWorkerProfile(
  state: FarmState,
  workerId: FarmWorkerId,
  workerName: string,
  workerAvatar: CustomFarmerAvatar,
  slotIndex: number = 0
): ActionOutcome {
  const spec = FARM_WORKER_MAP[workerId];
  if (!spec) return { state, effects: [] };
  const safeSlot = Math.max(0, Math.min(3, Math.floor(slotIndex)));
  const existing = getFarmWorkerProfile(state, workerId, safeSlot);
  const fallback = getDefaultWorkerProfileForSlot(workerId, safeSlot);
  const cleanName = workerName.trim().slice(0, 22) || existing.name || fallback.name;
  const nextAvatar: CustomFarmerAvatar = { ...fallback.avatar, ...workerAvatar };

  const prevRoster = state.workerRosters?.[workerId] ?? [];
  const nextLen = Math.max(prevRoster.length, safeSlot + 1);
  const nextRoster: FarmWorkerProfile[] = [];
  for (let i = 0; i < nextLen; i++) {
    nextRoster.push(i === safeSlot ? { name: cleanName, avatar: nextAvatar } : getFarmWorkerProfile(state, workerId, i));
  }

  return {
    state: {
      ...state,
      workerProfiles:
        safeSlot === 0
          ? {
              ...(state.workerProfiles ?? {}),
              [workerId]: {
                name: cleanName,
                avatar: nextAvatar,
              },
            }
          : state.workerProfiles,
      workerRosters: {
        ...(state.workerRosters ?? {}),
        [workerId]: nextRoster,
      },
    },
    message: `Saved ${cleanName}'s uniform & farm gear!`,
    effects: [],
    sfx: 'click',
  };
}

export function hireFarmWorker(
  state: FarmState,
  workerId: FarmWorkerId,
  customProfile?: { name?: string; avatar?: CustomFarmerAvatar },
  slotIndex?: number
): ActionOutcome {
  const spec = FARM_WORKER_MAP[workerId];
  if (!spec) return { state, effects: [] };
  const roleStaff = getWorkerStaffingOverview(state).roles[workerId];
  const currentHired = roleStaff.hired;
  const needed = roleStaff.needed;

  if (currentHired >= needed) {
    return {
      state,
      message: `Your farm currently needs ${needed} ${spec.title} (${roleStaff.sizeSummary}). Expand your fields or herds to unlock another slot!`,
      effects: [],
      sfx: 'click',
    };
  }

  const targetSlot =
    typeof slotIndex === 'number' && slotIndex >= currentHired
      ? currentHired
      : currentHired;
  const existingProfile = getFarmWorkerProfile(state, workerId, targetSlot);
  const fallback = getDefaultWorkerProfileForSlot(workerId, targetSlot);
  const nextName =
    typeof customProfile?.name === 'string' && customProfile.name.trim()
      ? customProfile.name.trim().slice(0, 22)
      : existingProfile.name;
  const nextAvatar: CustomFarmerAvatar = customProfile?.avatar
    ? { ...fallback.avatar, ...customProfile.avatar }
    : existingProfile.avatar;

  if (state.level < spec.unlockLevel) {
    return {
      state,
      message: `Reach Farm Level ${spec.unlockLevel} to hire ${nextName}.`,
      effects: [],
    };
  }

  const hireCost = getWorkerNextHireCost(workerId, currentHired);
  if (state.coins < hireCost) {
    return {
      state,
      message: `You need $${hireCost} to hire ${nextName}.`,
      effects: [],
    };
  }

  const nextCount = currentHired + 1;
  const prevRoster = state.workerRosters?.[workerId] ?? [];
  const nextLen = Math.max(prevRoster.length, targetSlot + 1);
  const nextRoster: FarmWorkerProfile[] = [];
  for (let i = 0; i < nextLen; i++) {
    nextRoster.push(i === targetSlot ? { name: nextName, avatar: nextAvatar } : getFarmWorkerProfile(state, workerId, i));
  }

  const xp = state.xp + 45;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins - hireCost,
      xp,
      level: newLevel,
      hiredWorkers: {
        ...(state.hiredWorkers ?? {}),
        [workerId]: true,
      },
      workerCounts: {
        ...(state.workerCounts ?? {}),
        [workerId]: nextCount,
      },
      workerProfiles:
        targetSlot === 0
          ? {
              ...(state.workerProfiles ?? {}),
              [workerId]: {
                name: nextName,
                avatar: nextAvatar,
              },
            }
          : state.workerProfiles,
      workerRosters: {
        ...(state.workerRosters ?? {}),
        [workerId]: nextRoster,
      },
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + hireCost,
      },
    },
    message: `Hired ${nextName} (${spec.title} #${nextCount}/${needed})! ${spec.benefitLabel}. (+45 XP)`,
    effects: [],
    sfx: 'levelUp',
    leveledUp,
  };
}

export function runFieldHandHarvestAll(state: FarmState): ActionOutcome {
  const hiredCount = getHiredWorkerCountForRole(state, 'field_hand');
  if (hiredCount <= 0) {
    return { state, message: 'Hire your Field Hand & Crop Worker in Farm Crew first!', effects: [] };
  }

  const isMature = (p: PlotState) =>
    p.stage === 'planted' && p.cropId !== null && !p.withered && p.growthDays >= CROPS[p.cropId].growthDays;
  const allMatureIndices = state.plots.filter(isMature).map((p) => p.id);

  if (allMatureIndices.length === 0) {
    return {
      state,
      message: 'No crops are ripe to harvest yet — keep watering your growing plots!',
      effects: [],
      sfx: 'click',
    };
  }

  const maxCapacity = hiredCount * 48;
  const targetIndices = allMatureIndices.slice(0, maxCapacity);
  const remainingUnserved = allMatureIndices.length - targetIndices.length;

  const plots = state.plots.map((p) => ({ ...p }));
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let xp = state.xp;
  const effects: CanvasEffectEvent[] = [];
  const hasHarvester = getMachineryTier(state, 'harvester') >= 1;

  const coverage = getScarecrowCoverage(state);
  const allPlantedIds = state.plots
    .filter((p) => p.stage === 'planted' && !p.withered)
    .map((p) => p.id);
  const protectedPlotIds = new Set(allPlantedIds.slice(0, coverage.coveredPlots));

  let totalUnits = 0;
  let nibbledPlots = 0;
  targetIndices.forEach((idx) => {
    const p = plots[idx];
    if (!p.cropId) return;
    const crop = CROPS[p.cropId];
    let qty = crop.yieldPerPlot;
    if (p.composted) qty += 1;
    if (p.soilHealth >= 80) qty += 1;
    else if (p.soilHealth < 45) qty = Math.max(1, qty - 1);
    if (hasHarvester) qty += 1;

    const isPlotProtected = protectedPlotIds.has(idx);
    if (!isPlotProtected && qty > 1) {
      qty -= 1;
      nibbledPlots += 1;
    }

    barn[crop.id] = (barn[crop.id] || 0) + qty;
    totalUnits += qty;
    stats.cropsHarvested += qty;

    p.soilHealth = Math.max(25, Math.min(100, p.soilHealth + crop.nitrogenDelta));
    p.lastFamily = crop.soilFamily;
    p.stage = 'tilled';
    p.cropId = null;
    p.growthDays = 0;
    p.composted = false;
    p.wateredToday = state.weather === 'Rainy';

    xp += hasHarvester ? Math.round(crop.xpPerHarvest * 1.15) : crop.xpPerHarvest;
    effects.push({
      id: effectSeq++,
      type: 'harvest',
      plotIndex: idx,
      label: isPlotProtected ? `+${qty} ${crop.name}` : `+${qty} ${crop.name} (Crow!)`,
      color: crop.color,
    });
  });

  let tutorialStep = state.tutorialStep;
  if (state.tutorialActive && tutorialStep === 5) {
    tutorialStep = 6;
  }

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const crowNote = nibbledPlots > 0 ? ` (${nibbledPlots} unprotected plots nibbled by crows!)` : '';
  const capacityNote =
    remainingUnserved > 0
      ? ` (${remainingUnserved} more ripe plots need another Field Hand for your ${getFarmFieldCount(state)} fields!)`
      : '';

  return {
    state: {
      ...state,
      plots,
      barn,
      stats,
      xp,
      level: newLevel,
      tutorialStep,
    },
    message: `Field Hand harvested ${targetIndices.length} ripe ${targetIndices.length === 1 ? 'plot' : 'plots'} (+${totalUnits} crops)!${crowNote}${capacityNote}`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'harvest',
    leveledUp,
  };
}

export function runIrrigationTechWaterAll(state: FarmState): ActionOutcome {
  const hiredCount = getHiredWorkerCountForRole(state, 'irrigation_tech');
  if (hiredCount <= 0) {
    return { state, message: 'Hire your Irrigation & Soil Tech in Farm Crew first!', effects: [] };
  }

  const plots = state.plots.map((p) => ({ ...p }));
  const thirstyIds = plots
    .filter((p) => p.stage === 'planted' && !p.withered && !p.wateredToday)
    .map((p) => p.id);

  if (thirstyIds.length === 0) {
    return {
      state,
      message: 'Every growing crop across your fields already has plenty of water today!',
      effects: [],
      sfx: 'click',
    };
  }

  const maxCapacity = hiredCount * 48;
  const targetIds = thirstyIds.slice(0, maxCapacity);
  const remaining = thirstyIds.length - targetIds.length;
  const effects: CanvasEffectEvent[] = [];

  targetIds.forEach((id) => {
    const p = plots[id];
    p.wateredToday = true;
    p.dryDays = 0;
    effects.push({ id: effectSeq++, type: 'water', plotIndex: p.id, label: 'Watered' });
  });

  const wateredCount = targetIds.length;
  const xp = state.xp + wateredCount * 3;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  let tutorialStep = state.tutorialStep;
  if (state.tutorialActive && tutorialStep === 2) {
    tutorialStep = 3;
  }
  const capacityNote =
    remaining > 0
      ? ` (${remaining} more plots need another Irrigation Tech for your ${getFarmFieldCount(state)} fields!)`
      : '';

  return {
    state: {
      ...state,
      plots,
      xp,
      level: newLevel,
      tutorialStep,
    },
    message: `Irrigation Tech watered ${wateredCount} thirsty ${wateredCount === 1 ? 'crop' : 'crops'}! (+${wateredCount * 3} XP)${capacityNote}`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'water',
    leveledUp,
  };
}

export function runEquipmentOperatorTillAll(state: FarmState): ActionOutcome {
  const hiredCount = getHiredWorkerCountForRole(state, 'equipment_operator');
  if (hiredCount <= 0) {
    return { state, message: 'Hire your Equipment Operator & Mechanic in Farm Crew first!', effects: [] };
  }

  const plots = state.plots.map((p) => ({ ...p }));
  const untilledIds = plots
    .filter((p) => p.stage === 'fallow' || p.withered)
    .map((p) => p.id);

  if (untilledIds.length === 0) {
    return {
      state,
      message: 'Every plot across your fields is already tilled or growing a crop!',
      effects: [],
      sfx: 'click',
    };
  }

  const maxCapacity = hiredCount * 64;
  const targetIds = untilledIds.slice(0, maxCapacity);
  const remaining = untilledIds.length - targetIds.length;
  const effects: CanvasEffectEvent[] = [];

  targetIds.forEach((id) => {
    const p = plots[id];
    p.stage = 'tilled';
    p.cropId = null;
    p.growthDays = 0;
    p.withered = false;
    p.wateredToday = state.weather === 'Rainy';
    effects.push({ id: effectSeq++, type: 'till', plotIndex: p.id, label: 'Tilled' });
  });

  const tilledCount = targetIds.length;
  const xp = state.xp + tilledCount * 3;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  let tutorialStep = state.tutorialStep;
  if (state.tutorialActive && tutorialStep === 0) {
    tutorialStep = 1;
  }
  const capacityNote =
    remaining > 0
      ? ` (${remaining} more plots need another Equipment Operator for your ${getFarmFieldCount(state)} fields!)`
      : '';

  return {
    state: {
      ...state,
      plots,
      xp,
      level: newLevel,
      tutorialStep,
    },
    message: `Equipment Operator tilled ${tilledCount} open ${tilledCount === 1 ? 'plot' : 'plots'}! (+${tilledCount * 3} XP)${capacityNote}`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'tractor',
    leveledUp,
  };
}

export function runShearerFarrierPrep(
  state: FarmState,
  nowMs: number = Date.now()
): ActionOutcome {
  const hiredCount = getHiredWorkerCountForRole(state, 'shearer_farrier');
  if (hiredCount <= 0) {
    return { state, message: 'Hire your Shearer & Farrier in Farm Crew first!', effects: [] };
  }

  const targetPens: AnimalType[] = ['sheep', 'horses', 'pigs'];
  const animals = { ...state.animals };
  const maxCapacity = hiredCount * 10;
  let cleanedTotal = 0;
  let unservedTotal = 0;
  let xpGain = 0;
  const effects: CanvasEffectEvent[] = [];

  for (const type of targetPens) {
    const pen = { ...animals[type] };
    if (!pen.unlocked || pen.count <= 0) continue;
    const { caredSet } = getIndividualCareSets(pen);
    const healths = getAnimalHealths(pen);
    const illSet = new Set(getIllIndices(pen));
    const cleanedAtByIndex = { ...(pen.cleanedAtByIndex || {}) };
    let penCleaned = 0;

    for (let i = 0; i < pen.count; i++) {
      if (illSet.has(i)) continue;
      if (!isAnimalCleanNow(pen, i, nowMs)) {
        if (cleanedTotal >= maxCapacity) {
          unservedTotal += 1;
          continue;
        }
        caredSet.add(i);
        cleanedAtByIndex[String(i)] = nowMs;
        pen.happiness = Math.min(100, pen.happiness + 5);
        healths[i] = Math.min(100, (healths[i] ?? 90) + 8);
        xpGain += 6;
        penCleaned += 1;
        cleanedTotal += 1;
      }
    }

    if (penCleaned > 0) {
      pen.animalHealths = healths;
      pen.cleanedAtByIndex = cleanedAtByIndex;
      pen.caredIndicesToday = Array.from(caredSet).sort((a, b) => a - b);
      const healthyIndices = Array.from({ length: pen.count }, (_, i) => i).filter((i) => !illSet.has(i));
      pen.caredToday = healthyIndices.length > 0 && healthyIndices.every((i) => caredSet.has(i));
      animals[type] = pen;
      effects.push({
        id: effectSeq++,
        type: 'animal',
        animalType: type,
        label: 'Farrier Prepped!',
      });
    }
  }

  let pigBristles = state.pigBristles ?? 0;
  let horseBrushes = state.horseBrushes ?? 0;
  let brushesMade = 0;
  const stats = { ...state.stats };
  while (pigBristles >= 3) {
    pigBristles -= 3;
    horseBrushes += 1;
    brushesMade += 1;
    stats.brushesCrafted = (stats.brushesCrafted ?? 0) + 1;
    xpGain += 12;
  }

  if (cleanedTotal === 0 && brushesMade === 0) {
    return {
      state,
      message: 'Your Sheep, Horses, and Pigs are already brushed clean (need 3 Pig Bristles to craft a Horse Brush)!',
      effects: [],
      sfx: 'click',
    };
  }

  const xp = state.xp + xpGain;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const parts: string[] = [];
  if (cleanedTotal > 0) parts.push(`cleaned & brushed ${cleanedTotal} sheep/horses/pigs`);
  if (brushesMade > 0) parts.push(`crafted ${brushesMade} Horse ${brushesMade === 1 ? 'Brush' : 'Brushes'}`);
  const capacityNote =
    unservedTotal > 0
      ? ` (${unservedTotal} more need another Shearer & Farrier!)`
      : '';

  return {
    state: {
      ...state,
      animals,
      pigBristles,
      horseBrushes,
      stats,
      xp,
      level: newLevel,
    },
    message: `Shearer & Farrier ${parts.join(' and ')}! Ready for your hands-on shearing, clipping & grooming! (+${xpGain} XP)${capacityNote}`,
    effects,
    sfx: leveledUp ? 'levelUp' : 'craft',
    leveledUp,
  };
}

export function runFarmVetCareAll(state: FarmState): ActionOutcome {
  const hiredCount = getHiredWorkerCountForRole(state, 'farm_vet');
  if (hiredCount <= 0) {
    return { state, message: 'Hire your Farm Veterinarian in Farm Crew first!', effects: [] };
  }

  const animals = { ...state.animals };
  const stats = { ...state.stats };
  const maxCapacity = hiredCount * 16;
  let animalsTouched = 0;
  let unservedNeedCare = 0;
  let illTreated = 0;
  let recoveredCount = 0;
  let tuneUps = 0;
  let xpGain = 0;
  const effects: CanvasEffectEvent[] = [];

  for (const type of ANIMAL_ORDER) {
    const pen = { ...animals[type] };
    if (!pen.unlocked || pen.count <= 0) continue;
    const healths = getAnimalHealths(pen);
    const illSet = new Set(getIllIndices(pen));
    let penTouched = false;

    for (let i = 0; i < pen.count; i++) {
      if (illSet.has(i)) {
        if (animalsTouched >= maxCapacity) {
          unservedNeedCare += 1;
          continue;
        }
        const nextHp = Math.min(100, (healths[i] ?? 35) + 32);
        healths[i] = nextHp;
        illTreated += 1;
        animalsTouched += 1;
        penTouched = true;
        if (nextHp >= HEALTH_RECOVER_THRESHOLD) {
          illSet.delete(i);
          recoveredCount += 1;
          stats.animalsHealed = (stats.animalsHealed ?? 0) + 1;
          pen.happiness = Math.min(100, pen.happiness + 10);
          xpGain += 22;
        } else {
          xpGain += 8;
        }
      } else if ((healths[i] ?? 90) < 92) {
        if (animalsTouched >= maxCapacity) {
          unservedNeedCare += 1;
          continue;
        }
        healths[i] = Math.min(100, (healths[i] ?? 90) + 12);
        tuneUps += 1;
        animalsTouched += 1;
        penTouched = true;
        xpGain += 4;
      }
    }

    if (penTouched) {
      pen.animalHealths = healths;
      pen.illIndices = Array.from(illSet).sort((a, b) => a - b);
      animals[type] = pen;
      effects.push({
        id: effectSeq++,
        type: 'animal',
        animalType: type,
        label: 'Vet Checkup!',
      });
    }
  }

  if (illTreated === 0 && tuneUps === 0) {
    return {
      state,
      message: 'Farm Veterinarian checked every pasture — all your animals are already in tip-top health!',
      effects: [],
      sfx: 'click',
    };
  }

  const xp = state.xp + xpGain;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const capacityNote =
    unservedNeedCare > 0 ? ` (${unservedNeedCare} more need another Farm Vet!)` : '';

  const summary =
    illTreated > 0
      ? `Farm Vet gave a gentle checkup to ${illTreated} resting ${illTreated === 1 ? 'animal' : 'animals'}${recoveredCount > 0 ? ` (${recoveredCount} recovered & went home!)` : ''}! (+${xpGain} XP)${capacityNote}`
      : `Farm Vet gave wellness checkups to ${tuneUps} animals (+12% HP)! (+${xpGain} XP)${capacityNote}`;

  return {
    state: {
      ...state,
      animals,
      stats,
      xp,
      level: newLevel,
    },
    message: summary,
    effects,
    sfx: leveledUp ? 'levelUp' : recoveredCount > 0 ? 'ribbon' : 'heal',
    leveledUp,
  };
}

export function runMarketHelperDeliverAnimalGoods(state: FarmState): ActionOutcome {
  if (!hasHiredWorker(state, 'market_helper')) {
    return { state, message: 'Hire your Market & Delivery Helper in Farm Crew first!', effects: [] };
  }

  const bonusPct = Math.round(getMarketSaleBonusRate(state) * 100);
  const animalGoods: ProductId[] = ['eggs', 'duckEggs', 'milk', 'goatMilk', 'wool', 'horseRides'];
  let current = state;
  let totalItemsSold = 0;
  let totalCoinsEarned = 0;
  let anyLeveledUp = false;

  for (const id of animalGoods) {
    const qty = current.barn[id] || 0;
    if (qty <= 0) continue;
    const beforeCoins = current.coins;
    const res = sellProduct(current, id, qty);
    current = res.state;
    totalItemsSold += qty;
    totalCoinsEarned += current.coins - beforeCoins;
    if (res.leveledUp) anyLeveledUp = true;
  }

  if (totalItemsSold === 0) {
    return {
      state,
      message: 'No animal goods in your Barn right now — gather eggs, milk, wool, or passes first!',
      effects: [],
      sfx: 'click',
    };
  }

  return {
    state: current,
    message: `Market Helper delivered ${totalItemsSold} animal goods with +${bonusPct}% Market Bonus for $${totalCoinsEarned}!`,
    effects: [],
    sfx: anyLeveledUp ? 'levelUp' : 'coin',
    leveledUp: anyLeveledUp,
  };
}

export function collectHenHouseEggs(state: FarmState, count = 1, henIndex?: number): ActionOutcome {
  const pen = { ...state.animals.chickens };
  const perHen = getHenEggCounts(pen);
  const totalAvailable = perHen.reduce((sum, n) => sum + n, 0);

  if (!pen.unlocked || totalAvailable <= 0) {
    return {
      state,
      message: 'All nests are gathered for now — every hen will lay fresh eggs tomorrow morning!',
      effects: [],
    };
  }

  let grabbed = 0;
  let grabbedHenName: string | null = null;

  if (typeof henIndex === 'number' && henIndex >= 0 && henIndex < perHen.length) {
    const availInNest = perHen[henIndex];
    if (availInNest <= 0) {
      const name = HEN_NAMES[henIndex] || `Hen #${henIndex + 1}`;
      return {
        state,
        message: `${name}'s nest is already gathered for today — she'll lay a fresh egg tomorrow!`,
        effects: [],
      };
    }
    grabbed = Math.min(availInNest, Math.max(1, Math.round(count)));
    perHen[henIndex] -= grabbed;
    grabbedHenName = HEN_NAMES[henIndex] || `Hen #${henIndex + 1}`;
  } else {
    let remainingToGrab = Math.min(totalAvailable, Math.max(1, Math.round(count)));
    for (let i = 0; i < perHen.length && remainingToGrab > 0; i++) {
      if (perHen[i] > 0) {
        const take = Math.min(perHen[i], remainingToGrab);
        perHen[i] -= take;
        grabbed += take;
        remainingToGrab -= take;
      }
    }
  }

  pen.eggsPerHenToday = perHen;
  pen.readyProduce = perHen.reduce((sum, n) => sum + n, 0);

  const barn = {
    ...state.barn,
    eggs: (state.barn.eggs || 0) + grabbed,
  };
  const stats = {
    ...state.stats,
    animalGoodsCollected: state.stats.animalGoodsCollected + grabbed,
  };
  const xp = state.xp + grabbed * 12;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        chickens: pen,
      },
    },
    message:
      grabbed === 1 && grabbedHenName
        ? `Grabbed 1 Fresh Egg from ${grabbedHenName}'s nest — ${barn.eggs} ready to sell at the Market!`
        : grabbed === 1
        ? `Grabbed 1 Fresh Egg into your basket — now ${barn.eggs} ready to sell at the Market!`
        : `Grabbed ${grabbed} Fresh Eggs into your basket — now ${barn.eggs} ready to sell at the Market!`,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType: 'chickens',
        label: `+${grabbed} Fresh ${grabbed === 1 ? 'Egg' : 'Eggs'}`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : 'harvest',
    leveledUp,
  };
}

let saleLessonSeq = 1;

export function sellProduct(state: FarmState, productId: ProductId, quantity: number): ActionOutcome {
  const owned = state.barn[productId] || 0;
  const qty = Math.min(owned, Math.max(0, quantity));
  if (qty <= 0) return { state, effects: [] };

  const meta = PRODUCTS[productId];
  const listing = hydrateMarketListing(state.market[productId]);
  const baseEarned = listing.price * qty;
  const bonusRate = getMarketSaleBonusRate(state);
  const helperBonus = bonusRate > 0 ? Math.max(1, Math.round(baseEarned * bonusRate)) : 0;
  const earned = baseEarned + helperBonus;
  const deltaVsBase = (listing.price - listing.basePrice) * qty;
  const isSmartSale = listing.demandLevel > listing.supplyLevel;
  const bonusXp = isSmartSale ? qty * 3 : 0;

  // Selling lots of the same item in one day fills town shelves and raises Supply!
  const newSoldToday = listing.soldToday + qty;
  const supplyBump = Math.floor(newSoldToday / 3) - Math.floor(listing.soldToday / 3);
  const supplyAfter = Math.min(5, listing.supplyLevel + supplyBump);
  const afterPricing = computeSupplyDemandPrice(listing.basePrice, supplyAfter, listing.demandLevel);

  const updatedListing: MarketListing = {
    ...listing,
    supplyLevel: supplyAfter,
    soldToday: newSoldToday,
    price: afterPricing.price,
    trend: afterPricing.trend,
    reason:
      supplyAfter > listing.supplyLevel
        ? `You stocked town shelves with ${newSoldToday} ${meta.name}! Higher Supply cools the price down until tomorrow.`
        : listing.reason,
  };

  let headline = `Fair Steady Sale — Earned $${earned}!`;
  let explanation = `Shelves (${listing.supplyLevel}/5) and shoppers (${listing.demandLevel}/5) matched evenly, so you earned the normal $${listing.price} per ${meta.unitLabel}${helperBonus > 0 ? ` plus +$${helperBonus} Market Helper bonus` : ''}.`;

  if (isSmartSale && supplyAfter > listing.supplyLevel) {
    headline = `Smart Sale! +$${deltaVsBase} Extra — And Watch Supply Rise!`;
    explanation = `High Demand (${listing.demandLevel}/5 shoppers) beat low Supply (${listing.supplyLevel}/5 shelves), earning you $${deltaVsBase} extra! Because you stocked town shelves with ${qty} ${meta.name}, Supply rose to ${supplyAfter}/5 and the next price cooled to $${afterPricing.price} until tomorrow.`;
  } else if (isSmartSale) {
    headline = `Smart Farmer Sale! +$${deltaVsBase} Extra Profit!`;
    explanation = `Lots of shoppers wanted ${meta.name} (Demand ${listing.demandLevel}/5) while shelves only had ${listing.supplyLevel}/5! When Demand is higher than Supply, prices go UP — you earned +${bonusXp} Smart Seller XP too!`;
  } else if (listing.trend === 'low') {
    const lessAmount = Math.abs(deltaVsBase);
    headline = `Surplus Sale — Shelves Were Already Full!`;
    explanation = `Town shelves already had lots of ${meta.name} (Supply ${listing.supplyLevel}/5) and fewer shoppers (Demand ${listing.demandLevel}/5), so you earned $${lessAmount} less than normal. Saving extras in your barn until Demand rises earns more!`;
  } else if (supplyAfter > listing.supplyLevel) {
    headline = `You Stocked Town Shelves — Supply Went Up!`;
    explanation = `Selling ${qty} ${meta.name} filled town shelves from ${listing.supplyLevel}/5 to ${supplyAfter}/5! More Supply cools the price to $${afterPricing.price} until new shoppers come tomorrow.`;
  }

  const saleLesson: SaleLesson = {
    id: saleLessonSeq++,
    productId,
    productName: meta.name,
    quantity: qty,
    unitPrice: listing.price,
    basePrice: listing.basePrice,
    earned,
    deltaVsBase,
    supplyBefore: listing.supplyLevel,
    supplyAfter,
    demandLevel: listing.demandLevel,
    newPriceAfter: afterPricing.price,
    headline,
    explanation,
    isSmartSale,
    bonusXp,
  };

  const barn = { ...state.barn, [productId]: owned - qty };
  const stats = {
    ...state.stats,
    totalEarned: state.stats.totalEarned + earned,
    smartSalesCount: (state.stats.smartSalesCount ?? 0) + (isSmartSale ? 1 : 0),
  };
  const xp = state.xp + qty * 5 + bonusXp;
  let tutorialStep = state.tutorialStep;
  if (state.tutorialActive && tutorialStep === 6) {
    tutorialStep = 7;
  }

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;
  const helperNote = helperBonus > 0 ? ` (includes +$${helperBonus} Market Helper bonus)` : '';

  return {
    state: {
      ...state,
      coins: state.coins + earned,
      xp,
      level: newLevel,
      barn,
      market: {
        ...state.market,
        [productId]: updatedListing,
      },
      stats,
      soldAtMarketDayKey: getDayKey(state),
      tutorialStep,
    },
    message: isSmartSale
      ? `Smart Sale! Sold ${qty} ${meta.name} for $${earned} (+$${deltaVsBase} High Demand bonus)${helperNote}!`
      : `Sold ${qty} ${meta.name} for $${earned}${helperNote}!`,
    effects: [],
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
    saleLesson,
  };
}

export function buyMachinery(state: FarmState, machineId: MachineryId): ActionOutcome {
  const spec = MACHINERY[machineId];
  const currentTier = getMachineryTier(state, machineId);
  const stage1Cost = getMachineryEffectiveCost(state, spec.cost);

  // Stage 1: Starter Row Machine (or Greenhouse)
  if (currentTier === 0) {
    if (state.level < spec.unlockLevel) {
      return { state, message: `Reach Farm Level ${spec.unlockLevel} to unlock the ${spec.name}.`, effects: [] };
    }
    if (state.coins < stage1Cost) {
      return { state, message: `You need $${stage1Cost} to buy the ${spec.name}.`, effects: [] };
    }

    const xp = state.xp + 45;
    const newLevel = getLevelFromXp(xp);
    const leveledUp = newLevel > state.level;

    return {
      state: {
        ...state,
        coins: state.coins - stage1Cost,
        xp,
        level: newLevel,
        machinery: {
          ...state.machinery,
          [machineId]: true,
        },
        machineryTiers: {
          ...(state.machineryTiers ?? {}),
          [machineId]: 1,
        },
        stats: {
          ...state.stats,
          totalSpent: state.stats.totalSpent + stage1Cost,
        },
      },
      message: `Unlocked ${spec.name}! ${spec.benefitLabel}.`,
      effects: [],
      sfx: 'levelUp',
      leveledUp,
    };
  }

  // Stage 2: Optional Whole-Field Upgrade unlocked gradually as the farm expands
  const upgrade = spec.fieldUpgrade;
  if (!upgrade || currentTier >= 2) {
    return { state, message: `${spec.name} is already fully upgraded on your farm!`, effects: [] };
  }

  const currentFields = getFarmFieldCount(state);
  if (currentFields < upgrade.minFields) {
    return {
      state,
      message: `Expand your farm to ${upgrade.minFields} fields (you have ${currentFields}) to unlock the ${upgrade.name}.`,
      effects: [],
    };
  }
  if (state.level < upgrade.unlockLevel) {
    return {
      state,
      message: `Reach Farm Level ${upgrade.unlockLevel} to unlock the ${upgrade.name}.`,
      effects: [],
    };
  }
  const upgradeCost = getMachineryEffectiveCost(state, upgrade.cost);
  if (state.coins < upgradeCost) {
    return {
      state,
      message: `You need $${upgradeCost} to upgrade to the ${upgrade.name}.`,
      effects: [],
    };
  }

  const xp = state.xp + 65;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins - upgradeCost,
      xp,
      level: newLevel,
      machineryTiers: {
        ...(state.machineryTiers ?? {}),
        [machineId]: 2,
      },
      stats: {
        ...state.stats,
        totalSpent: state.stats.totalSpent + upgradeCost,
      },
    },
    message: `Upgraded to ${upgrade.name}! ${upgrade.benefitLabel}.`,
    effects: [],
    sfx: 'levelUp',
    leveledUp,
  };
}

export function advanceDay(state: FarmState, now = Date.now()): FarmState {
  const realSeason = getCurrentRealWorldSeason(new Date(now));
  const seasonChanged = realSeason !== state.season;
  const nextSeason = realSeason;
  const nextDay = seasonChanged ? 1 : state.day + 1;
  const nextYear =
    seasonChanged && state.season === 'Winter' && nextSeason === 'Spring'
      ? state.year + 1
      : state.year;

  const nextWeather = seasonChanged ? rollWeather(nextSeason) : state.tomorrowWeather;
  const nextTomorrowWeather = rollWeather(nextSeason);
  const hasGreenhouse = state.machinery.greenhouse;
  // Only natural Rain auto-waters crops; children must actively water crops every sunny/breezy day!
  const autoWateredBy: DailyReport['autoWateredBy'] = nextWeather === 'Rainy' ? 'rain' : null;

  let cropsMatured = 0;
  let cropsWithered = 0;
  let cropsThirsty = 0;

  const plots: PlotState[] = state.plots.map((p) => {
    const next = { ...p };
    if (next.stage === 'planted' && next.cropId && !next.withered) {
      const crop = CROPS[next.cropId];
      // Check if season frost hurts out-of-season crops
      if (!canCropGrowInSeason(next.cropId, nextSeason, hasGreenhouse) && nextSeason === 'Winter' && !crop.winterHardy) {
        next.withered = true;
        cropsWithered++;
      } else {
        const wasMature = next.growthDays >= crop.growthDays;
        if (next.wateredToday || state.weather === 'Rainy') {
          next.dryDays = 0;
          next.growthDays = Math.min(crop.growthDays, next.growthDays + 1);
          if (!wasMature && next.growthDays >= crop.growthDays) {
            cropsMatured++;
          }
        } else if (!wasMature) {
          // Missed daily water! Does not progress — day 1 = thirsty/stalled, day 2 = wilts!
          const nextDry = (next.dryDays || 0) + 1;
          next.dryDays = nextDry;
          if (nextDry >= 2) {
            next.withered = true;
            cropsWithered++;
          } else {
            cropsThirsty++;
          }
        }
      }
    }

    // Reset daily watering (only Rainy mornings auto-water)
    next.wateredToday = autoWateredBy === 'rain' && next.stage === 'planted' && !next.withered;
    if (next.wateredToday) {
      next.dryDays = 0;
    }
    // Slight natural soil recovery on fallow plots
    if (next.stage === 'fallow') {
      next.soilHealth = Math.min(100, next.soilHealth + 3);
      next.dryDays = 0;
    }
    return next;
  });

  // Scarecrow overnight crow check on planted crops
  const preAdvanceCoverage = getScarecrowCoverage(state);
  let cropsNibbledByCrows = 0;
  const scarecrowsNeeded = preAdvanceCoverage.needed;
  if (preAdvanceCoverage.unprotectedPlots > 0) {
    const unprotectedIndices = plots
      .filter((p) => p.stage === 'planted' && !p.withered)
      .slice(preAdvanceCoverage.coveredPlots)
      .map((p) => p.id);
    const nibbleTargetCount = Math.min(unprotectedIndices.length, Math.max(1, Math.ceil(preAdvanceCoverage.unprotectedPlots / 3)));
    for (let i = 0; i < nibbleTargetCount; i++) {
      const targetPlot = plots[unprotectedIndices[i]];
      if (targetPlot) {
        targetPlot.soilHealth = Math.max(30, targetPlot.soilHealth - 4);
        cropsNibbledByCrows += 1;
      }
    }
  }

  // Update animals overnight (including individual health bars, babies growing up & Cozy Care Hut routing!)
  const produceReady: string[] = [];
  const sickAnimalNames: string[] = [];
  const babiesGrownUp: string[] = [];
  let babyGraduationCoins = 0;
  let happyAnimalDays = state.stats.happyAnimalDays;
  const animals = { ...state.animals };
  const hasHappySheepdog =
    animals.sheepdog?.unlocked && animals.sheepdog.count > 0 && animals.sheepdog.happiness >= 75;
  const hasHappyBarnOwls =
    animals.owls?.unlocked && animals.owls.count > 0 && animals.owls.happiness >= 70;

  ANIMAL_ORDER.forEach((type) => {
    const pen = { ...animals[type] };
    const spec = ANIMAL_SPECS[type];
    if (pen.unlocked && pen.count > 0) {
      const wellCared = pen.fedToday && pen.wateredToday;
      const dogCalmBonus = hasHappySheepdog && (type === 'sheep' || type === 'goats' || type === 'chickens') ? 3 : 0;
      const owlBarnBonus = hasHappyBarnOwls && type !== 'owls' ? 4 : 0;
      if (wellCared) {
        pen.happiness = Math.min(100, pen.happiness + (pen.caredToday ? 8 : 4) + dogCalmBonus + owlBarnBonus);
        happyAnimalDays += 1;
      } else {
        pen.happiness = Math.max(30, pen.happiness - 10 + dogCalmBonus + owlBarnBonus);
      }

      // Per-animal health changes overnight: neglecting feeding/watering/care drops health!
      const prevHealths = getAnimalHealths(pen);
      const prevIllSet = new Set(getIllIndices(pen));
      const nextIllSet = new Set(prevIllSet);

      const { fedSet, wateredSet, caredSet } = getIndividualCareSets(pen);

      const nextHealths = prevHealths.map((hp, i) => {
        if (prevIllSet.has(i)) {
          // Resting in the Care Hut keeps health stable until nursed by the player
          return Math.max(15, hp);
        }
        const wasFed = fedSet.has(i);
        const wasWatered = wateredSet.has(i);
        const wasCared = caredSet.has(i) || isAnimalCleanNow(pen, i, now);

        let delta = 0;
        if (wasFed && wasWatered) {
          delta = wasCared ? 14 : 9;
        } else {
          if (!wasFed) delta -= 22;
          if (!wasWatered) delta -= 18;
          if (!wasCared) delta -= 8;
        }
        if (hasHappyBarnOwls && type !== 'owls') {
          delta += 3;
        }
        const nextHp = Math.max(15, Math.min(100, hp + delta));
        if (nextHp <= HEALTH_ILL_THRESHOLD) {
          nextIllSet.add(i);
          sickAnimalNames.push(`${getAnimalDisplayName(type, i)} (${spec.singular})`);
        }
        return nextHp;
      });

      pen.animalHealths = nextHealths;
      pen.illIndices = Array.from(nextIllSet).sort((a, b) => a - b);

      const healthyCount = Math.max(0, pen.count - pen.illIndices.length);

      if (type === 'cows' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Cow ready to milk' : 'Cows ready to milk'}`);
      } else if (type === 'goats' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Goat ready to milk' : 'Goats ready to milk'}`);
      } else if (type === 'sheep' && healthyCount > 0) {
        produceReady.push(`${healthyCount} Sheep ready to shear`);
      } else if (type === 'horses' && healthyCount > 0) {
        pen.manurePilesToday = Math.min(pen.count + 2, (pen.manurePilesToday || 0) + healthyCount);
        produceReady.push(
          `${healthyCount} ${healthyCount === 1 ? 'Horse' : 'Horses'} & ${pen.manurePilesToday} Manure Piles to shovel`
        );
      } else if (type === 'pigs' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Pig ready for bristle grooming' : 'Pigs ready for bristle grooming'}`);
      } else if (type === 'sheepdog' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Sheepdog ready to play' : 'Sheepdogs ready to play'}`);
      } else if (type === 'ducks' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Duck with Fresh Duck Eggs' : 'Ducks with Fresh Duck Eggs'}`);
      } else if (type === 'owls' && healthyCount > 0) {
        produceReady.push(`${healthyCount} ${healthyCount === 1 ? 'Barn Owl ready for barn patrol' : 'Barn Owls ready for barn patrol'}`);
      } else if (type === 'chickens') {
        // Healthy chickens ALWAYS lay at least 1 fresh egg every day (2 if fed & watered!); ill hens rest in Care Hut
        const currentPerHen = getHenEggCounts(pen);
        const nextPerHen = Array.from({ length: pen.count }, (_, i) => {
          const prev = currentPerHen[i] || 0;
          if (nextIllSet.has(i)) return prev;
          const henWellCared = fedSet.has(i) && wateredSet.has(i);
          const laidToday = henWellCared ? 2 : 1;
          return Math.min(3, prev + laidToday);
        });
        pen.eggsPerHenToday = nextPerHen;
        pen.readyProduce = nextPerHen.reduce((sum, n) => sum + n, 0);
        pen.daysUntilProduce = 1;
        if (pen.readyProduce > 0) {
          produceReady.push(`${pen.readyProduce} ${spec.productName}`);
        }
      }

      // Age baby animals overnight — after 2 cozy mornings they grow up!
      const babySpec = BABY_ANIMAL_SPECS[type];
      const maxAdultsForPen = getPenMaxCount(type, pen);
      const existingBabies = Array.isArray(pen.babies) ? pen.babies : [];
      const nextBabies: BabyAnimal[] = [];
      existingBabies.forEach((baby) => {
        const nextAge = (baby.ageDays || 0) + 1;
        if (nextAge >= babySpec.growthDays) {
          if (pen.count < maxAdultsForPen) {
            pen.count += 1;
            pen.animalHealths = [...(pen.animalHealths || []), 96];
            if (type === 'chickens') {
              const prevEggs = Array.isArray(pen.eggsPerHenToday) ? [...pen.eggsPerHenToday] : [];
              prevEggs.push(1);
              pen.eggsPerHenToday = prevEggs;
              pen.readyProduce = prevEggs.reduce((sum, n) => sum + n, 0);
            }
            const msg = `Baby ${babySpec.singular} ${baby.name} grew up and joined your ${spec.name}!`;
            babiesGrownUp.push(msg);
            produceReady.push(msg);
          } else {
            babyGraduationCoins += BABY_MEADOW_GRADUATION_GIFT;
            const msg = `Baby ${babySpec.singular} ${baby.name} grew up and moved to a sunny neighbor meadow (+$${BABY_MEADOW_GRADUATION_GIFT} gift)!`;
            babiesGrownUp.push(msg);
            produceReady.push(msg);
          }
        } else {
          nextBabies.push({
            ...baby,
            ageDays: nextAge,
            pettedToday: false,
            fedToday: false,
          });
        }
      });
      pen.babies = nextBabies;
      pen.bredToday = false;

      pen.fedToday = false;
      pen.wateredToday = false;
      pen.caredToday = false;
      pen.milkedIndicesToday = [];
      pen.shornIndicesToday = [];
      pen.groomedIndicesToday = [];
      pen.bristledIndicesToday = [];
      pen.playedIndicesToday = [];
      pen.collectedDuckIndicesToday = [];
      pen.patrolledIndicesToday = [];
      pen.fedIndicesToday = [];
      pen.wateredIndicesToday = [];
      pen.caredIndicesToday = [];
    }
    animals[type] = pen;
  });

  const market = generateMarket(nextSeason, nextDay);

  // Pick a helpful, educational morning tip
  let tip = 'Feed and water your animals every day to keep their health bars green and win 1st Prize at the County Fair!';
  if (babiesGrownUp.length > 0) {
    tip = babiesGrownUp[0];
  } else if (sickAnimalNames.length > 0) {
    tip = `${sickAnimalNames.slice(0, 2).join(' & ')} felt unwell from missing food or water and went to the Cozy Care Hut — visit the Care Hut to nurse them back to health!`;
  } else if (cropsNibbledByCrows > 0) {
    const moreNeeded = Math.max(1, scarecrowsNeeded - preAdvanceCoverage.owned);
    tip = `Hungry crows visited ${cropsNibbledByCrows} unprotected crop ${cropsNibbledByCrows === 1 ? 'plot' : 'plots'} overnight! Buy ${moreNeeded} more ${moreNeeded === 1 ? 'Scarecrow' : 'Scarecrows'} (1 per ${SCARECROW_COVERAGE_PLOTS} planted plots) to guard your fields.`;
  } else if (cropsWithered > 0) {
    tip = `${cropsWithered} ${cropsWithered === 1 ? 'crop wilted' : 'crops wilted'} from dry soil! Till them clear and water every day.`;
  } else if (cropsThirsty > 0) {
    tip = `${cropsThirsty} ${cropsThirsty === 1 ? 'crop is' : 'crops are'} thirsty and paused growing — water them today so they don't wilt!`;
  } else if (seasonChanged) {
    tip = `Welcome to ${nextSeason}! Pick ${nextSeason} seeds to match the new weather.`;
  } else if (nextWeather === 'Rainy') {
    tip = 'Rain showers watered all your planted crops automatically today!';
  } else if (nextSeason === 'Winter' && !hasGreenhouse) {
    tip = 'Frost-Hardy Kale grows outside in Winter, and your barn animals love cozy care!';
  } else if (cropsMatured > 0) {
    tip = `${cropsMatured} ${cropsMatured === 1 ? 'plot is' : 'plots are'} ripe and ready to harvest!`;
  }

  let tutorialStep = state.tutorialStep;
  if (state.tutorialActive && tutorialStep === 4) {
    tutorialStep = 5;
  }

  // Update selected crop automatically on season change so young learners always have a valid seed picked
  const selectedCrop = canCropGrowInSeason(state.selectedCrop, nextSeason, hasGreenhouse)
    ? state.selectedCrop
    : getBestCropForSeason(nextSeason, hasGreenhouse);

  // Patient Farmer Sunrise Bonus: reward waiting naturally for the 4-hour sunrise!
  const nextPatienceStreak = (state.patienceStreak ?? 0) + 1;
  const patienceBonusCoins = 20 + Math.min(30, nextPatienceStreak * 5);
  const patienceBonusXp = 15;
  const nextXp = state.xp + patienceBonusXp;
  const nextLevel = getLevelFromXp(nextXp);

  let nextCoins = state.coins + babyGraduationCoins + patienceBonusCoins;
  const hasGrowingCrops = plots.some((p) => p.stage === 'planted' && !p.withered);
  const hasBarnGoods = Object.values(state.barn).some((qty) => qty > 0);
  const hasReadyAnimalGoods = Object.values(animals).some((pen) => pen.readyProduce > 0);
  if (nextCoins < 25 && !hasGrowingCrops && !hasBarnGoods && !hasReadyAnimalGoods) {
    nextCoins += 35;
    tip = 'Neighbors shared a $35 Community Seed Co-op Grant so you can always plant fresh seeds!';
  }

  const report: DailyReport = {
    day: nextDay,
    season: nextSeason,
    year: nextYear,
    weather: nextWeather,
    seasonChanged,
    cropsMatured,
    cropsWithered,
    cropsThirsty,
    cropsNibbledByCrows,
    scarecrowsNeeded,
    animalsSickCount: sickAnimalNames.length,
    sickAnimalNames,
    autoWateredBy,
    produceReady,
    babiesGrownUp,
    patienceBonusCoins,
    patienceStreak: nextPatienceStreak,
    tip,
  };

  return {
    ...state,
    coins: nextCoins,
    xp: nextXp,
    level: nextLevel,
    day: nextDay,
    dayStartedAt: now,
    season: nextSeason,
    year: nextYear,
    weather: nextWeather,
    tomorrowWeather: nextTomorrowWeather,
    selectedCrop,
    plots,
    animals,
    market,
    patienceStreak: nextPatienceStreak,
    tutorialStep,
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + babyGraduationCoins + patienceBonusCoins,
      happyAnimalDays,
      daysPlayed: state.stats.daysPlayed + 1,
    },
    lastReport: report,
  };
}

const ANIMAL_SOUND_MAP: Record<AnimalType, FarmSfxType> = {
  chickens: 'chick',
  ducks: 'duckling',
  cows: 'cow',
  goats: 'goatKid',
  sheep: 'sheep',
  horses: 'horse',
  bulls: 'bull',
  pigs: 'pig',
  sheepdog: 'puppy',
  owls: 'owl',
};

export function breedAnimal(state: FarmState, animalType: AnimalType): ActionOutcome {
  const pen = { ...state.animals[animalType] };
  if (!pen.unlocked) {
    return { state, message: 'Unlock this barn or pasture first!', effects: [] };
  }

  const spec = ANIMAL_SPECS[animalType];
  const babySpec = BABY_ANIMAL_SPECS[animalType];
  const illSet = new Set(getIllIndices(pen));
  const healthyAdults = Math.max(0, pen.count - illSet.size);

  if (animalType === 'cows' || animalType === 'bulls') {
    const cowPen = state.animals.cows;
    const bullPen = state.animals.bulls;
    const healthyCows = cowPen.unlocked
      ? Math.max(0, cowPen.count - getIllIndices(cowPen).length)
      : 0;
    const healthyBulls = bullPen.unlocked
      ? Math.max(0, bullPen.count - getIllIndices(bullPen).length)
      : 0;

    if (!cowPen.unlocked || cowPen.count < 1) {
      return {
        state,
        message:
          'Cows are female and bulls are male! Unlock and adopt at least 1 Dairy Cow in the Dairy Cow Barn so your cow and bull can welcome a baby calf.',
        effects: [],
      };
    }
    if (!bullPen.unlocked || bullPen.count < 1) {
      return {
        state,
        message:
          'Cows are female and bulls are male! Unlock and adopt at least 1 Bull in the separate Bull Pen so your cow and bull can welcome a baby calf.',
        effects: [],
      };
    }
    if (healthyCows < 1) {
      return {
        state,
        message:
          'Nurse your resting Cow back to health in the Cozy Care Hut before pairing your cow and bull to welcome a baby calf!',
        effects: [],
      };
    }
    if (healthyBulls < 1) {
      return {
        state,
        message:
          'Nurse your resting Bull back to health in the Cozy Care Hut before pairing your cow and bull to welcome a baby calf!',
        effects: [],
      };
    }
  } else {
    if (pen.count < babySpec.minParents) {
      return {
        state,
        message:
          animalType === 'chickens'
            ? 'Adopt a Hen first so Sunny the Rooster and your Hen can hatch a fluffy Baby Chick!'
            : `Adopt a 2nd ${spec.singular} first so two happy parents can welcome a Baby ${babySpec.singular}!`,
        effects: [],
      };
    }

    if (healthyAdults < babySpec.minParents) {
      return {
        state,
        message: `Nurse your resting ${spec.singular} back to health in the Cozy Care Hut before welcoming a Baby ${babySpec.singular}!`,
        effects: [],
      };
    }
  }

  const existingBabies = Array.isArray(pen.babies) ? [...pen.babies] : [];
  const maxBabies = getPenMaxBabies(animalType, pen);
  if (existingBabies.length >= maxBabies) {
    const nextUpgrade = getNextPenUpgrade(animalType, pen);
    return {
      state,
      message: nextUpgrade
        ? `Your nursery is full (${maxBabies}/${maxBabies} Baby ${babySpec.plural})! Upgrade to the ${nextUpgrade.name} ($${nextUpgrade.cost}) for room to welcome up to ${nextUpgrade.maxBabies} babies.`
        : `Your nursery is cozy and full with ${maxBabies} adorable Baby ${babySpec.plural}! Care for them until they grow up.`,
      effects: [],
    };
  }

  if (pen.bredToday) {
    return {
      state,
      message: `You already welcomed a Baby ${babySpec.singular} here today! Come back tomorrow morning to welcome another.`,
      effects: [],
    };
  }

  const usedNames = new Set(existingBabies.map((b) => b.name));
  const availableNames = babySpec.names.filter((n) => !usedNames.has(n));
  const chosenName =
    availableNames.length > 0
      ? availableNames[Math.floor(Math.random() * availableNames.length)]
      : `${babySpec.singular} #${existingBabies.length + 1}`;

  const newBaby: BabyAnimal = {
    id: `${animalType}-baby-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: chosenName,
    ageDays: 0,
    pettedToday: false,
    fedToday: false,
  };

  pen.babies = [...existingBabies, newBaby];
  pen.bredToday = true;
  pen.happiness = Math.min(100, pen.happiness + 8);

  const xp = state.xp + 20;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  const welcomeVerb = animalType === 'chickens' ? 'Hatched' : 'Welcomed';
  const parentNote =
    animalType === 'cows' || animalType === 'bulls' ? ' from your Cow & Bull' : '';
  const message = `${welcomeVerb} Baby ${babySpec.singular} ${chosenName}${parentNote}! "${babySpec.soundPhrase}" Pet and feed ${chosenName} in the nursery or watch them play in the Barnyard!`;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      stats: {
        ...state.stats,
        babiesBorn: (state.stats.babiesBorn ?? 0) + 1,
      },
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType,
        label: `Baby ${chosenName}!`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : ANIMAL_SOUND_MAP[animalType],
    leveledUp,
  };
}

export function careForBabyAnimal(
  state: FarmState,
  animalType: AnimalType,
  babyId: string,
  action: 'pet' | 'feed'
): ActionOutcome {
  const pen = { ...state.animals[animalType] };
  const existingBabies = Array.isArray(pen.babies) ? [...pen.babies] : [];
  const babyIndex = existingBabies.findIndex((b) => b.id === babyId);
  if (!pen.unlocked || babyIndex < 0) {
    return { state, effects: [] };
  }

  const baby = { ...existingBabies[babyIndex] };
  const babySpec = BABY_ANIMAL_SPECS[animalType];
  let xp = state.xp;
  let message: string;

  if (action === 'pet') {
    const firstTimeToday = !baby.pettedToday;
    baby.pettedToday = true;
    if (firstTimeToday) {
      pen.happiness = Math.min(100, pen.happiness + 4);
      xp += 6;
    }
    message = `You snuggled Baby ${babySpec.singular} ${baby.name}! "${babySpec.soundPhrase}"`;
  } else {
    if (baby.fedToday) {
      return {
        state,
        message: `Baby ${babySpec.singular} ${baby.name} already had a yummy tummy-full today!`,
        effects: [],
        sfx: ANIMAL_SOUND_MAP[animalType],
      };
    }
    baby.fedToday = true;
    pen.happiness = Math.min(100, pen.happiness + 5);
    xp += 8;
    message = `${babySpec.careVerb} for Baby ${babySpec.singular} ${baby.name}! ${baby.name} hops happily and grows stronger!`;
  }

  existingBabies[babyIndex] = baby;
  pen.babies = existingBabies;

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      xp,
      level: newLevel,
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message,
    effects: [
      {
        id: effectSeq++,
        type: 'animal',
        animalType,
        label: action === 'pet' ? `♥ ${baby.name}` : `Yum ${baby.name}!`,
      },
    ],
    sfx: leveledUp ? 'levelUp' : ANIMAL_SOUND_MAP[animalType],
    leveledUp,
  };
}

export function syncSeasonToRealWorld(state: FarmState, now = Date.now()): FarmState {
  const realSeason = getCurrentRealWorldSeason(new Date(now));
  if (state.season === realSeason) {
    return state;
  }

  const hasGreenhouse = Boolean(state.machinery?.greenhouse);
  const selectedCrop = canCropGrowInSeason(state.selectedCrop, realSeason, hasGreenhouse)
    ? state.selectedCrop
    : getBestCropForSeason(realSeason, hasGreenhouse);

  const weatherIncompatible =
    (realSeason === 'Summer' && state.weather === 'Crisp Frost') ||
    (realSeason === 'Spring' && state.weather === 'Crisp Frost') ||
    (realSeason === 'Winter' && state.weather === 'Warm Breeze');

  return {
    ...state,
    season: realSeason,
    weather: weatherIncompatible ? rollWeather(realSeason) : state.weather,
    tomorrowWeather: rollWeather(realSeason),
    selectedCrop,
    market: generateMarket(realSeason, state.day || 1),
  };
}

export function syncElapsedFarmDay(
  state: FarmState,
  now = Date.now()
): { state: FarmState; advanced: boolean } {
  const safeStart =
    typeof state.dayStartedAt === 'number' && Number.isFinite(state.dayStartedAt)
      ? state.dayStartedAt
      : now;
  if (now - safeStart >= FARM_DAY_DURATION_MS) {
    return { state: advanceDay(state, now), advanced: true };
  }
  return { state: syncSeasonToRealWorld(state, now), advanced: false };
}

/* ============================================================================
 * COZY ANIMAL CARE HUT — Nurse Ill Animals Back to Full Health!
 * ========================================================================== */
export type CareHutTreatment = 'broth' | 'water' | 'medicine' | 'hug';

export function careForIllAnimalInHut(
  state: FarmState,
  animalType: AnimalType,
  animalIndex: number,
  treatment: CareHutTreatment
): ActionOutcome {
  const pen = { ...state.animals[animalType] };
  if (!pen.unlocked || animalIndex < 0 || animalIndex >= pen.count) {
    return { state, effects: [] };
  }

  const spec = ANIMAL_SPECS[animalType];
  const name = getAnimalDisplayName(animalType, animalIndex);
  const healths = getAnimalHealths(pen);
  const illSet = new Set(getIllIndices(pen));
  const barn = { ...state.barn };
  const stats = { ...state.stats };
  let coins = state.coins;
  let xp = state.xp;
  let hpGain = 15;
  let costNote = '';
  let sfx: FarmSfxType = 'heal';

  const soundMap: Record<AnimalType, FarmSfxType> = {
    chickens: 'chicken',
    ducks: 'duck',
    cows: 'cow',
    goats: 'goat',
    sheep: 'sheep',
    horses: 'horse',
    bulls: 'bull',
    pigs: 'pig',
    sheepdog: 'dog',
    owls: 'owl',
  };

  if (treatment === 'broth') {
    hpGain = 22;
    if ((barn[spec.feedCrop] || 0) >= 1) {
      barn[spec.feedCrop] -= 1;
      costNote = `using homegrown ${CROPS[spec.feedCrop].name}`;
    } else if (coins >= 4) {
      coins -= 4;
      stats.totalSpent += 4;
      costNote = '($4 warm grain mash)';
    } else {
      return {
        state,
        message: `Need 1 ${CROPS[spec.feedCrop].name} or $4 for Warm Broth — or try Free Herbal Water or a Gentle Hug!`,
        effects: [],
        sfx: 'click',
      };
    }
  } else if (treatment === 'water') {
    hpGain = 18;
    sfx = 'water';
    costNote = '(Free herbal water)';
  } else if (treatment === 'medicine') {
    hpGain = 32;
    if (coins < 6) {
      return {
        state,
        message: 'Need $6 for Cozy Quilt & Herbal Tonic — or give Free Herbal Water and Gentle Hugs!',
        effects: [],
        sfx: 'click',
      };
    }
    coins -= 6;
    stats.totalSpent += 6;
    costNote = '($6 herbal tonic & warm quilt)';
  } else {
    hpGain = 14;
    sfx = soundMap[animalType];
    costNote = '(Gentle hug & checkup)';
  }

  const prevHp = healths[animalIndex] ?? 35;
  const nextHp = Math.min(100, prevHp + hpGain);
  healths[animalIndex] = nextHp;

  let recovered = false;
  if (illSet.has(animalIndex) && nextHp >= HEALTH_RECOVER_THRESHOLD) {
    illSet.delete(animalIndex);
    recovered = true;
    stats.animalsHealed = (stats.animalsHealed ?? 0) + 1;
    xp += 22;
    pen.happiness = Math.min(100, pen.happiness + 10);
    sfx = 'ribbon';
  } else {
    xp += 6;
  }

  pen.animalHealths = healths;
  pen.illIndices = Array.from(illSet).sort((a, b) => a - b);

  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      barn,
      stats,
      animals: {
        ...state.animals,
        [animalType]: pen,
      },
    },
    message: recovered
      ? `Hooray! ${name} is healthy again (${nextHp}% HP) and hopped happily back to the ${spec.name} pasture! (+22 XP)`
      : `Nursed ${name} ${costNote} — Health rose to ${nextHp}%! (${Math.max(0, HEALTH_RECOVER_THRESHOLD - nextHp)}% more to return home!)`,
    effects: [{ id: effectSeq++, type: 'animal', animalType, label: recovered ? `${name} Healed!` : `+${hpGain} HP` }],
    sfx: leveledUp ? 'levelUp' : sfx,
    leveledUp,
  };
}

/* ============================================================================
 * COUNTY FAIR 1ST PRIZES, BLUE RIBBONS & DAILY TO-DO REWARDS
 * ========================================================================== */
export const FAIR_RIBBONS: FairRibbonSpec[] = [
  {
    id: 'fair_dairy_eggs',
    title: '1st Prize · Best Dairy & Eggs',
    category: 'Barnyard Craft',
    place: 'first',
    description: 'Collect 10 or more fresh animal goods (eggs, milk, wool, or rides).',
    rewardCoins: 40,
    rewardXp: 35,
  },
  {
    id: 'fair_harvest_crop',
    title: '1st Prize · Blue-Ribbon Harvest',
    category: 'Crop Horticulture',
    place: 'first',
    description: 'Harvest 12 or more ripe homegrown crops from your meadow fields.',
    rewardCoins: 40,
    rewardXp: 35,
  },
  {
    id: 'fair_animal_health',
    title: '1st Prize · Champion Animal Caretaker',
    category: 'Animal Health',
    place: 'first',
    description: 'Keep every animal healthy (85%+ avg health & 0 ill) OR nurse an ill animal back to health in the Care Hut.',
    rewardCoins: 45,
    rewardXp: 40,
  },
  {
    id: 'fair_resourceful',
    title: '1st Prize · Resourceful Homesteader',
    category: 'Smart Farming',
    place: 'first',
    description: 'Craft a Pig-Bristle Horse Brush OR turn shoveled Horse Manure into free Rich Compost Soil.',
    rewardCoins: 45,
    rewardXp: 40,
  },
  {
    id: 'fair_market_star',
    title: '1st Prize · Market Economics Star',
    category: 'Farmers Market',
    place: 'first',
    description: 'Make 2 or more High-Demand Smart Sales at the Farmers Market.',
    rewardCoins: 40,
    rewardXp: 35,
  },
  {
    id: 'fair_todo_champ',
    title: '1st Prize · Daily To-Do Champion',
    category: 'Daily Habits',
    place: 'first',
    description: 'Finish all chores on your Daily To-Do List and claim the Daily Star Award!',
    rewardCoins: 50,
    rewardXp: 45,
  },
  {
    id: 'fair_grand_champion',
    title: 'Grand Champion Gold Cup · County Fair',
    category: 'Overall Farm',
    place: 'grand',
    description: 'Win 4 or more 1st Prize Blue Ribbons across the County Fair!',
    rewardCoins: 150,
    rewardXp: 100,
  },
];

export function getFairRibbonStatus(
  state: FarmState,
  ribbonId: string
): { eligible: boolean; claimed: boolean; progressText: string } {
  const claimedSet = new Set(state.claimedFairRibbons ?? []);
  const claimed = claimedSet.has(ribbonId);
  const avgHealth = getFarmAverageAnimalHealth(state);
  const illCount = getAllIllAnimals(state).length;
  const firstPrizeCount =
    (state.claimedFairRibbons ?? []).filter((id) => id !== 'fair_grand_champion').length +
    (state.fairJudgingHistory ?? []).filter((j) => j.place === 'first').length;

  switch (ribbonId) {
    case 'fair_dairy_eggs': {
      const cur = state.stats.animalGoodsCollected || 0;
      return { eligible: cur >= 10, claimed, progressText: `${Math.min(cur, 10)}/10 animal goods` };
    }
    case 'fair_harvest_crop': {
      const cur = state.stats.cropsHarvested || 0;
      return { eligible: cur >= 12, claimed, progressText: `${Math.min(cur, 12)}/12 crops harvested` };
    }
    case 'fair_animal_health': {
      const healed = state.stats.animalsHealed ?? 0;
      const healthyFlock = illCount === 0 && avgHealth >= 85;
      return {
        eligible: healed >= 1 || healthyFlock,
        claimed,
        progressText:
          healed >= 1
            ? `Healed ${healed} in Care Hut!`
            : `Avg Health ${avgHealth}% · ${illCount} in Care Hut`,
      };
    }
    case 'fair_resourceful': {
      const crafted = (state.stats.brushesCrafted ?? 0) + (state.stats.manureSoilMade ?? 0);
      const hasStock = (state.horseBrushes ?? 0) > 0 && (state.compostBags ?? 0) > 0;
      return {
        eligible: crafted >= 1 || hasStock,
        claimed,
        progressText: crafted >= 1 ? `${crafted} resourceful items made!` : 'Craft 1 brush or manure soil',
      };
    }
    case 'fair_market_star': {
      const cur = state.stats.smartSalesCount ?? 0;
      return { eligible: cur >= 2, claimed, progressText: `${Math.min(cur, 2)}/2 smart sales` };
    }
    case 'fair_todo_champ': {
      const cur = state.stats.dailyTodosCompleted ?? 0;
      return { eligible: cur >= 1, claimed, progressText: `${Math.min(cur, 1)}/1 daily star awards` };
    }
    case 'fair_grand_champion': {
      return {
        eligible: firstPrizeCount >= 4,
        claimed,
        progressText: `${Math.min(firstPrizeCount, 4)}/4 Blue Ribbons won`,
      };
    }
    default:
      return { eligible: false, claimed, progressText: '' };
  }
}

export function getClaimableFairRibbonCount(state: FarmState): number {
  return FAIR_RIBBONS.filter((r) => {
    const st = getFairRibbonStatus(state, r.id);
    return st.eligible && !st.claimed;
  }).length;
}

export function claimFairRibbon(state: FarmState, ribbonId: string): ActionOutcome {
  const spec = FAIR_RIBBONS.find((r) => r.id === ribbonId);
  if (!spec) return { state, effects: [] };
  const status = getFairRibbonStatus(state, ribbonId);
  if (status.claimed) {
    return { state, message: `You already displayed "${spec.title}" in your Trophy Case!`, effects: [] };
  }
  if (!status.eligible) {
    return { state, message: `Keep going! ${spec.description}`, effects: [] };
  }

  const nextClaimed = [...(state.claimedFairRibbons ?? []), ribbonId];
  const coins = state.coins + spec.rewardCoins;
  const xp = state.xp + spec.rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      claimedFairRibbons: nextClaimed,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + spec.rewardCoins,
        firstPlacePrizes: (state.stats.firstPlacePrizes ?? 0) + 1,
      },
    },
    message: `Blue Ribbon Won! "${spec.title}" awarded +$${spec.rewardCoins} & +${spec.rewardXp} XP!`,
    effects: [],
    sfx: 'ribbon',
    leveledUp,
  };
}

export function getCountyFairPreview(state: FarmState) {
  const animalHealthAvg = getFarmAverageAnimalHealth(state);
  const unlockedPens = ANIMAL_ORDER.map((t) => state.animals[t]).filter((p) => p.unlocked && p.count > 0);
  const animalHappinessAvg =
    unlockedPens.length > 0
      ? Math.round(unlockedPens.reduce((sum, p) => sum + p.happiness, 0) / unlockedPens.length)
      : 85;
  const soilHealthAvg = Math.round(
    state.plots.reduce((sum, p) => sum + p.soilHealth, 0) / Math.max(1, state.plots.length)
  );
  const illCount = getAllIllAnimals(state).length;
  const rawScore = Math.round(animalHealthAvg * 0.45 + animalHappinessAvg * 0.35 + soilHealthAvg * 0.2 - illCount * 12);
  const score = Math.max(25, Math.min(100, rawScore));
  const alreadyJudgedToday = state.lastFairJudgedDayKey === getDayKey(state);
  const projectedPlace: 'first' | 'second' | 'third' =
    illCount === 0 && score >= 84 ? 'first' : score >= 68 ? 'second' : 'third';

  return {
    animalHealthAvg,
    animalHappinessAvg,
    soilHealthAvg,
    illCount,
    score,
    alreadyJudgedToday,
    projectedPlace,
  };
}

export function enterCountyFairJudging(state: FarmState): ActionOutcome {
  const dayKey = getDayKey(state);
  if (state.lastFairJudgedDayKey === dayKey) {
    return {
      state,
      message: 'The County Fair Judges already scored your farm today! Come back tomorrow morning for the next Fair Ribbon!',
      effects: [],
      sfx: 'click',
    };
  }

  const preview = getCountyFairPreview(state);
  const place = preview.projectedPlace;
  const rewardCoins = place === 'first' ? 55 : place === 'second' ? 30 : 15;
  const rewardXp = place === 'first' ? 40 : place === 'second' ? 25 : 15;
  const ribbonTitle =
    place === 'first'
      ? '1st Prize Blue Ribbon · County Fair Best Farm!'
      : place === 'second'
      ? '2nd Prize Red Ribbon · County Fair Honors'
      : '3rd Prize White Ribbon · County Fair Effort';
  const judgeNote =
    place === 'first'
      ? 'Every animal is glowing with health and your fields are rich and lush! Blue-Ribbon excellence!'
      : preview.illCount > 0
      ? 'Visit the Cozy Care Hut to heal resting animals, then enter tomorrow for the 1st Prize Blue Ribbon!'
      : 'Feed and water every animal and enrich soil with horse-manure compost to win the 1st Prize Blue Ribbon tomorrow!';

  const result: FairJudgingResult = {
    id: `judge-${dayKey}-${Date.now()}`,
    dayKey,
    dayLabel: `${state.season} Day ${state.day}, Yr ${state.year}`,
    place,
    ribbonTitle,
    score: preview.score,
    animalHealthAvg: preview.animalHealthAvg,
    animalHappinessAvg: preview.animalHappinessAvg,
    soilHealthAvg: preview.soilHealthAvg,
    rewardCoins,
    rewardXp,
    judgeNote,
  };

  const coins = state.coins + rewardCoins;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      lastFairJudgedDayKey: dayKey,
      fairJudgingHistory: [result, ...(state.fairJudgingHistory ?? [])].slice(0, 12),
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
        firstPlacePrizes: (state.stats.firstPlacePrizes ?? 0) + (place === 'first' ? 1 : 0),
      },
    },
    message: `${ribbonTitle} Earned +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: 'ribbon',
    leveledUp,
  };
}

export function getEffectivePlayStyleMode(state: FarmState): PlayStyleMode {
  if (state.playStyleMode === 'eva' || state.playStyleMode === 'kk') {
    return state.playStyleMode;
  }
  return isEvaProfileName(state.profile.farmerName) ? 'eva' : 'kk';
}

export function getSeasonalFairKey(state: Pick<FarmState, 'season' | 'year'>): string {
  return `${state.season}-Y${state.year}`;
}

export function getSeasonalFairEntryForCurrentSeason(
  state: FarmState
): SeasonalFairEntry | undefined {
  const seasonKey = getSeasonalFairKey(state);
  return (state.seasonalFairEntries ?? []).find((entry) => entry.seasonKey === seasonKey);
}

export function getSeasonalFairCategoryForProduct(
  productId: ProductId | 'sunbeam_sample'
): SeasonalFairCategory {
  if (productId === 'sunbeam_sample') return 'crop';
  const cat = PRODUCTS[productId]?.category;
  if (cat === 'crafted') return 'wool';
  if (cat === 'animal') return 'livestock';
  return 'crop';
}

export interface SeasonalFairPreview {
  mode: PlayStyleMode;
  category: SeasonalFairCategory;
  ribbon: SeasonalFairRibbonKind;
  ribbonTitle: string;
  score: number;
  qualityScore: number;
  careScore: number;
  craftTierScore: number;
  rewardCoins: number;
  rewardXp: number;
  illCount: number;
  judgeNote: string;
}

export function previewSeasonalFairContest(
  state: FarmState,
  productId: ProductId | 'sunbeam_sample',
  _modeOverride?: PlayStyleMode
): SeasonalFairPreview {
  const category = getSeasonalFairCategoryForProduct(productId);
  const illCount = getAllIllAnimals(state).length;

  if (productId === 'sunbeam_sample') {
    return {
      mode: 'kk',
      category,
      ribbon: 'sunbeam',
      ribbonTitle: 'Golden Sunbeam Participant Ribbon',
      score: 100,
      qualityScore: 40,
      careScore: 35,
      craftTierScore: 25,
      rewardCoins: 45,
      rewardXp: 35,
      illCount,
      judgeNote:
        'Hooray! Every animal in the Meadowfarm pavilion cheered for your joyful entry — Golden Sunbeam Winner!',
    };
  }

  // Unified County Fair judging: Item quality (0-40), care steps (0-35), and crafting tier (0-25)
  const unlockedPens = ANIMAL_ORDER.map((t) => state.animals[t]).filter(
    (p) => p.unlocked && p.count > 0
  );
  const avgSoil = Math.round(
    state.plots.reduce((sum, p) => sum + p.soilHealth, 0) / Math.max(1, state.plots.length)
  );
  const avgAnimalHealth = getFarmAverageAnimalHealth(state);
  const avgAnimalHappiness =
    unlockedPens.length > 0
      ? Math.round(unlockedPens.reduce((sum, p) => sum + p.happiness, 0) / unlockedPens.length)
      : 82;

  // 1. Item Quality (0-40)
  let qualityScore = 26;
  if (category === 'crop') {
    const crop = CROPS[productId as CropId];
    const inSeasonBonus = crop?.seasons.includes(state.season) ? 6 : state.machinery.greenhouse ? 5 : 1;
    const compostBonus = state.plots.some((p) => p.composted) ? 4 : 0;
    qualityScore = Math.min(40, Math.round(avgSoil * 0.32) + inSeasonBonus + compostBonus);
  } else if (category === 'wool') {
    const sheepPen = state.animals.sheep;
    const sheepMood = sheepPen?.unlocked ? sheepPen.happiness : avgAnimalHappiness;
    qualityScore = Math.min(
      40,
      Math.round(avgAnimalHealth * 0.22 + sheepMood * 0.18) + (sheepPen?.caredToday ? 3 : 0)
    );
  } else {
    const sourceType: AnimalType =
      productId === 'eggs'
        ? 'chickens'
        : productId === 'duckEggs'
        ? 'ducks'
        : productId === 'milk'
        ? 'cows'
        : productId === 'goatMilk'
        ? 'goats'
        : productId === 'wool'
        ? 'sheep'
        : 'horses';
    const sourcePen = state.animals[sourceType];
    const penMood = sourcePen?.unlocked ? sourcePen.happiness : avgAnimalHappiness;
    qualityScore = Math.min(
      40,
      Math.round(avgAnimalHealth * 0.2 + penMood * 0.2) + (sourcePen?.fedToday ? 2 : 0)
    );
  }

  // 2. Care Steps (0-35): brushing, trimming, grooming, watering, zero ill animals
  const caredPensCount = unlockedPens.filter((p) => p.caredToday).length;
  const brushedRatio = unlockedPens.length > 0 ? caredPensCount / unlockedPens.length : 0.6;
  const trimmedToday =
    (state.animals.pigs?.bristledIndicesToday?.length ?? 0) > 0 ||
    (state.animals.sheep?.shornIndicesToday?.length ?? 0) > 0 ||
    (state.animals.horses?.groomedIndicesToday?.length ?? 0) > 0;
  const craftCareBonus = (state.stats.brushesCrafted ?? 0) > 0 ? 4 : 0;
  const wateredPlotBonus = state.plots.some((p) => p.wateredToday) ? 4 : 0;
  const careScoreRaw =
    14 +
    Math.round(brushedRatio * 12) +
    (trimmedToday ? 5 : 0) +
    craftCareBonus +
    wateredPlotBonus -
    illCount * 8;
  const careScore = Math.max(8, Math.min(35, careScoreRaw));

  // 3. Crafting Tier (0-25): knitted wool > spun yarn > specialty livestock / winter crops > base goods
  let craftTierScore = 15;
  if (
    productId === 'sweater' ||
    productId === 'blanket' ||
    productId === 'scarf' ||
    productId === 'winterHat' ||
    productId === 'gloves' ||
    productId === 'socks'
  ) {
    craftTierScore = 25;
  } else if (productId === 'yarn') {
    craftTierScore = 21;
  } else if (
    productId === 'milk' ||
    productId === 'goatMilk' ||
    productId === 'wool' ||
    productId === 'horseRides'
  ) {
    craftTierScore = 20;
  } else if (productId === 'pumpkins' || productId === 'strawberries' || productId === 'tomatoes') {
    craftTierScore = 19;
  } else if (category === 'livestock') {
    craftTierScore = 18;
  } else {
    craftTierScore = 16;
  }

  const score = Math.max(40, Math.min(100, qualityScore + careScore + craftTierScore));
  const ribbon: SeasonalFairRibbonKind =
    illCount === 0 && score >= 82 ? 'blue' : score >= 64 ? 'red' : 'white';

  const ribbonTitle =
    ribbon === 'blue'
      ? `Blue Champion Ribbon · ${state.season} 1st Place`
      : ribbon === 'red'
      ? `Red Champion Ribbon · ${state.season} 2nd Place`
      : `White Champion Ribbon · ${state.season} 3rd Place`;

  const rewardCoins = ribbon === 'blue' ? 75 : ribbon === 'red' ? 45 : 25;
  const rewardXp = ribbon === 'blue' ? 50 : ribbon === 'red' ? 35 : 20;

  const judgeNote =
    ribbon === 'blue'
      ? 'Top-tier craftsmanship, gleaming care steps, and prize quality! Hanging your Blue Champion Ribbon on the barn wall!'
      : illCount > 0
      ? 'Heal any resting animals in the Care Hut before next season’s Fair to claim the Blue Champion Ribbon!'
      : ribbon === 'red'
      ? 'Wonderful farm quality! Brush/trim your animals and enter a knitted wool craft or peak seasonal harvest next season for Blue!'
      : 'Great effort! Enrich soil with compost, brush/trim animals before entering, or knit wool goods to climb to Red and Blue!';

  return {
    mode: 'kk',
    category,
    ribbon,
    ribbonTitle,
    score,
    qualityScore,
    careScore,
    craftTierScore,
    rewardCoins,
    rewardXp,
    illCount,
    judgeNote,
  };
}

export function enterSeasonalFairContest(
  state: FarmState,
  productId: ProductId | 'sunbeam_sample',
  _modeOverride?: PlayStyleMode
): ActionOutcome & { entry?: SeasonalFairEntry } {
  const mode: PlayStyleMode = 'kk';
  const seasonKey = getSeasonalFairKey(state);
  const existing = getSeasonalFairEntryForCurrentSeason(state);
  if (existing) {
    return {
      state,
      message: `You already entered ${existing.productName} for the ${state.season} County Fair! Your ${existing.ribbonTitle} is hanging on the barn wall.`,
      effects: [],
      sfx: 'click',
    };
  }

  const ownedQty = productId === 'sunbeam_sample' ? 1 : state.barn[productId] || 0;
  if (productId !== 'sunbeam_sample' && ownedQty < 1) {
    return {
      state,
      message: `Harvest, gather, or knit 1 ${PRODUCTS[productId].name} in your Barn first to enter it!`,
      effects: [],
      sfx: 'click',
    };
  }

  const preview = previewSeasonalFairContest(state, productId, mode);
  const productName =
    productId === 'sunbeam_sample'
      ? `${state.season} Meadow Sunbeam Basket`
      : PRODUCTS[productId].name;

  const nextBarn = { ...state.barn };
  if (productId !== 'sunbeam_sample' && (nextBarn[productId] || 0) > 0) {
    nextBarn[productId] = Math.max(0, (nextBarn[productId] || 0) - 1);
  }

  const entry: SeasonalFairEntry = {
    id: `sfair-${seasonKey}-${Date.now()}`,
    seasonKey,
    season: state.season,
    year: state.year,
    productId,
    productName,
    category: preview.category,
    mode,
    ribbon: preview.ribbon,
    ribbonTitle: preview.ribbonTitle,
    score: preview.score,
    qualityScore: preview.qualityScore,
    careScore: preview.careScore,
    craftTierScore: preview.craftTierScore,
    rewardCoins: preview.rewardCoins,
    rewardXp: preview.rewardXp,
    judgeNote: preview.judgeNote,
    enteredAt: Date.now(),
  };

  const coins = state.coins + preview.rewardCoins;
  const xp = state.xp + preview.rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      playStyleMode: mode,
      coins,
      xp,
      level: newLevel,
      barn: nextBarn,
      seasonalFairEntries: [entry, ...(state.seasonalFairEntries ?? [])].slice(0, 24),
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + preview.rewardCoins,
        firstPlacePrizes:
          (state.stats.firstPlacePrizes ?? 0) +
          (preview.ribbon === 'blue' || preview.ribbon === 'sunbeam' ? 1 : 0),
      },
    },
    entry,
    message: `${preview.ribbonTitle} won with ${productName}! (+$${preview.rewardCoins} & +${preview.rewardXp} XP)`,
    effects: [],
    sfx: 'ribbon',
    leveledUp,
  };
}

export function applyCoFarmerGiftReward(
  state: FarmState,
  giftType: CoFarmerGiftType,
  fromFarmerName: string
): ActionOutcome {
  let coins = state.coins;
  let compostBags = state.compostBags;
  let xpGain = 20;
  const nextBarn = { ...state.barn };
  const nextAnimals = { ...state.animals };
  let message = '';

  if (giftType === 'heirloom_seeds') {
    coins += 35;
    compostBags += 2;
    xpGain = 20;
    message = `Unwrapped Heirloom Seeds from ${fromFarmerName}! +$35 seed coins & +2 rich compost bags!`;
  } else if (giftType === 'animal_treats') {
    ANIMAL_ORDER.forEach((type) => {
      const pen = nextAnimals[type];
      if (!pen || !pen.unlocked) return;
      const healths = Array.isArray(pen.animalHealths)
        ? pen.animalHealths.map((h) => Math.min(100, Math.round(h + 10)))
        : Array.from({ length: pen.count }, () => 100);
      nextAnimals[type] = {
        ...pen,
        happiness: Math.min(100, Math.round(pen.happiness + 15)),
        animalHealths: healths,
      };
    });
    xpGain = 20;
    message = `Unwrapped Animal Treats from ${fromFarmerName}! Every barnyard animal gained +15 Happiness & +10 Health!`;
  } else {
    nextBarn.scarf = (nextBarn.scarf || 0) + 1;
    xpGain = 25;
    message = `Unwrapped a Cozy Knitted Scarf from ${fromFarmerName}! Added +1 Cozy Winter Scarf to your Barn (+25 XP)!`;
  }

  const xp = state.xp + xpGain;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      compostBags,
      xp,
      level: newLevel,
      barn: nextBarn,
      animals: nextAnimals,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + (giftType === 'heirloom_seeds' ? 35 : 0),
      },
    },
    message,
    effects: [],
    sfx: 'ribbon',
    leveledUp,
  };
}

export function claimDailyTodoReward(
  state: FarmState,
  todoId: string,
  rewardCoins = 10,
  rewardXp = 10
): ActionOutcome {
  const dayKey = getDayKey(state);
  const currentClaimed =
    state.claimedDailyTodoDayKey === dayKey ? state.claimedDailyTodoIds ?? [] : [];
  if (currentClaimed.includes(todoId)) {
    return { state, effects: [] };
  }

  const coins = state.coins + rewardCoins;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      claimedDailyTodoDayKey: dayKey,
      claimedDailyTodoIds: [...currentClaimed, todoId],
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
      },
    },
    message: `Daily To-Do Reward Claimed! +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: 'coin',
    leveledUp,
  };
}

export function claimDailyStarAward(state: FarmState): ActionOutcome {
  const dayKey = getDayKey(state);
  if (state.dailyStarClaimedDayKey === dayKey) {
    return { state, message: 'You already claimed today’s Daily Star Award!', effects: [] };
  }

  const rewardCoins = 45;
  const rewardXp = 40;
  const coins = state.coins + rewardCoins;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins,
      xp,
      level: newLevel,
      dailyStarClaimedDayKey: dayKey,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
        dailyTodosCompleted: (state.stats.dailyTodosCompleted ?? 0) + 1,
      },
    },
    message: `Daily Star Farmer Award Won! +$${rewardCoins} & +${rewardXp} XP — check the County Fair for your Blue Ribbon!`,
    effects: [],
    sfx: 'ribbon',
    leveledUp,
  };
}

export function performNightBarnTuckIn(state: FarmState): ActionOutcome {
  const dayKey = getDayKey(state);
  if (state.nightTuckInDayKey === dayKey) {
    return {
      state,
      message: 'All barn lanterns are already glowing and your animals are tucked in for the night!',
      effects: [],
    };
  }

  const nextAnimals: Record<AnimalType, AnimalPenState> = { ...state.animals };
  let tuckedCount = 0;
  for (const type of ANIMAL_ORDER) {
    const pen = state.animals[type];
    if (!pen || !pen.unlocked || pen.count <= 0) continue;
    tuckedCount += pen.count;
    const updatedHealth = (pen.animalHealths ?? []).map((hp) => Math.min(100, hp + 2));
    nextAnimals[type] = {
      ...pen,
      happiness: Math.min(100, pen.happiness + 4),
      animalHealths: updatedHealth.length > 0 ? updatedHealth : pen.animalHealths,
    };
  }

  const rewardCoins = 15;
  const rewardXp = 15;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins + rewardCoins,
      xp,
      level: newLevel,
      animals: nextAnimals,
      nightTuckInDayKey: dayKey,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
      },
    },
    message:
      tuckedCount > 0
        ? `Barn lanterns lit! Tucked in ${tuckedCount} ${tuckedCount === 1 ? 'animal' : 'animals'} (+4 Mood, +2 HP) · +$${rewardCoins} & +${rewardXp} XP!`
        : `Barn lanterns lit for a cozy meadow night! +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: leveledUp ? 'levelUp' : 'heal',
    leveledUp,
  };
}

export function performNightFieldCheck(state: FarmState): ActionOutcome {
  const dayKey = getDayKey(state);
  if (state.nightFieldCheckDayKey === dayKey) {
    return {
      state,
      message: 'Your fence latches, scarecrows, and fields are already checked for tonight!',
      effects: [],
    };
  }

  let checkedPlots = 0;
  const nextPlots = state.plots.map((plot) => {
    if (plot.stage === 'planted' && !plot.withered) {
      checkedPlots += 1;
      return {
        ...plot,
        soilHealth: Math.min(100, plot.soilHealth + 2),
      };
    }
    return plot;
  });

  const rewardCoins = 12;
  const rewardXp = 12;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins + rewardCoins,
      xp,
      level: newLevel,
      plots: nextPlots,
      nightFieldCheckDayKey: dayKey,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
      },
    },
    message:
      checkedPlots > 0
        ? `Twilight Field Check complete! Fences latched & ${checkedPlots} growing ${checkedPlots === 1 ? 'plot' : 'plots'} nourished (+2 Soil) · +$${rewardCoins} & +${rewardXp} XP!`
        : `Twilight Field & Fence Check complete! +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: leveledUp ? 'levelUp' : 'water',
    leveledUp,
  };
}

export function performNightForecastCheck(state: FarmState): ActionOutcome {
  const dayKey = getDayKey(state);
  const tomorrow = state.tomorrowWeather;
  const tip =
    tomorrow === 'Rainy'
      ? 'Rain will water every planted field automatically at sunrise!'
      : tomorrow === 'Warm Breeze'
      ? 'Gentle winds will spin the windmill fast and cheer up every barn!'
      : 'Bright sunshine ahead — great weather for planting and Horse Rodeo!';

  if (state.nightForecastCheckedDayKey === dayKey) {
    return {
      state,
      message: `Tomorrow’s Forecast: ${tomorrow}. ${tip}`,
      effects: [],
    };
  }

  const rewardCoins = 12;
  const rewardXp = 15;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins + rewardCoins,
      xp,
      level: newLevel,
      nightForecastCheckedDayKey: dayKey,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
      },
    },
    message: `Tomorrow’s Forecast: ${tomorrow}! ${tip} +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: leveledUp ? 'levelUp' : 'coin',
    leveledUp,
  };
}

export function claimPhaseBonus(state: FarmState, phase: FarmDayPhase): ActionOutcome {
  const dayKey = getDayKey(state);
  const claimed =
    state.claimedPhaseBonusDayKey === dayKey ? state.claimedPhaseBonuses ?? [] : [];
  if (claimed.includes(phase)) {
    return { state, effects: [] };
  }

  const label = phase === 'morning' ? 'Morning' : phase === 'afternoon' ? 'Afternoon' : 'Night';
  const rewardCoins = 15;
  const rewardXp = 15;
  const xp = state.xp + rewardXp;
  const newLevel = getLevelFromXp(xp);
  const leveledUp = newLevel > state.level;

  return {
    state: {
      ...state,
      coins: state.coins + rewardCoins,
      xp,
      level: newLevel,
      claimedPhaseBonusDayKey: dayKey,
      claimedPhaseBonuses: [...claimed, phase],
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + rewardCoins,
      },
    },
    message: `${label} Chores Complete! Shift Bonus Claimed: +$${rewardCoins} & +${rewardXp} XP!`,
    effects: [],
    sfx: leveledUp ? 'levelUp' : 'ribbon',
    leveledUp,
  };
}

export function computeFarmScore(state: FarmState): number {
  const machinesUnlocked = Object.values(state.machinery).filter(Boolean).length;
  const animalsOwned = Object.values(state.animals).reduce((sum, p) => sum + (p.unlocked ? p.count : 0), 0);
  const avgSoil =
    state.plots.reduce((sum, p) => sum + p.soilHealth, 0) / Math.max(1, state.plots.length);

  return Math.round(
    state.stats.totalEarned * 0.5 +
      state.stats.cropsHarvested * 8 +
      state.stats.animalGoodsCollected * 10 +
      state.stats.happyAnimalDays * 12 +
      state.stats.cropsRotatedCount * 15 +
      machinesUnlocked * 160 +
      animalsOwned * 30 +
      avgSoil * 1.2 +
      state.xp * 0.6
  );
}

export function buildPlayerLeaderboardEntry(state: FarmState): LeaderboardEntry {
  return {
    id: state.profile.id,
    farmerName: state.profile.farmerName,
    farmName: state.profile.farmName,
    avatarId: state.profile.avatarId,
    score: computeFarmScore(state),
    cropsHarvested: state.stats.cropsHarvested,
    machinesUnlocked: Object.values(state.machinery).filter(Boolean).length,
    animalsOwned: Object.values(state.animals).reduce((sum, p) => sum + (p.unlocked ? p.count : 0), 0),
    dayLabel: `${state.season} · Yr ${state.year}`,
    isPlayer: true,
  };
}

// Offline Friend Farm Card Code encoder/decoder so friends can share scores without internet!
export function encodeFriendCode(entry: LeaderboardEntry): string {
  const payload = [
    entry.farmerName.replace(/[~|]/g, '').slice(0, 16),
    entry.farmName.replace(/[~|]/g, '').slice(0, 22),
    entry.avatarId,
    entry.score,
    entry.cropsHarvested,
    entry.machinesUnlocked,
    entry.animalsOwned,
    entry.dayLabel.replace(/[~|]/g, ''),
  ].join('|');
  const encoded = btoa(unescape(encodeURIComponent(payload)));
  return `FARM-${encoded}`;
}

export function decodeFriendCode(raw: string): LeaderboardEntry | null {
  try {
    const trimmed = raw.trim();
    if (!trimmed.startsWith('FARM-')) return null;
    const b64 = trimmed.slice(5);
    const decoded = decodeURIComponent(escape(atob(b64)));
    const parts = decoded.split('|');
    if (parts.length < 8) return null;
    const [farmerName, farmName, avatarRaw, scoreStr, cropsStr, machStr, animStr, dayLabel] = parts;
    const score = Number(scoreStr);
    if (!farmerName || !Number.isFinite(score) || score < 0) return null;
    const avatarId = FARMER_AVATAR_IDS.includes(avatarRaw as FarmerProfile['avatarId'])
      ? (avatarRaw as FarmerProfile['avatarId'])
      : 'sunflower';
    return {
      id: `friend-${farmerName.toLowerCase()}-${score}`,
      farmerName,
      farmName: farmName || `${farmerName}'s Farm`,
      avatarId,
      score: Math.round(score),
      cropsHarvested: Math.max(0, Number(cropsStr) || 0),
      machinesUnlocked: Math.max(0, Number(machStr) || 0),
      animalsOwned: Math.max(0, Number(animStr) || 0),
      dayLabel: dayLabel || 'Spring · Yr 1',
      isPlayer: false,
      isNeighbor: false,
    };
  } catch {
    return null;
  }
}

const FULL_EVA_PREVIEW_VERSION = 1;
const FULL_EVA_PROFILE_ID = 'eva-meadowfarm-full';

function createEvaFieldPlots(fieldIndex: number): PlotState[] {
  const row0Sets: CropId[][] = [
    ['peas', 'strawberries', 'carrots', 'lettuce'],
    ['wheat', 'hay', 'wheat', 'corn'],
    ['strawberries', 'kale', 'pumpkins', 'carrots'],
  ];
  const row1Sets: CropId[][] = [
    ['peas', 'strawberries', 'hay', 'carrots'],
    ['tomatoes', 'corn', 'wheat', 'hay'],
    ['lettuce', 'peas', 'tomatoes', 'strawberries'],
  ];
  const row0Crops = row0Sets[fieldIndex % row0Sets.length];
  const row1Crops = row1Sets[fieldIndex % row1Sets.length];
  const fieldPlots: PlotState[] = [];

  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      const id = fieldIndex * PLOTS_PER_FIELD + r * FIELD_COLS + c;
      const row = fieldIndex * FIELD_ROWS + r;
      if (r === 0) {
        const cropId = row0Crops[c];
        fieldPlots.push({
          id,
          row,
          col: c,
          stage: 'planted',
          cropId,
          growthDays: CROPS[cropId].growthDays, // Ripe & ready to harvest!
          wateredToday: true,
          composted: true,
          soilHealth: 95,
          lastFamily: null,
          withered: false,
        });
      } else if (r === 1) {
        const cropId = row1Crops[c];
        fieldPlots.push({
          id,
          row,
          col: c,
          stage: 'planted',
          cropId,
          growthDays: 1,
          wateredToday: c < 2, // 2 watered, 2 ready to test Water tool
          composted: false,
          soilHealth: 86,
          lastFamily: 'legume',
          withered: false,
        });
      } else if (r === 2) {
        fieldPlots.push({
          id,
          row,
          col: c,
          stage: 'tilled', // Ready to test Planting!
          cropId: null,
          growthDays: 0,
          wateredToday: false,
          composted: false,
          soilHealth: 90,
          lastFamily: null,
          withered: false,
        });
      } else {
        fieldPlots.push({
          id,
          row,
          col: c,
          stage: 'fallow', // Ready to test Tilling!
          cropId: null,
          growthDays: 0,
          wateredToday: false,
          composted: false,
          soilHealth: 88,
          lastFamily: null,
          withered: false,
        });
      }
    }
  }
  return fieldPlots;
}

export function createFullEvaFarmState(
  existingId?: string,
  existingProfile?: Partial<FarmerProfile>
): FarmState & { starterFundVersion?: number; fullEvaPreviewVersion?: number } {
  const plots: PlotState[] = [];
  for (let f = 0; f < FIELD_COUNT; f++) {
    plots.push(...createEvaFieldPlots(f));
  }

  const currentSeason = getCurrentRealWorldSeason();
  const market = generateMarket(currentSeason, 4);
  // Make Farm Fresh Eggs High Demand right away so selling eggs from the Hen House shines!
  const eggPricing = computeSupplyDemandPrice(PRODUCTS.eggs.baseSellPrice, 1, 5);
  market.eggs = {
    ...market.eggs,
    supplyLevel: 1,
    demandLevel: 5,
    price: eggPricing.price,
    trend: eggPricing.trend,
    reason: 'Neighborhood bakers are making morning pancakes — tiny egg supply & huge shopper demand!',
    soldToday: 0,
  };
  const milkPricing = computeSupplyDemandPrice(PRODUCTS.milk.baseSellPrice, 2, 4);
  market.milk = {
    ...market.milk,
    supplyLevel: 2,
    demandLevel: 4,
    price: milkPricing.price,
    trend: milkPricing.trend,
    reason: 'Families want fresh creamy farm milk today — strong demand boosts the price!',
    soldToday: 0,
  };

  return {
    profile: {
      id: existingId || FULL_EVA_PROFILE_ID,
      farmerName: existingProfile?.farmerName?.trim() || 'Eva',
      farmName: existingProfile?.farmName?.trim() || "Ev's Meadowfarm",
      avatarId: existingProfile?.avatarId || 'sunflower',
      isGuest: false,
    },
    day: 4,
    dayStartedAt: Date.now(),
    season: currentSeason,
    year: 1,
    weather: currentSeason === 'Winter' ? 'Partly Cloudy' : 'Sunny',
    tomorrowWeather: rollWeather(currentSeason),
    coins: 2500,
    xp: 1450,
    level: 6,
    compostBags: 0,
    pigBristles: 1,
    horseBrushes: 1,
    horseManure: 0,
    scarecrows: 3,
    selectedTool: 'harvest',
    selectedCrop: getBestCropForSeason(currentSeason, true),
    plots,
    animals: {
      chickens: {
        type: 'chickens',
        unlocked: true,
        count: 6,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 92,
        readyProduce: 6,
        daysUntilProduce: 1,
        milkedIndicesToday: [],
        eggsPerHenToday: [1, 1, 1, 1, 1, 1],
        fedIndicesToday: [],
        wateredIndicesToday: [],
        caredIndicesToday: [],
      },
      cows: {
        type: 'cows',
        unlocked: true,
        count: 4,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 90,
        readyProduce: 0,
        daysUntilProduce: 1,
        milkedIndicesToday: [],
      },
      goats: {
        type: 'goats',
        unlocked: true,
        count: 4,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 89,
        readyProduce: 0,
        daysUntilProduce: 1,
        milkedIndicesToday: [],
        shornIndicesToday: [],
        groomedIndicesToday: [],
      },
      sheep: {
        type: 'sheep',
        unlocked: true,
        count: 4,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 91,
        readyProduce: 0,
        daysUntilProduce: 1,
        milkedIndicesToday: [],
        shornIndicesToday: [],
        groomedIndicesToday: [],
      },
      horses: {
        type: 'horses',
        unlocked: true,
        count: 4,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 95,
        readyProduce: 0,
        daysUntilProduce: 1,
        milkedIndicesToday: [],
        shornIndicesToday: [],
        groomedIndicesToday: [],
        manurePilesToday: 3,
      },
      pigs: {
        type: 'pigs',
        unlocked: true,
        count: 3,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 90,
        readyProduce: 0,
        daysUntilProduce: 1,
        bristledIndicesToday: [],
      },
      sheepdog: {
        type: 'sheepdog',
        unlocked: true,
        count: 1,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 94,
        readyProduce: 0,
        daysUntilProduce: 1,
        playedIndicesToday: [],
      },
      ducks: {
        type: 'ducks',
        unlocked: true,
        count: 3,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 90,
        readyProduce: 0,
        daysUntilProduce: 1,
        collectedDuckIndicesToday: [],
      },
      owls: {
        type: 'owls',
        unlocked: true,
        count: 2,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 93,
        readyProduce: 0,
        daysUntilProduce: 1,
        patrolledIndicesToday: [],
      },
      bulls: {
        type: 'bulls',
        unlocked: true,
        count: 2,
        fedToday: false,
        wateredToday: false,
        caredToday: false,
        happiness: 90,
        readyProduce: 0,
        daysUntilProduce: 1,
      },
    },
    barn: {
      peas: 6,
      lettuce: 5,
      strawberries: 5,
      corn: 5,
      tomatoes: 4,
      hay: 18,
      pumpkins: 4,
      carrots: 6,
      wheat: 18,
      kale: 4,
      eggs: 4,
      duckEggs: 3,
      milk: 3,
      goatMilk: 3,
      wool: 4,
      horseRides: 2,
      yarn: 2,
      blanket: 0,
      sweater: 0,
      socks: 0,
      winterHat: 0,
      scarf: 0,
      gloves: 0,
    },
    machinery: {
      composter: true,
      sprinklers: true,
      tractor: true,
      harvester: true,
      greenhouse: true,
    },
    market,
    stats: {
      totalEarned: 1840,
      totalSpent: 920,
      cropsHarvested: 64,
      animalGoodsCollected: 38,
      happyAnimalDays: 18,
      cropsRotatedCount: 12,
      daysPlayed: 10,
    },
    tutorialActive: false,
    tutorialStep: 8,
    lastReport: null,
    starterFundVersion: 2,
    fullEvaPreviewVersion: FULL_EVA_PREVIEW_VERSION,
  };
}

interface StoredProfileRecord {
  state: FarmState & { starterFundVersion?: number; fullEvaPreviewVersion?: number };
  lastPlayedAt: number;
}

function normalizeLoadedFarm(
  state: FarmState & { starterFundVersion?: number; fullEvaPreviewVersion?: number }
): FarmState & { starterFundVersion?: number; fullEvaPreviewVersion?: number } {
  // Hydrate any older saved market listings with Supply & Demand levels + newly added animal products
  const freshFallbackMarket = generateMarket(state.season || 'Spring', state.day || 1);
  const hydratedMarket = { ...state.market };
  (Object.keys(PRODUCTS) as ProductId[]).forEach((id) => {
    if (hydratedMarket[id]) {
      hydratedMarket[id] = hydrateMarketListing(hydratedMarket[id]);
    } else {
      hydratedMarket[id] = freshFallbackMarket[id];
    }
  });

  // Ensure barn contains newly added products (goatMilk, horseRides) without losing saved counts
  const hydratedBarn: Record<ProductId, number> = {
    ...createInitialBarn(),
    ...state.barn,
  };

  // Ensure animals include Goats, Horses, Pigs, Sheepdog & new daily activity arrays
  const defaultAnimals = createInitialAnimals();
  const isEva = isEvaProfileName(state.profile?.farmerName);
  const needsResourcefulnessUpgrade = typeof state.horseManure !== 'number';
  const hydratedAnimals = {} as Record<AnimalType, AnimalPenState>;
  ANIMAL_ORDER.forEach((type) => {
    const existing = state.animals?.[type];
    if (existing) {
      const basePen: AnimalPenState = {
        ...existing,
        animalHealths: getAnimalHealths(existing),
        illIndices: getIllIndices(existing),
        milkedIndicesToday: Array.isArray(existing.milkedIndicesToday) ? existing.milkedIndicesToday : [],
        shornIndicesToday: Array.isArray(existing.shornIndicesToday) ? existing.shornIndicesToday : [],
        groomedIndicesToday: Array.isArray(existing.groomedIndicesToday) ? existing.groomedIndicesToday : [],
        bristledIndicesToday: Array.isArray(existing.bristledIndicesToday) ? existing.bristledIndicesToday : [],
        playedIndicesToday: Array.isArray(existing.playedIndicesToday) ? existing.playedIndicesToday : [],
        collectedDuckIndicesToday: Array.isArray(existing.collectedDuckIndicesToday) ? existing.collectedDuckIndicesToday : [],
        patrolledIndicesToday: Array.isArray(existing.patrolledIndicesToday) ? existing.patrolledIndicesToday : [],
        manurePilesToday:
          typeof existing.manurePilesToday === 'number'
            ? existing.manurePilesToday
            : type === 'horses' && existing.unlocked && existing.count > 0
            ? Math.min(4, Math.max(1, existing.count))
            : 0,
        babies: Array.isArray(existing.babies)
          ? existing.babies.filter((b): b is BabyAnimal => Boolean(b && typeof b.id === 'string' && typeof b.name === 'string'))
          : [],
        bredToday: Boolean(existing.bredToday),
      };
      if (existing.unlocked && existing.count > 0) {
        const careSets = getIndividualCareSets(existing);
        basePen.fedIndicesToday = Array.from(careSets.fedSet).sort((a, b) => a - b);
        basePen.wateredIndicesToday = Array.from(careSets.wateredSet).sort((a, b) => a - b);
        basePen.caredIndicesToday = Array.from(careSets.caredSet).sort((a, b) => a - b);
      }
      if (type === 'chickens' && existing.unlocked && existing.count > 0) {

        // Upgrade older saves where per-hen eggs weren't tracked yet so every hen has at least 1 egg ready today
        if (!Array.isArray(existing.eggsPerHenToday)) {
          const perHen = Array.from({ length: existing.count }, () => 1);
          const extra = Math.max(0, (existing.readyProduce || 0) - existing.count);
          for (let e = 0; e < extra; e++) {
            perHen[e % existing.count] = Math.min(3, perHen[e % existing.count] + 1);
          }
          basePen.eggsPerHenToday = perHen;
          basePen.readyProduce = perHen.reduce((sum, n) => sum + n, 0);
        } else {
          const perHen = Array.from({ length: existing.count }, (_, i) =>
            typeof existing.eggsPerHenToday?.[i] === 'number' ? Math.max(0, existing.eggsPerHenToday[i]) : 1
          );
          basePen.eggsPerHenToday = perHen;
          basePen.readyProduce = perHen.reduce((sum, n) => sum + n, 0);
        }
      }
      hydratedAnimals[type] = basePen;
    } else if (isEva && needsResourcefulnessUpgrade && type === 'pigs') {
      hydratedAnimals[type] = {
        ...defaultAnimals.pigs,
        unlocked: true,
        count: 3,
        happiness: 90,
        bristledIndicesToday: [],
      };
    } else if (isEva && needsResourcefulnessUpgrade && type === 'sheepdog') {
      hydratedAnimals[type] = {
        ...defaultAnimals.sheepdog,
        unlocked: true,
        count: 1,
        happiness: 94,
        playedIndicesToday: [],
      };
    } else {
      hydratedAnimals[type] = defaultAnimals[type];
    }
  });

  // Upgrade older 16-plot saves smoothly to the full 3-field (48-plot) cropland layout
  let hydratedPlots: PlotState[] = state.plots.map((p) => ({
    ...p,
    dryDays: typeof p.dryDays === 'number' ? p.dryDays : 0,
  }));
  if (hydratedPlots.length < TOTAL_PLOTS) {
    const existingFields = Math.floor(hydratedPlots.length / PLOTS_PER_FIELD);
    for (let f = existingFields; f < FIELD_COUNT; f++) {
      if (isEva && state.fullEvaPreviewVersion) {
        hydratedPlots = [...hydratedPlots, ...createEvaFieldPlots(f)];
      } else {
        for (let r = 0; r < FIELD_ROWS; r++) {
          for (let c = 0; c < FIELD_COLS; c++) {
            hydratedPlots.push({
              id: f * PLOTS_PER_FIELD + r * FIELD_COLS + c,
              row: f * FIELD_ROWS + r,
              col: c,
              stage: 'fallow',
              cropId: null,
              growthDays: 0,
              wateredToday: false,
              dryDays: 0,
              composted: false,
              soilHealth: 85,
              lastFamily: null,
              withered: false,
            });
          }
        }
      }
    }
  }

  const baseNormalized = {
    ...state,
    plots: hydratedPlots,
    pigBristles:
      typeof state.pigBristles === 'number'
        ? state.pigBristles
        : isEva && needsResourcefulnessUpgrade
        ? 1
        : 0,
    horseBrushes:
      typeof state.horseBrushes === 'number'
        ? state.horseBrushes
        : isEva && needsResourcefulnessUpgrade
        ? 1
        : 0,
    horseManure: typeof state.horseManure === 'number' ? state.horseManure : 0,
    scarecrows:
      typeof state.scarecrows === 'number' && Number.isFinite(state.scarecrows)
        ? Math.max(0, Math.min(MAX_SCARECROWS, Math.floor(state.scarecrows)))
        : 0,
    compostBags:
      isEva && needsResourcefulnessUpgrade ? 0 : Math.max(0, state.compostBags ?? 0),
    dayStartedAt:
      typeof state.dayStartedAt === 'number' && Number.isFinite(state.dayStartedAt)
        ? state.dayStartedAt
        : Date.now(),
    barn: hydratedBarn,
    animals: hydratedAnimals,
    market: hydratedMarket,
    machinery: {
      composter: Boolean(state.machinery?.composter),
      sprinklers: Boolean(state.machinery?.sprinklers),
      tractor: Boolean(state.machinery?.tractor),
      harvester: Boolean(state.machinery?.harvester),
      greenhouse: Boolean(state.machinery?.greenhouse),
    },
    machineryTiers: state.machineryTiers ? { ...state.machineryTiers } : undefined,
    farmAssistant: state.farmAssistant ? getFarmAssistant({ farmAssistant: state.farmAssistant }) : undefined,
    hiredWorkers: state.hiredWorkers ? { ...state.hiredWorkers } : undefined,
    workerCounts: sanitizeWorkerCounts(state.workerCounts, state.hiredWorkers),
    workerProfiles: sanitizeWorkerProfiles(state.workerProfiles),
    workerRosters: sanitizeWorkerRosters(state.workerRosters, state.workerProfiles),
    claimedFairRibbons: Array.isArray(state.claimedFairRibbons) ? state.claimedFairRibbons : [],
    fairJudgingHistory: Array.isArray(state.fairJudgingHistory) ? state.fairJudgingHistory : [],
    claimedDailyTodoIds: Array.isArray(state.claimedDailyTodoIds) ? state.claimedDailyTodoIds : [],
    seasonalFairEntries: Array.isArray(state.seasonalFairEntries) ? state.seasonalFairEntries : [],
    playStyleMode:
      state.playStyleMode === 'eva' || state.playStyleMode === 'kk'
        ? state.playStyleMode
        : isEva
        ? 'eva'
        : 'kk',
  };

  const seasonSynced = syncSeasonToRealWorld(baseNormalized) as FarmState & {
    starterFundVersion?: number;
    fullEvaPreviewVersion?: number;
  };

  if (
    !seasonSynced.starterFundVersion &&
    seasonSynced.year === 1 &&
    seasonSynced.day <= 3 &&
    seasonSynced.stats.totalEarned < 60 &&
    seasonSynced.coins < 250
  ) {
    return {
      ...seasonSynced,
      coins: seasonSynced.coins + 235,
      starterFundVersion: 2,
    };
  }
  return seasonSynced;
}

function isEvaProfileName(name?: string): boolean {
  const clean = (name || '').trim().toLowerCase();
  return clean === 'eva' || clean === 'ev';
}

export function normalizeLoadedFarmForSync(state: FarmState): FarmState {
  return normalizeLoadedFarm(state);
}

function readProfileStore(): Record<string, StoredProfileRecord> {
  const store: Record<string, StoredProfileRecord> = {};
  let mutated = false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILES);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, StoredProfileRecord>;
      if (parsed && typeof parsed === 'object') {
        Object.entries(parsed).forEach(([id, rec]) => {
          const isLegacyGuest =
            id === LEGACY_GUEST_PROFILE_ID ||
            Boolean(rec?.state?.profile?.isGuest) ||
            rec?.state?.profile?.id === LEGACY_GUEST_PROFILE_ID;
          if (
            !isLegacyGuest &&
            rec?.state &&
            Array.isArray(rec.state.plots) &&
            rec.state.plots.length >= PLOTS_PER_FIELD
          ) {
            store[id] = {
              state: normalizeLoadedFarm(rec.state),
              lastPlayedAt: typeof rec.lastPlayedAt === 'number' ? rec.lastPlayedAt : Date.now(),
            };
          }
        });
      }
    }

    // One-time migration from legacy single-slot save so existing named players never lose their farm
    if (Object.keys(store).length === 0) {
      const legacyRaw = localStorage.getItem(STORAGE_KEY_SAVE);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw) as FarmState & { starterFundVersion?: number };
        const isLegacyGuest =
          Boolean(legacy?.profile?.isGuest) || legacy?.profile?.id === LEGACY_GUEST_PROFILE_ID;
        if (!isLegacyGuest && legacy && Array.isArray(legacy.plots) && legacy.plots.length >= PLOTS_PER_FIELD) {
          const normalized = normalizeLoadedFarm(legacy);
          const id = normalized.profile?.id || 'player-migrated';
          store[id] = {
            state: {
              ...normalized,
              profile: {
                ...normalized.profile,
                id,
                isGuest: false,
              },
            },
            lastPlayedAt: Date.now(),
          };
          mutated = true;
        }
      }
    }

    if (mutated) {
      localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(store));
      if (!localStorage.getItem(STORAGE_KEY_ACTIVE_PROFILE)) {
        const firstId = Object.keys(store)[0];
        if (firstId) {
          localStorage.setItem(STORAGE_KEY_ACTIVE_PROFILE, firstId);
        }
      }
    }
  } catch {
    // Ignore storage read errors gracefully
  }
  return store;
}

const IDB_NAME = 'evs_meadowfarm_backup_v1';
const IDB_STORE = 'profiles';

function mirrorStoreToIndexedDB(store: Record<string, StoredProfileRecord>): void {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  try {
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(store, STORAGE_KEY_PROFILES);
      } catch {
        // Ignore IDB write errors
      }
    };
  } catch {
    // Ignore IDB open errors
  }
}

export function restoreProfilesFromIndexedDB(): Promise<Record<string, StoredProfileRecord> | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onerror = () => resolve(null);
      req.onsuccess = () => {
        try {
          const db = req.result;
          const tx = db.transaction(IDB_STORE, 'readonly');
          const getReq = tx.objectStore(IDB_STORE).get(STORAGE_KEY_PROFILES);
          getReq.onerror = () => resolve(null);
          getReq.onsuccess = () => {
            const raw = getReq.result as Record<string, StoredProfileRecord> | undefined;
            if (!raw || typeof raw !== 'object') {
              resolve(null);
              return;
            }
            const restored: Record<string, StoredProfileRecord> = {};
            Object.entries(raw).forEach(([id, rec]) => {
              if (rec?.state && Array.isArray(rec.state.plots) && rec.state.plots.length >= PLOTS_PER_FIELD) {
                restored[id] = {
                  state: normalizeLoadedFarm(rec.state),
                  lastPlayedAt: typeof rec.lastPlayedAt === 'number' ? rec.lastPlayedAt : Date.now(),
                };
              }
            });
            resolve(Object.keys(restored).length > 0 ? restored : null);
          };
        } catch {
          resolve(null);
        }
      };
    } catch {
      resolve(null);
    }
  });
}

function writeProfileStore(store: Record<string, StoredProfileRecord>): void {
  try {
    localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(store));
  } catch {
    // Ignore quota errors in private browsing
  }
  mirrorStoreToIndexedDB(store);
}

export function getAllLocalProfileRecords(): Record<string, { state: FarmState; lastPlayedAt: number }> {
  const store = readProfileStore();
  const result: Record<string, { state: FarmState; lastPlayedAt: number }> = {};
  Object.entries(store).forEach(([id, rec]) => {
    result[id] = {
      state: rec.state,
      lastPlayedAt: rec.lastPlayedAt,
    };
  });
  return result;
}

export function mergeExternalProfileRecords(
  incomingRecords: Record<string, { state: FarmState; lastPlayedAt: number }>
): void {
  const store = readProfileStore();
  Object.entries(incomingRecords).forEach(([id, rec]) => {
    if (!id || id === LEGACY_GUEST_PROFILE_ID || !rec?.state) return;
    const normalized = normalizeLoadedFarm(rec.state);
    const existing = store[id];
    if (!existing || rec.lastPlayedAt >= existing.lastPlayedAt) {
      store[id] = {
        state: {
          ...normalized,
          profile: {
            ...normalized.profile,
            id,
            isGuest: false,
          },
          starterFundVersion: 2,
        },
        lastPlayedAt: rec.lastPlayedAt,
      };
    }
  });
  writeProfileStore(store);
}

export function saveProfileState(state: FarmState): void {
  const store = readProfileStore();
  const id = state.profile.id;
  if (!id || id === LEGACY_GUEST_PROFILE_ID) return;
  const existingVersion = store[id]?.state?.fullEvaPreviewVersion;
  const stateWithMeta = state as FarmState & { fullEvaPreviewVersion?: number };
  store[id] = {
    state: {
      ...state,
      profile: {
        ...state.profile,
        isGuest: false,
      },
      starterFundVersion: 2,
      fullEvaPreviewVersion:
        stateWithMeta.fullEvaPreviewVersion ??
        existingVersion ??
        (isEvaProfileName(state.profile.farmerName) ? FULL_EVA_PREVIEW_VERSION : undefined),
    },
    lastPlayedAt: Date.now(),
  };
  writeProfileStore(store);
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE_PROFILE, id);
  } catch {
    // Ignore storage errors
  }
}

export function loadProfileState(profileId: string): FarmState | null {
  const store = readProfileStore();
  return store[profileId]?.state ?? null;
}

export function deleteProfileState(profileId: string): void {
  const store = readProfileStore();
  if (store[profileId]) {
    delete store[profileId];
    writeProfileStore(store);
  }
  try {
    if (localStorage.getItem(STORAGE_KEY_ACTIVE_PROFILE) === profileId) {
      localStorage.removeItem(STORAGE_KEY_ACTIVE_PROFILE);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getActiveProfileId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE_PROFILE);
  } catch {
    return null;
  }
}

export function loadProfileSummaries(): SavedProfileSummary[] {
  const store = readProfileStore();
  return Object.values(store)
    .map((rec) => ({
      id: rec.state.profile.id,
      farmerName: rec.state.profile.farmerName,
      farmName: rec.state.profile.farmName,
      avatarId: rec.state.profile.avatarId,
      customFarmer: rec.state.profile.customFarmer,
      season: rec.state.season,
      day: rec.state.day,
      year: rec.state.year,
      level: rec.state.level,
      coins: rec.state.coins,
      lastPlayedAt: rec.lastPlayedAt,
    }))
    .sort((a, b) => b.lastPlayedAt - a.lastPlayedAt);
}

export function saveFarmState(state: FarmState): void {
  saveProfileState(state);
}

export function loadFarmState(): FarmState | null {
  const activeId = getActiveProfileId();
  if (activeId) {
    const active = loadProfileState(activeId);
    if (active) return active;
  }
  const summaries = loadProfileSummaries();
  if (summaries.length === 0) return null;
  return loadProfileState(summaries[0].id);
}

export function loadFriendsLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FRIENDS);
    if (!raw) return DEFAULT_NEIGHBORS;
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed)) return DEFAULT_NEIGHBORS;
    return parsed;
  } catch {
    return DEFAULT_NEIGHBORS;
  }
}

export function saveFriendsLeaderboard(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_FRIENDS, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

/* ============================================================================
 * HORSE RODEO ARENA & WESTERN CHAMPIONSHIP BELT BUCKLES
 * ========================================================================== */
export const RODEO_DAILY_PURSE_LIMIT = 3;

export const RODEO_EVENT_NAMES: Record<RodeoEventId, string> = {
  barrel_racing: 'Barrel Racing',
  show_jumping: 'Show Jumping',
  pole_bending: 'Pole Bending',
};

export const RODEO_BUCKLES: RodeoBuckleSpec[] = [
  {
    id: 'buckle_trail_rider',
    title: 'Bronze Trail Buckle',
    eventLabel: 'First Rodeo Finish',
    tier: 'bronze',
    description: 'Complete your very first Horse Rodeo event in the sunlit Meadowfarm Arena.',
    rewardCoins: 25,
    rewardXp: 20,
  },
  {
    id: 'buckle_cloverleaf_ace',
    title: 'Silver Cloverleaf Buckle',
    eventLabel: 'Barrel Racing Champion',
    tier: 'silver',
    description: 'Score 80+ points (Gold Run) whipping cleanly around all three rodeo barrels.',
    rewardCoins: 40,
    rewardXp: 30,
  },
  {
    id: 'buckle_meadow_jumper',
    title: 'Emerald Hurdle Buckle',
    eventLabel: 'Show Jumping Champion',
    tier: 'emerald',
    description: 'Score 80+ points (Gold Run) soaring cleanly over the ranch hurdles.',
    rewardCoins: 40,
    rewardXp: 30,
  },
  {
    id: 'buckle_ribbon_slalom',
    title: 'Turquoise Slalom Buckle',
    eventLabel: 'Pole Bending Champion',
    tier: 'turquoise',
    description: 'Score 80+ points (Gold Run) weaving through the red-and-white rodeo poles.',
    rewardCoins: 40,
    rewardXp: 30,
  },
  {
    id: 'buckle_all_around',
    title: 'All-Around Ranch Buckle',
    eventLabel: 'Triple Crown Rider',
    tier: 'gold',
    description: 'Win a Gold Run (80+ points) in Barrel Racing, Show Jumping, and Pole Bending!',
    rewardCoins: 65,
    rewardXp: 45,
  },
  {
    id: 'buckle_grand_champion',
    title: 'Grand Champion Gold Buckle',
    eventLabel: 'Rodeo Legend',
    tier: 'grand',
    description: 'Earn 5 Gold Runs across the Horse Rodeo Arena to win the top gilded buckle!',
    rewardCoins: 95,
    rewardXp: 65,
  },
];

export function getRodeoDailyPursesLeft(state: FarmState): number {
  const dayKey = getDayKey(state);
  const used = state.rodeoRunsDayKey === dayKey ? state.rodeoRunsTodayCount ?? 0 : 0;
  return Math.max(0, RODEO_DAILY_PURSE_LIMIT - used);
}

export interface RodeoRunOutcome {
  state: FarmState;
  medal: 'gold' | 'silver' | 'bronze';
  purseCoins: number;
  buckleCoins: number;
  totalCoins: number;
  totalXp: number;
  newlyEarnedBuckles: RodeoBuckleSpec[];
  dailyPursesLeft: number;
  isNewBest: boolean;
  message: string;
  leveledUp: boolean;
}

export function recordRodeoRun(
  state: FarmState,
  eventId: RodeoEventId,
  horseIndex: number,
  rawScore: number
): RodeoRunOutcome {
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const medal: 'gold' | 'silver' | 'bronze' =
    score >= 80 ? 'gold' : score >= 55 ? 'silver' : 'bronze';
  const dayKey = getDayKey(state);
  const runsUsedToday = state.rodeoRunsDayKey === dayKey ? state.rodeoRunsTodayCount ?? 0 : 0;
  const hasPurse = runsUsedToday < RODEO_DAILY_PURSE_LIMIT;

  const horsesPen = state.animals.horses;
  const ridingOwnHorse = horsesPen.unlocked && horsesPen.count > 0 && horseIndex >= 0 && horseIndex < horsesPen.count;
  const horseName = ridingOwnHorse
    ? HORSE_NAMES[horseIndex % HORSE_NAMES.length] || `Horse #${horseIndex + 1}`
    : 'Clover (Ranch Pony)';

  const purseCoins = hasPurse
    ? medal === 'gold'
      ? 30
      : medal === 'silver'
      ? 20
      : 12
    : 0;
  const purseXp = hasPurse ? (medal === 'gold' ? 24 : medal === 'silver' ? 16 : 10) : 4;

  const prevBestScores = { ...(state.rodeoBestScores ?? {}) };
  const prevBest = prevBestScores[eventId] ?? 0;
  const isNewBest = score > prevBest;
  if (isNewBest) {
    prevBestScores[eventId] = score;
  }

  const nextGoldWins = (state.rodeoGoldWins ?? 0) + (medal === 'gold' ? 1 : 0);
  const ownedBuckles = new Set(state.rodeoBuckles ?? []);
  const newlyEarnedBuckles: RodeoBuckleSpec[] = [];

  const maybeAward = (id: string, condition: boolean) => {
    if (condition && !ownedBuckles.has(id)) {
      const spec = RODEO_BUCKLES.find((b) => b.id === id);
      if (spec) {
        ownedBuckles.add(id);
        newlyEarnedBuckles.push(spec);
      }
    }
  };

  maybeAward('buckle_trail_rider', true);
  maybeAward('buckle_cloverleaf_ace', eventId === 'barrel_racing' && score >= 80);
  maybeAward('buckle_meadow_jumper', eventId === 'show_jumping' && score >= 80);
  maybeAward('buckle_ribbon_slalom', eventId === 'pole_bending' && score >= 80);
  maybeAward(
    'buckle_all_around',
    (prevBestScores.barrel_racing ?? 0) >= 80 &&
      (prevBestScores.show_jumping ?? 0) >= 80 &&
      (prevBestScores.pole_bending ?? 0) >= 80
  );
  maybeAward('buckle_grand_champion', nextGoldWins >= 5);

  const buckleCoins = newlyEarnedBuckles.reduce((sum, b) => sum + b.rewardCoins, 0);
  const buckleXp = newlyEarnedBuckles.reduce((sum, b) => sum + b.rewardXp, 0);
  const totalCoins = purseCoins + buckleCoins;
  const totalXp = purseXp + buckleXp;

  const xp = state.xp + totalXp;
  const level = getLevelFromXp(xp);
  const leveledUp = level > state.level;

  // Riding boosts your horse's happiness & spirit!
  let nextAnimals = state.animals;
  if (ridingOwnHorse) {
    const updatedHorsePen = { ...horsesPen };
    updatedHorsePen.happiness = Math.min(100, updatedHorsePen.happiness + 6);
    const healths = getAnimalHealths(updatedHorsePen);
    healths[horseIndex] = Math.min(100, (healths[horseIndex] ?? 90) + 3);
    updatedHorsePen.animalHealths = healths;
    nextAnimals = { ...state.animals, horses: updatedHorsePen };
  }

  const newRecord: RodeoRunRecord = {
    id: `rodeo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    eventId,
    eventName: RODEO_EVENT_NAMES[eventId],
    horseName,
    score,
    medal,
    dayLabel: `${state.season} Day ${state.day}`,
    rewardCoins: totalCoins,
  };

  const nextRunsToday = runsUsedToday + 1;
  const dailyPursesLeft = Math.max(0, RODEO_DAILY_PURSE_LIMIT - nextRunsToday);

  const nextState: FarmState = {
    ...state,
    coins: state.coins + totalCoins,
    xp,
    level,
    animals: nextAnimals,
    rodeoBuckles: Array.from(ownedBuckles),
    rodeoBestScores: prevBestScores,
    rodeoGoldWins: nextGoldWins,
    rodeoRunsTodayCount: nextRunsToday,
    rodeoRunsDayKey: dayKey,
    rodeoHistory: [newRecord, ...(state.rodeoHistory ?? [])].slice(0, 14),
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + totalCoins,
      rodeoRunsCompleted: (state.stats.rodeoRunsCompleted ?? 0) + 1,
    },
  };

  const medalWord = medal === 'gold' ? 'Gold' : medal === 'silver' ? 'Silver' : 'Bronze';
  const message =
    newlyEarnedBuckles.length > 0
      ? `Yeehaw! ${horseName} won the ${newlyEarnedBuckles.map((b) => b.title).join(' & ')} (+$${totalCoins})!`
      : hasPurse
      ? `${horseName} scored ${score}/100 (${medalWord}) in ${RODEO_EVENT_NAMES[eventId]} (+$${purseCoins})!`
      : `${horseName} scored ${score}/100 (${medalWord}) in Practice Ride! Daily purses refresh next morning.`;

  return {
    state: nextState,
    medal,
    purseCoins,
    buckleCoins,
    totalCoins,
    totalXp,
    newlyEarnedBuckles,
    dailyPursesLeft,
    isNewBest,
    message,
    leveledUp,
  };
}

/* ============================================================================
 * WOOL SPINNING & SEASONAL KNITTING WORKSHOP
 * ========================================================================== */

export function isWoolRecipeInSeason(recipeId: CraftedWoolProductId, season: Season): boolean {
  const recipe = WOOL_CRAFT_RECIPE_MAP[recipeId];
  if (!recipe) return false;
  return recipe.seasons === 'all' || recipe.seasons.includes(season);
}

export function craftWoolRecipe(state: FarmState, recipeId: CraftedWoolProductId): ActionOutcome {
  const recipe = WOOL_CRAFT_RECIPE_MAP[recipeId];
  if (!recipe) {
    return { state, message: 'Unknown knitting recipe!', effects: [], sfx: 'click' };
  }

  if (!isWoolRecipeInSeason(recipeId, state.season)) {
    const requiredSeason = Array.isArray(recipe.seasons) ? recipe.seasons.join(' / ') : '';
    return {
      state,
      message: `${recipe.name} is a ${requiredSeason} craft! Spin Yarn or weave Cozy Blankets anytime, and knit ${recipe.shortName} when ${requiredSeason} arrives.`,
      effects: [],
      sfx: 'click',
    };
  }

  const haveQty = state.barn[recipe.inputProduct] || 0;
  const inputName = PRODUCTS[recipe.inputProduct].name;
  if (haveQty < recipe.inputQty) {
    const hint =
      recipe.inputProduct === 'wool'
        ? 'Shear your sheep in the Wool Barn to collect Soft Merino Wool first!'
        : 'Spin Soft Merino Wool into Spun Wool Yarn first!';
    return {
      state,
      message: `Need ${recipe.inputQty} ${inputName} (you have ${haveQty}). ${hint}`,
      effects: [],
      sfx: 'click',
    };
  }

  const nextBarn: Record<ProductId, number> = {
    ...state.barn,
    [recipe.inputProduct]: haveQty - recipe.inputQty,
    [recipe.id]: (state.barn[recipe.id] || 0) + recipe.outputQty,
  };

  const xp = state.xp + recipe.xpReward;
  const level = getLevelFromXp(xp);
  const leveledUp = level > state.level;
  const outMeta = PRODUCTS[recipe.id];

  const nextState: FarmState = {
    ...state,
    barn: nextBarn,
    xp,
    level,
    stats: {
      ...state.stats,
      yarnSpunCount:
        recipe.id === 'yarn'
          ? (state.stats.yarnSpunCount ?? 0) + recipe.outputQty
          : state.stats.yarnSpunCount ?? 0,
      woolGoodsKnitted:
        recipe.id !== 'yarn'
          ? (state.stats.woolGoodsKnitted ?? 0) + recipe.outputQty
          : state.stats.woolGoodsKnitted ?? 0,
    },
  };

  const actionVerb = recipe.id === 'yarn' ? 'Spun' : 'Knitted';
  return {
    state: nextState,
    message: `${actionVerb} ${recipe.outputQty} ${outMeta.name} (+${recipe.xpReward} XP)! Sell it at the Market or save it for high demand!`,
    effects: [
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        type: 'animal',
        animalType: 'sheep',
        label: `+${recipe.outputQty} ${recipe.shortName}!`,
        color: outMeta.color,
      },
    ],
    sfx: 'craft',
    leveledUp,
  };
}

/* ============================================================================
 * BULL RIDING ARENA (1ST / 2ND PERSON 8-SECOND HOLD CHALLENGE)
 * ========================================================================== */

export const BULL_RIDE_DAILY_PURSE_LIMIT = 4;

export const BULL_RIDE_BUCKLES: RodeoBuckleSpec[] = [
  {
    id: 'bull_chute_rookie',
    title: 'Chute Gate Rider Buckle',
    eventLabel: 'Bull Riding Arena',
    tier: 'bronze',
    description: 'Climb aboard a rodeo bull and ride out of the chute!',
    rewardCoins: 25,
    rewardXp: 18,
  },
  {
    id: 'bull_8sec_champ',
    title: '8-Second Buzzer Champion',
    eventLabel: 'Bull Riding Arena',
    tier: 'gold',
    description: 'Hold on tight to the bucking bull for the full 8.0-second championship buzzer!',
    rewardCoins: 55,
    rewardXp: 40,
  },
  {
    id: 'bull_thunder_legend',
    title: 'Thunder Bull Legend Buckle',
    eventLabel: 'Bull Riding Arena',
    tier: 'grand',
    description: 'Conquer the wild Thunder Bull for the full 8.0 seconds with 75%+ grip accuracy!',
    rewardCoins: 90,
    rewardXp: 65,
  },
];

export function getBullRideDailyPursesLeft(state: FarmState): number {
  const dayKey = getDayKey(state);
  const used = state.bullRidePursesDayKey === dayKey ? state.bullRidePursesToday ?? 0 : 0;
  return Math.max(0, BULL_RIDE_DAILY_PURSE_LIMIT - used);
}

export interface BullRideOutcome {
  state: FarmState;
  medal: 'gold' | 'silver' | 'bronze';
  purseCoins: number;
  buckleCoins: number;
  totalCoins: number;
  totalXp: number;
  newlyEarnedBuckles: RodeoBuckleSpec[];
  dailyPursesLeft: number;
  isNewBest: boolean;
  message: string;
  leveledUp: boolean;
}

export function recordBullRideRun(
  state: FarmState,
  params: {
    bullIndex: number;
    difficulty: BullRideDifficulty;
    survivedSeconds: number;
    accuracyPct: number;
    score: number;
    completed8Sec: boolean;
  }
): BullRideOutcome {
  const score = Math.max(0, Math.min(100, Math.round(params.score)));
  const survivedSeconds = Math.max(0, Math.min(8, Number(params.survivedSeconds.toFixed(1))));
  const accuracyPct = Math.max(0, Math.min(100, Math.round(params.accuracyPct)));
  const medal: 'gold' | 'silver' | 'bronze' =
    params.completed8Sec && score >= 75 ? 'gold' : params.completed8Sec || survivedSeconds >= 5 ? 'silver' : 'bronze';

  const dayKey = getDayKey(state);
  const runsUsedToday = state.bullRidePursesDayKey === dayKey ? state.bullRidePursesToday ?? 0 : 0;
  const hasPurse = runsUsedToday < BULL_RIDE_DAILY_PURSE_LIMIT;

  const bullsPen = state.animals.bulls;
  const ridingOwnBull =
    bullsPen?.unlocked && bullsPen.count > 0 && params.bullIndex >= 0 && params.bullIndex < bullsPen.count;
  const bullName = ridingOwnBull
    ? BULL_NAMES[params.bullIndex % BULL_NAMES.length] || `Bull #${params.bullIndex + 1}`
    : 'Thunder (Arena Bull)';

  const difficultyBonus = params.difficulty === 'thunder' ? 12 : params.difficulty === 'rowdy' ? 6 : 0;
  const purseCoins = hasPurse
    ? (medal === 'gold' ? 32 : medal === 'silver' ? 20 : 10) + (params.completed8Sec ? difficultyBonus : 0)
    : 0;
  const purseXp = hasPurse ? (medal === 'gold' ? 26 : medal === 'silver' ? 16 : 9) : 5;

  const prevBest = state.bullRideBestScore ?? 0;
  const isNewBest = score > prevBest;
  const bestSeconds = Math.max(state.bullRideBestSeconds ?? 0, survivedSeconds);

  const ownedBuckles = new Set(state.bullRideBuckles ?? []);
  const newlyEarnedBuckles: RodeoBuckleSpec[] = [];

  const maybeAward = (id: string, condition: boolean) => {
    if (condition && !ownedBuckles.has(id)) {
      const spec = BULL_RIDE_BUCKLES.find((b) => b.id === id);
      if (spec) {
        ownedBuckles.add(id);
        newlyEarnedBuckles.push(spec);
      }
    }
  };

  maybeAward('bull_chute_rookie', survivedSeconds >= 1.5);
  maybeAward('bull_8sec_champ', params.completed8Sec);
  maybeAward('bull_thunder_legend', params.completed8Sec && params.difficulty === 'thunder' && accuracyPct >= 75);

  const buckleCoins = newlyEarnedBuckles.reduce((sum, b) => sum + b.rewardCoins, 0);
  const buckleXp = newlyEarnedBuckles.reduce((sum, b) => sum + b.rewardXp, 0);
  const totalCoins = purseCoins + buckleCoins;
  const totalXp = purseXp + buckleXp;

  const xp = state.xp + totalXp;
  const level = getLevelFromXp(xp);
  const leveledUp = level > state.level;

  let nextAnimals = state.animals;
  if (ridingOwnBull) {
    const updatedBullPen = { ...bullsPen };
    updatedBullPen.happiness = Math.min(100, updatedBullPen.happiness + 6);
    const healths = getAnimalHealths(updatedBullPen);
    healths[params.bullIndex] = Math.min(100, (healths[params.bullIndex] ?? 90) + 3);
    updatedBullPen.animalHealths = healths;
    nextAnimals = { ...state.animals, bulls: updatedBullPen };
  }

  const newRecord: BullRideRecord = {
    id: `bullride-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    bullName,
    difficulty: params.difficulty,
    survivedSeconds,
    accuracyPct,
    score,
    completed8Sec: params.completed8Sec,
    medal,
    dayLabel: `${state.season} Day ${state.day}`,
    rewardCoins: totalCoins,
  };

  const nextRunsToday = runsUsedToday + 1;
  const dailyPursesLeft = Math.max(0, BULL_RIDE_DAILY_PURSE_LIMIT - nextRunsToday);

  const nextState: FarmState = {
    ...state,
    coins: state.coins + totalCoins,
    xp,
    level,
    animals: nextAnimals,
    bullRideBuckles: Array.from(ownedBuckles),
    bullRideBestScore: isNewBest ? score : prevBest,
    bullRideBestSeconds: bestSeconds,
    bullRidePursesToday: nextRunsToday,
    bullRidePursesDayKey: dayKey,
    bullRideHistory: [newRecord, ...(state.bullRideHistory ?? [])].slice(0, 14),
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + totalCoins,
      bullRidesCompleted: (state.stats.bullRidesCompleted ?? 0) + 1,
    },
  };

  const message =
    newlyEarnedBuckles.length > 0
      ? `Yeehaw! ${bullName} ride earned ${newlyEarnedBuckles.map((b) => b.title).join(' & ')} (+$${totalCoins})!`
      : params.completed8Sec
      ? `8-SECOND BUZZER! You stayed on ${bullName} (${score} pts${hasPurse ? `, +$${purseCoins}` : ''})!`
      : `Great ride on ${bullName} — held on for ${survivedSeconds.toFixed(1)}s${hasPurse ? ` (+$${purseCoins})` : ''}!`;

  return {
    state: nextState,
    medal,
    purseCoins,
    buckleCoins,
    totalCoins,
    totalXp,
    newlyEarnedBuckles,
    dailyPursesLeft,
    isNewBest,
    message,
    leveledUp,
  };
}


