export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export type Weather = 'Sunny' | 'Partly Cloudy' | 'Rainy' | 'Warm Breeze' | 'Crisp Frost';

export type CropId =
  | 'peas'
  | 'strawberries'
  | 'lettuce'
  | 'corn'
  | 'tomatoes'
  | 'hay'
  | 'pumpkins'
  | 'carrots'
  | 'wheat'
  | 'kale';

export type AnimalProductId = 'eggs' | 'duckEggs' | 'milk' | 'goatMilk' | 'wool' | 'horseRides';

export type CraftedWoolProductId =
  | 'yarn'
  | 'blanket'
  | 'sweater'
  | 'socks'
  | 'winterHat'
  | 'scarf'
  | 'gloves';

export type ProductId = CropId | AnimalProductId | CraftedWoolProductId;

export interface WoolCraftRecipe {
  id: CraftedWoolProductId;
  name: string;
  shortName: string;
  description: string;
  inputProduct: 'wool' | 'yarn';
  inputQty: number;
  outputQty: number;
  seasons: Season[] | 'all';
  xpReward: number;
}

export type SoilFamily = 'legume' | 'leafy' | 'fruiting' | 'root' | 'grain';

export type ToolId = 'till' | 'plant' | 'water' | 'compost' | 'harvest';

export type MachineryId =
  | 'composter'
  | 'sprinklers'
  | 'tractor'
  | 'harvester'
  | 'greenhouse';

export type AnimalType =
  | 'chickens'
  | 'ducks'
  | 'cows'
  | 'goats'
  | 'sheep'
  | 'horses'
  | 'bulls'
  | 'pigs'
  | 'sheepdog'
  | 'owls';

export type GameScreen = 'TITLE' | 'PLAYING';

export type FarmTab = 'fields' | 'animals' | 'market' | 'machinery' | 'rewards' | 'friends';

export type ActiveModal =
  | 'none'
  | 'market'
  | 'machinery'
  | 'animals'
  | 'leaderboard'
  | 'almanac'
  | 'fair'
  | 'pause'
  | 'dayReport'
  | 'contact'
  | 'visitors'
  | 'rodeo'
  | 'bullRiding'
  | 'farmBasket'
  | 'barnAssistant';

export interface CropSpec {
  id: CropId;
  name: string;
  seasons: Season[];
  growthDays: number;
  seedCost: number;
  baseSellPrice: number;
  yieldPerPlot: number;
  soilFamily: SoilFamily;
  nitrogenDelta: number; // positive restores soil nutrients, negative uses them
  xpPerHarvest: number;
  farmFact: string;
  color: string;
  accentColor: string;
  isAnimalFeed?: boolean;
  winterHardy?: boolean;
}

export interface ProductMeta {
  id: ProductId;
  name: string;
  baseSellPrice: number;
  category: 'crop' | 'animal' | 'crafted';
  color: string;
  unitLabel: string;
}

export interface AnimalSpec {
  type: AnimalType;
  name: string;
  singular: string;
  unlockLevel: number;
  unlockCost: number;
  extraAnimalCost: number;
  maxCount: number;
  feedCrop: 'wheat' | 'hay';
  feedBagCost: number;
  productId?: AnimalProductId;
  productName: string;
  daysPerProduce: number;
  farmFact: string;
}

export interface PenUpgradeTierSpec {
  tier: number;
  name: string;
  cost: number;
  maxAdults: number;
  maxBabies: number;
  description: string;
}

export interface MachineryFieldUpgradeSpec {
  name: string;
  unlockLevel: number;
  minFields: number;
  cost: number;
  summary: string;
  benefitLabel: string;
}

export interface MachinerySpec {
  id: MachineryId;
  name: string;
  shortName: string;
  unlockLevel: number;
  cost: number;
  summary: string;
  realFarmFact: string;
  benefitLabel: string;
  fieldUpgrade?: MachineryFieldUpgradeSpec;
}

export interface PlotState {
  id: number;
  row: number;
  col: number;
  stage: 'fallow' | 'tilled' | 'planted';
  cropId: CropId | null;
  growthDays: number;
  wateredToday: boolean;
  composted: boolean;
  soilHealth: number; // 20..100
  lastFamily: SoilFamily | null;
  withered: boolean;
  dryDays?: number; // Consecutive days missed without water (1 = thirsty/stalled, 2+ = wilted!)
}

