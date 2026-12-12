import { CROPS, OFFLINE_FARM_QUESTS, PRODUCTS } from './data';
import {
  getAllIllAnimals,
  getDayKey,
  getFarmDayPhase,
  getUnbristledPigIndices,
  getUncollectedDuckIndices,
  getUngroomedHorseIndices,
  getUnmilkedCowIndices,
  getUnmilkedGoatIndices,
  getUnpatrolledOwlIndices,
  getUnplayedSheepdogIndices,
  getUnshornSheepIndices,
} from './engine';
import { AnimalType, FarmDayPhase, FarmState, FarmTab, ProductId, ToolId } from './types';

export interface DailyGuideAction {
  type:
    | 'fieldTool'
    | 'openHabitat'
    | 'openCareHut'
    | 'openFair'
    | 'openMarket'
    | 'openRodeo'
    | 'openFriends'
    | 'nightTuckIn'
    | 'nightFieldCheck'
    | 'nightForecastCheck';
  tool?: ToolId;
  habitat?: AnimalType;
  productId?: ProductId;
}

export interface DailyTodoStep {
  id: string;
  phase: FarmDayPhase;
  title: string;
  detail: string;
  buttonLabel: string;
  done: boolean;
  urgent?: boolean;
  inlineAction?: boolean;
  rewardCoins: number;
  rewardXp: number;
  action: DailyGuideAction;
}

export const PHASE_ORDER: FarmDayPhase[] = ['morning', 'afternoon', 'night'];

export const PHASE_META: Record<
  FarmDayPhase,
  {
    label: string;
    subtitle: string;
    activeTabClass: string;
    badgeTextClass: string;
  }
> = {
  morning: {
    label: 'Morning',
    subtitle: 'Fields, Barns & Fair',
    activeTabClass: 'bg-[#2D5A27] text-white border-[#23481E]',
    badgeTextClass: 'text-[#2D5A27]',
  },
  afternoon: {
    label: 'Afternoon',
    subtitle: 'Rodeo, Market & Pasture',
    activeTabClass: 'bg-[#B45309] text-white border-[#92400E]',
    badgeTextClass: 'text-[#B45309]',
  },
  night: {
    label: 'Night',
    subtitle: 'Lanterns, Patrol & Forecast',
    activeTabClass: 'bg-[#312E81] text-white border-[#1E1B4B]',
    badgeTextClass: 'text-[#312E81]',
  },
};

function pickBestSellableProduct(state: FarmState): ProductId | null {
  const priority: ProductId[] = [
    'sweater',
    'blanket',
    'scarf',
    'winterHat',
    'gloves',
    'socks',
    'yarn',
    'eggs',
    'duckEggs',
    'milk',
    'goatMilk',
    'wool',
    'horseRides',
    'strawberries',
    'pumpkins',
    'tomatoes',
    'corn',
    'carrots',
    'peas',
    'lettuce',
    'kale',
  ];
  for (const id of priority) {
    if ((state.barn[id] || 0) > 0) return id;
  }
  if ((state.barn.wheat || 0) >= 6) return 'wheat';
  if ((state.barn.hay || 0) >= 6) return 'hay';
  return null;
}