export interface BabyAnimal {
  id: string;
  name: string;
  ageDays: number;
  pettedToday: boolean;
  fedToday: boolean;
}

export interface AnimalPenState {
  type: AnimalType;
  unlocked: boolean;
  count: number;
  fedToday: boolean;
  wateredToday: boolean;
  caredToday: boolean;
  happiness: number; // 0..100
  readyProduce: number;
  daysUntilProduce: number;
  animalHealths?: number[]; // Per-animal health 0..100 (0..count-1)
  illIndices?: number[]; // Indices of animals currently resting in the Cozy Animal Care Hut
  milkedIndicesToday?: number[]; // Daily individual cow & goat milking (0..count-1)
  shornIndicesToday?: number[]; // Daily individual sheep wool shearing (0..count-1)
  groomedIndicesToday?: number[]; // Daily individual horse brushing, cleaning & feeding (0..count-1)
  bristledIndicesToday?: number[]; // Daily individual pig bristle grooming (0..count-1)
  playedIndicesToday?: number[]; // Daily individual sheepdog play & flock guarding (0..count-1)
  collectedDuckIndicesToday?: number[]; // Daily individual duck egg gathering at the pond (0..count-1)
  patrolledIndicesToday?: number[]; // Daily individual barn owl barn-patrol flights (0..count-1)
  manurePilesToday?: number; // Fresh horse manure piles waiting to be shoveled for rich compost soil
  eggsPerHenToday?: number[]; // Daily egg count in each individual hen's nest box (0..count-1)
  fedIndicesToday?: number[]; // Individual hens fed today (0..count-1)
  wateredIndicesToday?: number[]; // Individual hens watered today (0..count-1)
  caredIndicesToday?: number[]; // Individual hens brushed / straw fluffed today (0..count-1)
  babies?: BabyAnimal[]; // Adorable baby animals growing up in this pen!
  bredToday?: boolean; // Whether a baby was already welcomed in this pen today
  buildingTier?: number; // 0 = Starter, 1 = Cozy Expanded, 2 = Grand Deluxe, 3 = Storybook Estate
  cleanedAtByIndex?: Record<string, number>; // Epoch ms when each individual animal was last cleaned (stays clean 30 min!)
}

export interface IllAnimalEntry {
  animalType: AnimalType;
  animalIndex: number;
  name: string;
  speciesSingular: string;
  health: number;
}

export type FairRibbonPlace = 'first' | 'second' | 'third' | 'grand';

export interface FairRibbonSpec {
  id: string;
  title: string;
  category: string;
  place: FairRibbonPlace;
  description: string;
  rewardCoins: number;
  rewardXp: number;
}

export interface FairJudgingResult {
  id: string;
  dayKey: string;
  dayLabel: string;
  place: 'first' | 'second' | 'third';
  ribbonTitle: string;
  score: number;
  animalHealthAvg: number;
  animalHappinessAvg: number;
  soilHealthAvg: number;
  rewardCoins: number;
  rewardXp: number;
  judgeNote: string;
}

export type PlayStyleMode = 'eva' | 'kk';

export type SeasonalFairRibbonKind = 'sunbeam' | 'blue' | 'red' | 'white';

export type SeasonalFairCategory = 'crop' | 'wool' | 'livestock';

export interface SeasonalFairEntry {
  id: string;
  seasonKey: string;
  season: Season;
  year: number;
  productId: ProductId | 'sunbeam_sample';
  productName: string;
  category: SeasonalFairCategory;
  mode: PlayStyleMode;
  ribbon: SeasonalFairRibbonKind;
  ribbonTitle: string;
  score: number;
  qualityScore: number;
  careScore: number;
  craftTierScore: number;
  rewardCoins: number;
  rewardXp: number;
  judgeNote: string;
  enteredAt: number;
}

export type RodeoEventId = 'barrel_racing' | 'show_jumping' | 'pole_bending';
export type RodeoBuckleTier = 'bronze' | 'silver' | 'emerald' | 'turquoise' | 'gold' | 'grand';

export interface RodeoBuckleSpec {
  id: string;
  title: string;
  eventLabel: string;
  tier: RodeoBuckleTier;
  description: string;
  rewardCoins: number;
  rewardXp: number;
}

export interface RodeoRunRecord {
  id: string;
  eventId: RodeoEventId;
  eventName: string;
  horseName: string;
  score: number;
  medal: 'gold' | 'silver' | 'bronze';
  dayLabel: string;
  rewardCoins: number;
}

export type BullRideDifficulty = 'gentle' | 'rowdy' | 'thunder';

export interface BullRideRecord {
  id: string;
  bullName: string;
  difficulty: BullRideDifficulty;
  survivedSeconds: number;
  accuracyPct: number;
  score: number;
  completed8Sec: boolean;
  medal: 'gold' | 'silver' | 'bronze';
  dayLabel: string;
  rewardCoins: number;
}

export interface MarketListing {
  productId: ProductId;
  price: number;
  basePrice: number;
  trend: 'high' | 'steady' | 'low';
  reason: string;
  supplyLevel: number; // 1 (Almost Gone) to 5 (Overflowing Shelves)
  demandLevel: number; // 1 (Few Shoppers) to 5 (Big Line of Shoppers)
  soldToday: number;   // Units the farmer sold today (raises local supply!)
}

export interface SaleLesson {
  id: number;
  productId: ProductId;
  productName: string;
  quantity: number;
  unitPrice: number;
  basePrice: number;
  earned: number;
  deltaVsBase: number;
  supplyBefore: number;
  supplyAfter: number;
  demandLevel: number;
  newPriceAfter: number;
  headline: string;
  explanation: string;
  isSmartSale: boolean;
  bonusXp: number;
}

export interface DailyReport {
  day: number;
  season: Season;
  year: number;
  weather: Weather;
  seasonChanged: boolean;
  cropsMatured: number;
  cropsWithered: number;
  cropsThirsty?: number;
  cropsNibbledByCrows?: number;
  scarecrowsNeeded?: number;
  animalsSickCount?: number;
  sickAnimalNames?: string[];
  autoWateredBy: 'rain' | 'sprinklers' | null;
  produceReady: string[];
  babiesGrownUp?: string[];
  patienceBonusCoins?: number;
  patienceStreak?: number;
  tip: string;
}

export interface FarmStats {
  totalEarned: number;
  totalSpent: number;
  cropsHarvested: number;
  animalGoodsCollected: number;
  happyAnimalDays: number;
  cropsRotatedCount: number;
  daysPlayed: number;
  animalsHealed?: number;
  dailyTodosCompleted?: number;
  smartSalesCount?: number;
  firstPlacePrizes?: number;
  brushesCrafted?: number;
  manureSoilMade?: number;
  babiesBorn?: number;
  rodeoRunsCompleted?: number;
  yarnSpunCount?: number;
  woolGoodsKnitted?: number;
  bullRidesCompleted?: number;
}

export type FarmerAvatarId =
  | 'sunflower'
  | 'barn'
  | 'tractor'
  | 'chick'
  | 'strawberry'
  | 'cow'
  | 'pig'
  | 'sheep'
  | 'horse'
  | 'duck'
  | 'owl'
  | 'dog'
  | 'goat'
  | 'pumpkin'
  | 'carrot';

export const FARMER_AVATAR_IDS: readonly FarmerAvatarId[] = [
  'sunflower',
  'barn',
  'tractor',
  'chick',
  'strawberry',
  'cow',
  'pig',
  'sheep',
  'horse',
  'duck',
  'owl',
  'dog',
  'goat',
  'pumpkin',
  'carrot',
] as const;

export type FarmerSkinTone = 'porcelain' | 'peach' | 'warm' | 'tan' | 'brown' | 'deep';
export type FarmerBodyBuild = 'petite' | 'classic' | 'sturdy';
export type FarmerHairStyle =
  | 'short'
  | 'curly'
  | 'pigtails'
  | 'ponytail'
  | 'braids'
  | 'afro'
  | 'bob'
  | 'spiky'
  | 'longWavy'
  | 'spaceBuns'
  | 'sidePart'
  | 'bald';
export type FarmerHairColor =
  | 'espresso'
  | 'chestnut'
  | 'honey'
  | 'blonde'
  | 'ginger'
  | 'auburn'
  | 'black'
  | 'silver'
  | 'rosePink'
  | 'skyBlue';