export function buildShiftTodos(state: FarmState): Record<FarmDayPhase, DailyTodoStep[]> {
  const dayKey = getDayKey(state);
  const morning: DailyTodoStep[] = [];
  const afternoon: DailyTodoStep[] = [];
  const night: DailyTodoStep[] = [];

  const illAnimals = getAllIllAnimals(state);

  // ========================
  // 1. MORNING CHORES
  // ========================
  if (illAnimals.length > 0) {
    morning.push({
      id: 'care-hut-heal',
      phase: 'morning',
      title: `Nurse ${illAnimals.length} resting ${illAnimals.length === 1 ? 'animal' : 'animals'} in the Care Hut`,
      detail: `${illAnimals
        .slice(0, 2)
        .map((a) => a.name)
        .join(' & ')} need warm broth, water, and gentle care until healthy (75%+ HP)!`,
      buttonLabel: 'Visit Care Hut',
      done: false,
      urgent: true,
      rewardCoins: 15,
      rewardXp: 15,
      action: { type: 'openCareHut' },
    });
  }

  const plantedPlots = state.plots.filter((p) => p.stage === 'planted' && p.cropId && !p.withered);
  const readyHarvestPlots = plantedPlots.filter(
    (p) => p.cropId && p.growthDays >= CROPS[p.cropId].growthDays
  );
  const unwateredPlots = plantedPlots.filter(
    (p) => !p.wateredToday && p.cropId && p.growthDays < CROPS[p.cropId].growthDays
  );
  const urgentDryPlots = unwateredPlots.filter((p) => (p.dryDays ?? 0) >= 1);
  const witheredPlots = state.plots.filter((p) => p.stage === 'planted' && p.withered);
  const tilledPlots = state.plots.filter((p) => p.stage === 'tilled');

  if (plantedPlots.length > 0 && unwateredPlots.length > 0) {
    const isUrgent = urgentDryPlots.length > 0;
    morning.push({
      id: 'water-crops',
      phase: 'morning',
      title: isUrgent
        ? `Water ${urgentDryPlots.length} thirsty ${urgentDryPlots.length === 1 ? 'crop' : 'crops'} right away!`
        : `Water ${unwateredPlots.length} growing ${unwateredPlots.length === 1 ? 'crop' : 'crops'} today`,
      detail: isUrgent
        ? 'Crops missed water yesterday and will wilt tomorrow if dry!'
        : 'Crops need fresh morning water to grow taller overnight.',
      buttonLabel: 'Water Crops',
      done: false,
      urgent: isUrgent,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'fieldTool', tool: 'water' },
    });
  } else if (plantedPlots.length > 0) {
    morning.push({
      id: 'water-crops',
      phase: 'morning',
      title: 'Water today’s growing crops',
      detail: 'Every growing crop has fresh water for tonight’s growth!',
      buttonLabel: 'View Fields',
      done: true,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'fieldTool', tool: 'water' },
    });
  }

  if (readyHarvestPlots.length > 0) {
    morning.push({
      id: 'harvest-crops',
      phase: 'morning',
      title: `Harvest ${readyHarvestPlots.length} ripe ${readyHarvestPlots.length === 1 ? 'crop' : 'crops'}`,
      detail: 'Tap the glowing ripe plots with your Harvest tool to fill your Barn!',
      buttonLabel: 'Harvest Now',
      done: false,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'fieldTool', tool: 'harvest' },
    });
  } else if (witheredPlots.length > 0) {
    morning.push({
      id: 'clear-withered',
      phase: 'morning',
      title: `Clear ${witheredPlots.length} wilted ${witheredPlots.length === 1 ? 'plot' : 'plots'}`,
      detail: 'Use the Till Hoe to clear dry stalks and freshen the soil.',
      buttonLabel: 'Use Till Hoe',
      done: false,
      rewardCoins: 8,
      rewardXp: 8,
      action: { type: 'fieldTool', tool: 'till' },
    });
  }

  const hens = state.animals.chickens;
  if (hens.unlocked && hens.count > 0) {
    const eggsWaiting = hens.readyProduce;
    morning.push({
      id: 'hen-house',
      phase: 'morning',
      title:
        eggsWaiting > 0
          ? `Gather ${eggsWaiting} fresh ${eggsWaiting === 1 ? 'egg' : 'eggs'} in the Hen House`
          : 'Gather morning Hen House eggs',
      detail:
        eggsWaiting > 0
          ? 'Visit Sunny the Rooster & your hens to grab warm eggs and feed each nest!'
          : 'Great job! Your hens are cozy and will lay more eggs tomorrow morning.',
      buttonLabel: eggsWaiting > 0 ? 'Go to Hen House' : 'Visit Hens',
      done: eggsWaiting === 0,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'chickens' },
    });
  }

  const pigs = state.animals.pigs;
  if (pigs.unlocked && pigs.count > 0) {
    const unbristledPigs = getUnbristledPigIndices(pigs);
    const needBrushCraft = (state.pigBristles ?? 0) > 0 && (state.horseBrushes ?? 0) === 0;
    const pigsDone = unbristledPigs.length === 0 && !needBrushCraft;
    morning.push({
      id: 'pig-barn',
      phase: 'morning',
      title: needBrushCraft
        ? 'Craft a free Horse Brush from Pig Bristles'
        : unbristledPigs.length > 0
        ? `Trim ${unbristledPigs.length} ${unbristledPigs.length === 1 ? 'pig' : 'pigs'} with clippers for bristles`
        : 'Trim pig bristles in the Pig Barn',
      detail: needBrushCraft
        ? 'Turn your trimmed pig bristles into a Handmade Horse Brush in the Pig Barn!'
        : unbristledPigs.length > 0
        ? 'Select the Clippers tool in the Pig Barn to harvest coarse bristles for free horse brushes.'
        : 'Pigs are trimmed, cozy, and oinking happily!',
      buttonLabel: 'Go to Pig Barn',
      done: pigsDone,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'pigs' },
    });
  }

  const cows = state.animals.cows;
  if (cows.unlocked && cows.count > 0) {
    const pending = getUnmilkedCowIndices(cows).length;
    morning.push({
      id: 'cows',
      phase: 'morning',
      title: pending > 0 ? `Milk ${pending} dairy ${pending === 1 ? 'cow' : 'cows'}` : 'Milk today’s dairy cows',
      detail: 'Place the shiny bucket under each cow and swipe gently to catch creamy milk.',
      buttonLabel: 'Dairy Barn',
      done: pending === 0,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'cows' },
    });
  }

  const goats = state.animals.goats;
  if (goats.unlocked && goats.count > 0) {
    const pending = getUnmilkedGoatIndices(goats).length;
    morning.push({
      id: 'goats',
      phase: 'morning',
      title: pending > 0 ? `Milk ${pending} friendly ${pending === 1 ? 'goat' : 'goats'}` : 'Milk today’s dairy goats',
      detail: 'Collect fresh goat milk in the Cozy Goat Barn.',
      buttonLabel: 'Goat Barn',
      done: pending === 0,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'goats' },
    });
  }

  const sheep = state.animals.sheep;
  if (sheep.unlocked && sheep.count > 0) {
    const pending = getUnshornSheepIndices(sheep).length;
    morning.push({
      id: 'sheep',
      phase: 'morning',
      title: pending > 0 ? `Shear ${pending} fluffy sheep for wool` : 'Shear fluffy sheep for wool',
      detail: 'Swipe gentle clippers in the Wool Shearing Barn to fill your wool basket.',
      buttonLabel: 'Shearing Barn',
      done: pending === 0,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'sheep' },
    });
  }

  const ducks = state.animals.ducks;
  if (ducks?.unlocked && ducks.count > 0) {
    const pending = getUncollectedDuckIndices(ducks).length;
    morning.push({
      id: 'ducks',
      phase: 'morning',
      title: pending > 0 ? `Gather Fresh Duck Eggs (${pending} ready)` : 'Gather Fresh Duck Eggs',
      detail: 'Visit the Meadow Duck Pond to collect creamy Fresh Duck Eggs!',
      buttonLabel: 'Duck Pond',
      done: pending === 0,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'openHabitat', habitat: 'ducks' },
    });
  }

  if (plantedPlots.length < 4) {
    const needsTill = tilledPlots.length === 0;
    morning.push({
      id: 'plant-fields',
      phase: 'morning',
      title: needsTill ? 'Till soil to prepare a crop bed' : `Plant ${state.season} seeds in tilled soil`,
      detail: needsTill
        ? 'Tap green grass plots with the Till Hoe to loosen soft brown soil.'
        : 'Tap a brown tilled plot to pick a seasonal seed — then water it!',
      buttonLabel: needsTill ? 'Till Soil' : 'Plant Seeds',
      done: false,
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'fieldTool', tool: needsTill ? 'till' : 'plant' },
    });
  }

  const judgedToday = state.lastFairJudgedDayKey === dayKey;
  morning.push({
    id: 'county-fair-judge',
    phase: 'morning',
    title: judgedToday ? 'Entered today’s County Fair Judging' : 'Enter the County Fair for a 1st Prize Ribbon!',
    detail: judgedToday
      ? 'Great job! Check your Trophy Case for any newly earned Blue Ribbons!'
      : 'Let the County Fair Judges score your healthy animals and fields for a 1st Prize Blue Ribbon (+$55)!',
    buttonLabel: 'County Fair',
    done: judgedToday,
    rewardCoins: 10,
    rewardXp: 10,
    action: { type: 'openFair' },
  });

  // ========================
  // 2. AFTERNOON CHORES
  // ========================
  const rodeToday = state.rodeoRunsDayKey === dayKey && (state.rodeoRunsTodayCount ?? 0) > 0;
  afternoon.push({
    id: 'afternoon-rodeo',
    phase: 'afternoon',
    title: rodeToday ? 'Competed in the Afternoon Horse Rodeo' : 'Ride in the Meadowfarm Horse Rodeo Arena',
    detail: rodeToday
      ? 'Great ride! Keep practicing to unlock all 6 Western Championship Buckles!'
      : 'Gallop through Barrel Racing or Show Jumping to win prize coins & shiny Rodeo Buckles!',
    buttonLabel: rodeToday ? 'Ride Again' : 'Horse Rodeo',
    done: rodeToday,
    rewardCoins: 12,
    rewardXp: 12,
    action: { type: 'openRodeo' },
  });

  const soldToday = state.soldAtMarketDayKey === dayKey;
  const bestSellable = pickBestSellableProduct(state);
  const sellableQty = bestSellable ? state.barn[bestSellable] || 0 : 0;
  const sellableMeta = bestSellable ? PRODUCTS[bestSellable] : null;
  afternoon.push({
    id: 'sell-market',
    phase: 'afternoon',
    title: soldToday
      ? 'Sold fresh farm goods at the Market'
      : bestSellable && sellableMeta
      ? `Sell ${sellableQty} ${sellableMeta.name} at the Farmers Market`
      : 'Sell fresh goods at the Farmers Market',
    detail: soldToday
      ? 'Your afternoon market stand earned fresh coins for the farm!'
      : bestSellable
      ? 'Head to the Market stand to turn your fresh harvest or barn goods into coins!'
      : 'Gather eggs, milk, or harvest a crop, then visit the Market stand to make a sale!',
    buttonLabel:
      !soldToday && bestSellable && sellableMeta
        ? bestSellable === 'eggs'
          ? `Sell Eggs (${sellableQty})`
          : `Sell ${sellableMeta.name}`
        : 'Farmers Market',
    done: soldToday,
    rewardCoins: 12,
    rewardXp: 10,
    action: { type: 'openMarket', productId: bestSellable ?? undefined },
  });

  // Afternoon Chore #3 — Species-aware Pasture & Field Care
  const dog = state.animals.sheepdog;
  const horses = state.animals.horses;
  const penWithNeedyBaby = (Object.values(state.animals) as Array<FarmState['animals'][AnimalType]>).find(
    (pen) => pen.unlocked && (pen.babies ?? []).some((baby) => !baby.fedToday || !baby.pettedToday)
  );

  if (dog?.unlocked && dog.count > 0) {
    const pending = getUnplayedSheepdogIndices(dog).length;
    afternoon.push({
      id: 'sheepdog',
      phase: 'afternoon',
      title: pending > 0 ? 'Play & herd with your Sheepdog' : 'Played with your Sheepdog',
      detail: 'Throw the meadow ball in the warm afternoon sun to keep sheep and goats calm and happy!',
      buttonLabel: 'Sheepdog Pasture',
      done: pending === 0,
      rewardCoins: 12,
      rewardXp: 12,
      action: { type: 'openHabitat', habitat: 'sheepdog' },
    });
  } else if (horses?.unlocked && horses.count > 0) {
    const pending = getUngroomedHorseIndices(horses).length;
    afternoon.push({
      id: 'afternoon-horse-care',
      phase: 'afternoon',
      title:
        pending > 0
          ? `Brush & cool down ${pending} ${pending === 1 ? 'horse' : 'horses'} in the Stable`
          : 'Groomed your horses in the Stable',
      detail: 'Brush coats and tidy the stable after afternoon pasture time to keep your horses shining!',
      buttonLabel: 'Horse Stable',
      done: pending === 0,
      rewardCoins: 12,
      rewardXp: 12,
      action: { type: 'openHabitat', habitat: 'horses' },
    });
  } else if (penWithNeedyBaby) {
    afternoon.push({
      id: 'afternoon-baby-care',
      phase: 'afternoon',
      title: 'Feed & pet your baby animals',
      detail: 'Give afternoon bottles and gentle pets so baby animals grow strong and happy!',
      buttonLabel: 'Visit Babies',
      done: false,
      rewardCoins: 12,
      rewardXp: 12,
      action: { type: 'openHabitat', habitat: penWithNeedyBaby.type },
    });
  } else {
    const hasFertilizedPlot = state.plots.some((p) => p.composted);
    const hasCompost = state.compostBags > 0;
    afternoon.push({
      id: 'afternoon-soil-care',
      phase: 'afternoon',
      title: hasFertilizedPlot
        ? 'Enriched your fields with Compost Soil'
        : hasCompost
        ? 'Spread Compost Soil on a field plot'
        : 'Tend your afternoon crop beds',
      detail: hasFertilizedPlot
        ? 'Rich organic compost is feeding your roots all afternoon!'
        : hasCompost
        ? 'Select the Compost Bag tool and tap any field plot to boost soil health and harvest yield!'
        : 'Check your fields or add rich compost from the store to boost your soil health!',
      buttonLabel: hasCompost ? 'Use Compost' : 'Check Fields',
      done: hasFertilizedPlot || (plantedPlots.length >= 4 && unwateredPlots.length === 0),
      rewardCoins: 10,
      rewardXp: 10,
      action: { type: 'fieldTool', tool: hasCompost ? 'compost' : 'water' },
    });
  }

  // ========================
  // 3. NIGHT CHORES
  // ========================
  const tuckedInToday = state.nightTuckInDayKey === dayKey;
  night.push({
    id: 'night-tuck-in',
    phase: 'night',
    title: tuckedInToday ? 'Barn lanterns lit & animals tucked in' : 'Tuck in barn animals & light lanterns',
    detail: tuckedInToday
      ? 'Warm golden lanterns are glowing in the barn while every animal rests peacefully!'
      : 'Light the cozy barn lanterns to boost every animal’s mood (+4) and gently heal HP (+2) overnight.',
    buttonLabel: tuckedInToday ? 'Lanterns Lit' : 'Light Lanterns',
    done: tuckedInToday,
    inlineAction: true,
    rewardCoins: 15,
    rewardXp: 15,
    action: { type: 'nightTuckIn' },
  });

  const owls = state.animals.owls;
  if (owls?.unlocked && owls.count > 0) {
    const pending = getUnpatrolledOwlIndices(owls).length;
    night.push({
      id: 'owls',
      phase: 'night',
      title: pending > 0 ? 'Send your Barn Owls on Night Patrol' : 'Barn Owls guarding your barns tonight',
      detail: 'Barn Owls watch over the moonlit meadow and boost happiness & health across every barn!',
      buttonLabel: 'Owl Loft',
      done: pending === 0,
      rewardCoins: 12,
      rewardXp: 12,
      action: { type: 'openHabitat', habitat: 'owls' },
    });
  } else {
    const fieldCheckedToday = state.nightFieldCheckDayKey === dayKey;
    night.push({
      id: 'night-field-check',
      phase: 'night',
      title: fieldCheckedToday ? 'Evening fence & field check complete' : 'Latch fences & check twilight fields',
      detail: fieldCheckedToday
        ? 'Your gates are latched and every growing plot got an extra boost of healthy soil (+2)!'
        : 'Walk the twilight rows, check scarecrows, and latch the pasture gates (+2 Soil to planted plots).',
      buttonLabel: fieldCheckedToday ? 'Checked' : 'Check Fields',
      done: fieldCheckedToday,
      inlineAction: true,
      rewardCoins: 12,
      rewardXp: 12,
      action: { type: 'nightFieldCheck' },
    });
  }

  const forecastCheckedToday = state.nightForecastCheckedDayKey === dayKey;
  night.push({
    id: 'night-forecast-check',
    phase: 'night',
    title: forecastCheckedToday
      ? `Checked tomorrow’s forecast (${state.tomorrowWeather})`
      : 'Check tomorrow’s sunrise weather forecast',
    detail: forecastCheckedToday
      ? `Tomorrow’s sky looks ${state.tomorrowWeather} — your seed shed is ready for sunrise!`
      : 'Peek at the evening barometer to learn tomorrow’s weather and ready the seed shed!',
    buttonLabel: forecastCheckedToday ? `${state.tomorrowWeather}` : 'Check Forecast',
    done: forecastCheckedToday,
    inlineAction: true,
    rewardCoins: 12,
    rewardXp: 15,
    action: { type: 'nightForecastCheck' },
  });

  return { morning, afternoon, night };
}