export type FarmerFaceStyle =
  | 'smile'
  | 'cheerful'
  | 'rosy'
  | 'freckles'
  | 'glasses'
  | 'sunglasses'
  | 'wink'
  | 'starry'
  | 'mustache'
  | 'blushSmile';
export type FarmerOutfitStyle =
  | 'overalls'
  | 'plaidOveralls'
  | 'farmDress'
  | 'barnJacket'
  | 'ranchVest'
  | 'cowboyFringe'
  | 'cowgirlSkirt'
  | 'sheriffDuster'
  | 'rodeoChaps'
  | 'harvestUniform'
  | 'mechanicGear'
  | 'vetScrubs'
  | 'irrigationGear'
  | 'marketApron'
  | 'shearerGear'
  | 'beeKeeper'
  | 'gardenHoodie'
  | 'barnRaincoat'
  | 'fairChampion'
  | 'scarecrowPatch'
  | 'rodeoStar';
export type FarmerOutfitColor =
  | 'denim'
  | 'forest'
  | 'barnRed'
  | 'sunflower'
  | 'lavender'
  | 'berry'
  | 'teal'
  | 'slate'
  | 'coral'
  | 'gold'
  | 'mint'
  | 'sky';
export type FarmerHatStyle =
  | 'straw'
  | 'cowboy'
  | 'cowgirlPink'
  | 'cowboyBlack'
  | 'sunbonnet'
  | 'cap'
  | 'flowerCrown'
  | 'safariHat'
  | 'hardHat'
  | 'vetCap'
  | 'bandana'
  | 'beanie'
  | 'beekeeperVeil'
  | 'championCrown'
  | 'beret'
  | 'bucketHat'
  | 'visor'
  | 'none';
export type FarmerBootsStyle =
  | 'mudBoots'
  | 'cowboyBoots'
  | 'pinkCowboyBoots'
  | 'blackCowboyBoots'
  | 'rainBoots'
  | 'workBoots'
  | 'tealRainBoots'
  | 'goldSpurs'
  | 'farmSneakers'
  | 'berryWellies';
export type FarmerGearId =
  | 'none'
  | 'basket'
  | 'wateringCan'
  | 'wrench'
  | 'stethoscope'
  | 'shears'
  | 'crate'
  | 'pitchfork'
  | 'lantern'
  | 'guitar'
  | 'lasso'
  | 'honeyJar'
  | 'carrotBunch'
  | 'camera'
  | 'pieBasket'
  | 'trophy';

export interface CustomFarmerAvatar {
  skinTone: FarmerSkinTone;
  bodyBuild: FarmerBodyBuild;
  hairStyle: FarmerHairStyle;
  hairColor: FarmerHairColor;
  faceStyle: FarmerFaceStyle;
  outfitStyle: FarmerOutfitStyle;
  outfitColor: FarmerOutfitColor;
  hatStyle: FarmerHatStyle;
  bootsStyle: FarmerBootsStyle;
  gear?: FarmerGearId;
}

export interface FarmerProfile {
  id: string;
  farmerName: string;
  farmName: string;
  avatarId: FarmerAvatarId;
  customFarmer?: CustomFarmerAvatar;
  isGuest?: boolean;
}

export interface SavedProfileSummary {
  id: string;
  farmerName: string;
  farmName: string;
  avatarId: FarmerProfile['avatarId'];
  customFarmer?: CustomFarmerAvatar;
  season: Season;
  day: number;
  year: number;
  level: number;
  coins: number;
  lastPlayedAt: number;
}

export interface LeaderboardEntry {
  id: string;
  farmerName: string;
  farmName: string;
  avatarId: FarmerProfile['avatarId'];
  score: number;
  cropsHarvested: number;
  machinesUnlocked: number;
  animalsOwned: number;
  dayLabel: string;
  isPlayer?: boolean;
  isNeighbor?: boolean;
}

export interface FarmAssistantState {
  tier: 0 | 1 | 2;
  name: string;
  avatar: CustomFarmerAvatar;
}

export type FarmWorkerId =
  | 'field_hand'
  | 'market_helper'
  | 'irrigation_tech'
  | 'farm_vet'
  | 'shearer_farrier'
  | 'equipment_operator';

export interface FarmWorkerProfile {
  name: string;
  avatar: CustomFarmerAvatar;
}

export type WorkerZoneId = 'fields' | 'barnyard' | 'market';

export interface WorkerRoleStaffing {
  workerId: FarmWorkerId;
  zone: WorkerZoneId;
  zoneLabel: string;
  hired: number;
  needed: number;
  missing: number;
  capacityPerWorker: number;
  capacityUnit: string;
  currentLoad: number;
  sizeSummary: string;
  nextHireCost: number;
  roster: FarmWorkerProfile[];
}

export interface FarmStaffingOverview {
  fieldCount: number;
  plotCount: number;
  unlockedPens: number;
  totalAnimals: number;
  groomableAnimals: number;
  totalHiredSpecialists: number;
  totalNeededSpecialists: number;
  totalMissingSpecialists: number;
  roles: Record<FarmWorkerId, WorkerRoleStaffing>;
  missingRoles: WorkerRoleStaffing[];
}

export interface FarmWorkerSpec {
  id: FarmWorkerId;
  title: string;
  roleLabel: string;
  unlockLevel: number;
  cost: number;
  summary: string;
  benefitLabel: string;
  actionLabel: string;
  accentHex: string;
}

export type FarmDayPhase = 'morning' | 'afternoon' | 'night';

export interface FarmState {
  profile: FarmerProfile;
  day: number; // 1..7 per season
  dayStartedAt: number; // Unix timestamp (ms) when the current 4-hour farm day started
  season: Season;
  year: number;
  weather: Weather;
  tomorrowWeather: Weather;
  coins: number;
  xp: number;
  level: number;
  compostBags: number; // Rich Compost Soil made from shoveled horse manure!
  pigBristles: number; // Groomed from pigs to craft handmade horse brushes!
  horseBrushes: number; // Crafted from pig bristles — required to brush horses!
  horseManure: number; // Shoveled from the horse barnyard to make free compost soil!
  scarecrows?: number; // Field scarecrows purchased to protect crops from hungry crows (1 per 4 planted plots)
  selectedTool: ToolId;
  selectedCrop: CropId;
  plots: PlotState[];
  animals: Record<AnimalType, AnimalPenState>;
  barn: Record<ProductId, number>;
  machinery: Record<MachineryId, boolean>;
  machineryTiers?: Partial<Record<MachineryId, number>>; // 1 = Row-wide starter machine, 2 = Whole-Field Pro upgrade
  market: Record<ProductId, MarketListing>;
  stats: FarmStats;
  claimedFairRibbons?: string[];
  fairJudgingHistory?: FairJudgingResult[];
  lastFairJudgedDayKey?: string;
  claimedDailyTodoDayKey?: string;
  claimedDailyTodoIds?: string[];
  dailyStarClaimedDayKey?: string;
  soldAtMarketDayKey?: string;
  nightTuckInDayKey?: string;
  nightFieldCheckDayKey?: string;
  nightForecastCheckedDayKey?: string;
  claimedPhaseBonusDayKey?: string;
  claimedPhaseBonuses?: FarmDayPhase[];
  patienceStreak?: number; // Consecutive natural 4-hour sunrises waited patiently!
  rodeoBuckles?: string[]; // Earned Western Championship Rodeo Buckles!
  rodeoBestScores?: Partial<Record<RodeoEventId, number>>;
  rodeoGoldWins?: number;
  rodeoRunsTodayCount?: number;
  rodeoRunsDayKey?: string;
  rodeoHistory?: RodeoRunRecord[];
  bullRideBuckles?: string[];
  bullRideBestScore?: number;
  bullRideBestSeconds?: number;
  bullRidePursesToday?: number;
  bullRidePursesDayKey?: string;
  bullRideHistory?: BullRideRecord[];
  playStyleMode?: PlayStyleMode;
  seasonalFairEntries?: SeasonalFairEntry[];
  farmAssistant?: FarmAssistantState;
  hiredWorkers?: Partial<Record<FarmWorkerId, boolean>>;
  workerProfiles?: Partial<Record<FarmWorkerId, FarmWorkerProfile>>;
  workerCounts?: Partial<Record<FarmWorkerId, number>>;
  workerRosters?: Partial<Record<FarmWorkerId, FarmWorkerProfile[]>>;
  tutorialActive: boolean;
  tutorialStep: number; // 0..7 active, 8 completed
  lastReport: DailyReport | null;
}