export function getDailyActionTargetTab(action: DailyGuideAction): FarmTab | null {
  switch (action.type) {
    case 'fieldTool':
      return 'fields';
    case 'openHabitat':
    case 'openCareHut':
      return 'animals';
    case 'openMarket':
    case 'openFair':
      return 'market';
    case 'openFriends':
      return 'friends';
    default:
      return null;
  }
}

export function getDailyActionAreaKey(action: DailyGuideAction): string | null {
  switch (action.type) {
    case 'fieldTool':
      return 'tab:fields';
    case 'openHabitat':
      return action.habitat ? `habitat:${action.habitat}` : 'tab:animals';
    case 'openCareHut':
      return 'careHut';
    case 'openMarket':
    case 'openFair':
      return 'tab:market';
    case 'openRodeo':
      return 'rodeo';
    case 'openFriends':
      return 'tab:friends';
    default:
      return null;
  }
}

export type NextDayOffer =
  | {
      kind: 'claimDailyStar';
      phase: FarmDayPhase;
      headline: string;
      subtext: string;
      buttonLabel: string;
      targetTab: null;
      targetTool?: undefined;
      targetAreaKey: null;
      urgent: false;
      isDayFinished: false;
    }
  | {
      kind: 'claimPhaseBonus';
      phase: FarmDayPhase;
      headline: string;
      subtext: string;
      buttonLabel: string;
      targetTab: null;
      targetTool?: undefined;
      targetAreaKey: null;
      urgent: false;
      isDayFinished: false;
    }
  | {
      kind: 'claimTodo';
      phase: FarmDayPhase;
      step: DailyTodoStep;
      headline: string;
      subtext: string;
      buttonLabel: string;
      targetTab: null;
      targetTool?: undefined;
      targetAreaKey: null;
      urgent: false;
      isDayFinished: false;
    }
  | {
      kind: 'chore';
      phase: FarmDayPhase;
      step: DailyTodoStep;
      headline: string;
      subtext: string;
      buttonLabel: string;
      targetTab: FarmTab | null;
      targetTool?: ToolId;
      targetAreaKey: string | null;
      urgent: boolean;
      isDayFinished: false;
    }
  | {
      kind: 'cozyBreak';
      phase: 'night';
      headline: string;
      subtext: string;
      offlineIdea: string;
      buttonLabel: string;
      targetTab: null;
      targetTool?: undefined;
      targetAreaKey: null;
      urgent: false;
      isDayFinished: true;
    };

export interface DailyFlowSummary {
  dayKey: string;
  dayPhaseInfo: ReturnType<typeof getFarmDayPhase>;
  shiftTodos: Record<FarmDayPhase, DailyTodoStep[]>;
  unlockedMap: Record<FarmDayPhase, boolean>;
  phaseDoneMap: Record<FarmDayPhase, boolean>;
  canClaimPhaseBonusMap: Record<FarmDayPhase, boolean>;
  claimedTodoIds: Set<string>;
  claimedPhases: Set<FarmDayPhase>;
  activeShift: FarmDayPhase;
  totalCompletedCount: number;
  totalCount: number;
  activeShiftDoneCount: number;
  activeShiftTotalCount: number;
  nextStep: DailyTodoStep | null;
  unclaimedDoneSteps: DailyTodoStep[];
  claimablePhaseBonuses: FarmDayPhase[];
  allShiftsDone: boolean;
  dailyStarClaimed: boolean;
  canClaimDailyStar: boolean;
  totalRewardsWaiting: number;
  nextOffer: NextDayOffer;
}

export function getOfflineBreakIdea(day: number, offset = 0): string {
  if (OFFLINE_FARM_QUESTS.length === 0) {
    return 'Read a favorite book or story while your crops soak up the sunshine.';
  }
  const idx = Math.abs((day - 1) + offset) % OFFLINE_FARM_QUESTS.length;
  return OFFLINE_FARM_QUESTS[idx];
}