export interface CanvasEffectEvent {
  id: number;
  type: 'till' | 'plant' | 'water' | 'compost' | 'harvest' | 'animal' | 'tractor' | 'sprinkler' | 'harvester';
  plotIndex?: number;
  row?: number;
  animalType?: AnimalType;
  label?: string;
  color?: string;
}

export interface CoFarmerFarmSnapshot {
  profile: FarmerProfile;
  season: Season;
  day: number;
  year: number;
  weather: Weather;
  level: number;
  plots: PlotState[];
  animals: Record<AnimalType, AnimalPenState>;
  machinery: Record<MachineryId, boolean>;
  machineryTiers?: Partial<Record<MachineryId, number>>;
  barn: Record<ProductId, number>;
  scarecrows?: number;
  farmAssistant?: FarmAssistantState;
}

export interface CoFarmerFarmShowcase {
  farmKey: string;
  ownerId: string;
  profileId: string;
  coFarmerCode: string;
  farmerName: string;
  farmName: string;
  avatarId: FarmerProfile['avatarId'];
  season: Season;
  day: number;
  year: number;
  weather: Weather;
  level: number;
  score: number;
  cropsHarvested: number;
  machinesUnlocked: number;
  animalsOwned: number;
  dayLabel: string;
  farmSnapshot: CoFarmerFarmSnapshot;
  updatedAtMs: number;
}

export interface RawCoFarmerLinkDoc {
  linkId: string;
  memberFarmKeys: [string, string];
  memberOwnerIds: [string, string];
  initiatorOwnerId: string;
  initiatorFarmKey: string;
  memberAFarmKey: string;
  memberAOwnerId: string;
  memberAProfileId: string;
  memberAFarmerName: string;
  memberAFarmName: string;
  memberAAvatarId: FarmerProfile['avatarId'];
  memberACode: string;
  memberBFarmKey: string;
  memberBOwnerId: string;
  memberBProfileId: string;
  memberBFarmerName: string;
  memberBFarmName: string;
  memberBAvatarId: FarmerProfile['avatarId'];
  memberBCode: string;
  status: 'active';
}

export interface CoFarmerLinkRecord {
  linkId: string;
  memberFarmKeys: [string, string];
  memberOwnerIds: [string, string];
  initiatorOwnerId: string;
  initiatorFarmKey: string;
  coFarmerFarmKey: string;
  coFarmerOwnerId: string;
  coFarmerProfileId: string;
  coFarmerCode: string;
  coFarmerName: string;
  coFarmName: string;
  coFarmerAvatarId: FarmerProfile['avatarId'];
  status: 'active';
}

export type CoFarmerOfferKind = 'item' | 'coins';
export type CoFarmerRequestKind = 'item' | 'coins' | 'gift';
export type CoFarmerTradeStatus =
  | 'pending'
  | 'accepted'
  | 'completed'
  | 'declined'
  | 'refunded'
  | 'cancelled';

export interface CoFarmerTradeRecord {
  tradeId: string;
  memberFarmKeys: [string, string];
  memberOwnerIds: [string, string];
  fromFarmKey: string;
  fromOwnerId: string;
  toFarmKey: string;
  toOwnerId: string;
  fromFarmerName: string;
  fromFarmName: string;
  toFarmerName: string;
  toFarmName: string;
  offerKind: CoFarmerOfferKind;
  offerItemId: ProductId | 'none';
  offerQty: number;
  requestKind: CoFarmerRequestKind;
  requestItemId: ProductId | 'none';
  requestQty: number;
  status: CoFarmerTradeStatus;
  senderSettled: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export type CoFarmerGiftType = 'heirloom_seeds' | 'animal_treats' | 'knitted_scarf';
export type CoFarmerGiftStatus = 'unopened' | 'claimed';

export interface CoFarmerGiftRecord {
  giftId: string;
  memberFarmKeys: [string, string];
  memberOwnerIds: [string, string];
  fromFarmKey: string;
  fromOwnerId: string;
  toFarmKey: string;
  toOwnerId: string;
  fromFarmerName: string;
  fromFarmName: string;
  giftType: CoFarmerGiftType;
  dayKey: string;
  status: CoFarmerGiftStatus;
  createdAtMs: number;
  updatedAtMs: number;
}