export function getDailyFlowSummary(
  state: FarmState,
  nowMs: number,
  breakIdeaOffset = 0
): DailyFlowSummary {
  const dayKey = getDayKey(state);
  const dayPhaseInfo = getFarmDayPhase(state.dayStartedAt, nowMs);
  const shiftTodos = buildShiftTodos(state);

  const claimedTodoIds = new Set(
    state.claimedDailyTodoDayKey === dayKey ? state.claimedDailyTodoIds ?? [] : []
  );
  const claimedPhases = new Set<FarmDayPhase>(
    state.claimedPhaseBonusDayKey === dayKey ? state.claimedPhaseBonuses ?? [] : []
  );
  const dailyStarClaimed = state.dailyStarClaimedDayKey === dayKey;

  const morningDone = shiftTodos.morning.every((s) => s.done);
  const afternoonDone = shiftTodos.afternoon.every((s) => s.done);
  const nightDone = shiftTodos.night.every((s) => s.done);

  const unlockedMap: Record<FarmDayPhase, boolean> = {
    morning: true,
    afternoon: morningDone || dayPhaseInfo.phase === 'afternoon' || dayPhaseInfo.phase === 'night',
    night:
      (afternoonDone && (morningDone || dayPhaseInfo.phase !== 'morning')) ||
      dayPhaseInfo.phase === 'night',
  };

  const phaseDoneMap: Record<FarmDayPhase, boolean> = {
    morning: morningDone,
    afternoon: afternoonDone,
    night: nightDone,
  };

  const canClaimPhaseBonusMap: Record<FarmDayPhase, boolean> = {
    morning: unlockedMap.morning && morningDone && !claimedPhases.has('morning'),
    afternoon: unlockedMap.afternoon && afternoonDone && !claimedPhases.has('afternoon'),
    night: unlockedMap.night && nightDone && !claimedPhases.has('night'),
  };

  let activeShift: FarmDayPhase = dayPhaseInfo.phase;
  for (const p of PHASE_ORDER) {
    if (unlockedMap[p] && (!phaseDoneMap[p] || canClaimPhaseBonusMap[p])) {
      activeShift = p;
      break;
    }
  }

  const allSteps = [...shiftTodos.morning, ...shiftTodos.afternoon, ...shiftTodos.night];
  const totalCompletedCount = allSteps.filter((s) => s.done).length;
  const totalCount = Math.max(1, allSteps.length);

  const activeShiftSteps = shiftTodos[activeShift];
  const activeShiftDoneCount = activeShiftSteps.filter((s) => s.done).length;
  const activeShiftTotalCount = Math.max(1, activeShiftSteps.length);

  const unlockedSteps = PHASE_ORDER.filter((p) => unlockedMap[p]).flatMap((p) => shiftTodos[p]);
  const nextStep = unlockedSteps.find((s) => !s.done) ?? null;
  const unclaimedDoneSteps = unlockedSteps.filter((s) => s.done && !claimedTodoIds.has(s.id));
  const claimablePhaseBonuses = PHASE_ORDER.filter((p) => canClaimPhaseBonusMap[p]);
  const allShiftsDone = morningDone && afternoonDone && nightDone;
  const canClaimDailyStar = allShiftsDone && !dailyStarClaimed;

  const totalRewardsWaiting =
    unclaimedDoneSteps.length + claimablePhaseBonuses.length + (canClaimDailyStar ? 1 : 0);

  let nextOffer: NextDayOffer;

  if (canClaimDailyStar) {
    nextOffer = {
      kind: 'claimDailyStar',
      phase: 'night',
      headline: `All Day ${state.day} Chores Done!`,
      subtext: 'Tap once to collect your +$45 Daily Star Award!',
      buttonLabel: 'Claim Daily Star (+$45)',
      targetTab: null,
      targetAreaKey: null,
      urgent: false,
      isDayFinished: false,
    };
  } else if (claimablePhaseBonuses.length > 0) {
    const bonusPhase = claimablePhaseBonuses[0];
    nextOffer = {
      kind: 'claimPhaseBonus',
      phase: bonusPhase,
      headline: `${PHASE_META[bonusPhase].label} Chores Complete!`,
      subtext: `Tap once for your +$15 ${PHASE_META[bonusPhase].label} Bonus!`,
      buttonLabel: `Claim +$15 Bonus`,
      targetTab: null,
      targetAreaKey: null,
      urgent: false,
      isDayFinished: false,
    };
  } else if (nextStep) {
    // Prioritize finishing the next farm chore before showing any book/break encouragement,
    // while still surfacing ready coin rewards right after if a step was just completed.
    nextOffer = {
      kind: 'chore',
      phase: nextStep.phase,
      step: nextStep,
      headline: nextStep.title,
      subtext: `${PHASE_META[nextStep.phase].label} Step · ${nextStep.detail}`,
      buttonLabel: nextStep.buttonLabel,
      targetTab: getDailyActionTargetTab(nextStep.action),
      targetTool: nextStep.action.type === 'fieldTool' ? nextStep.action.tool : undefined,
      targetAreaKey: getDailyActionAreaKey(nextStep.action),
      urgent: Boolean(nextStep.urgent),
      isDayFinished: false,
    };
  } else if (unclaimedDoneSteps.length > 0) {
    const firstReward = unclaimedDoneSteps[0];
    nextOffer = {
      kind: 'claimTodo',
      phase: firstReward.phase,
      step: firstReward,
      headline: `Collect your +$${firstReward.rewardCoins} chore award!`,
      subtext: firstReward.title,
      buttonLabel: `Claim +$${firstReward.rewardCoins}`,
      targetTab: null,
      targetAreaKey: null,
      urgent: false,
      isDayFinished: false,
    };
  } else {
    // ONLY once every single Morning, Afternoon & Night chore and Daily Star are complete
    // do we gently encourage a real-world book, home chore, or cozy break!
    const idea = getOfflineBreakIdea(state.day, breakIdeaOffset);
    nextOffer = {
      kind: 'cozyBreak',
      phase: 'night',
      headline: `Day ${state.day} Complete! Cozy Break Time`,
      subtext: idea,
      offlineIdea: idea,
      buttonLabel: 'Horse Rodeo',
      targetTab: null,
      targetAreaKey: null,
      urgent: false,
      isDayFinished: true,
    };
  }

  return {
    dayKey,
    dayPhaseInfo,
    shiftTodos,
    unlockedMap,
    phaseDoneMap,
    canClaimPhaseBonusMap,
    claimedTodoIds,
    claimedPhases,
    activeShift,
    totalCompletedCount,
    totalCount,
    activeShiftDoneCount,
    activeShiftTotalCount,
    nextStep,
    unclaimedDoneSteps,
    claimablePhaseBonuses,
    allShiftsDone,
    dailyStarClaimed,
    canClaimDailyStar,
    totalRewardsWaiting,
    nextOffer,
  };
}
