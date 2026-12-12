import {
  AnimalSpec,
  AnimalType,
  CraftedWoolProductId,
  CropId,
  CropSpec,
  FarmWorkerId,
  FarmWorkerProfile,
  FarmWorkerSpec,
  LeaderboardEntry,
  MachineryId,
  MachinerySpec,
  PenUpgradeTierSpec,
  ProductId,
  ProductMeta,
  Season,
  ToolId,
  WoolCraftRecipe,
} from './types';

export const DAYS_PER_SEASON = 7;
export const FARM_DAY_DURATION_HOURS = 4;
export const FARM_DAY_DURATION_MS = FARM_DAY_DURATION_HOURS * 60 * 60 * 1000;
export const FARM_PHASE_DURATION_MS = Math.floor(FARM_DAY_DURATION_MS / 3); // 1h 20m per shift: Morning, Afternoon, Night
export const SCREEN_BREAK_MIN_AWAY_MS = 15 * 60 * 1000; // 15+ minutes away earns a Rested Screen-Break Bonus!
export const ANIMAL_CLEAN_DURATION_MS = 30 * 60 * 1000; // Animals stay sparkling clean for 30 real-world minutes!

export const OFFLINE_FARM_QUESTS: string[] = [
  'Drink a cool glass of water and stretch your arms up tall like a blooming sunflower!',
  'Read a favorite book or story while your crops soak up the sunshine.',
  'Step outside or look out a window and spot a bird, a cloud shape, or an interesting leaf.',
  'Help someone at home tidy up one cozy corner or put a few things away.',
  'Draw your favorite Meadowfarm horse, swimming duck, or baby animal on real paper!',
  'Grab a crunchy healthy snack (like an apple or carrot) and give someone at home a hug.',
  'Play an active game, jump around, or dance to a happy song away from screens!',
  'Rest your eyes, take 5 slow cozy breaths, and check back when the next farm shift begins.',
];

export const FIELD_COUNT = 3;
export const MAX_FIELD_COUNT = 12;
export const FIELD_ROWS = 4;
export const FIELD_COLS = 4;
export const PLOTS_PER_FIELD = FIELD_ROWS * FIELD_COLS;
export const TOTAL_PLOTS = FIELD_COUNT * PLOTS_PER_FIELD;

export const SCARECROW_COST = 45;
export const SCARECROW_COVERAGE_PLOTS = 4; // 1 Scarecrow guards up to 4 planted crop plots from hungry crows!
export const MAX_SCARECROWS = (MAX_FIELD_COUNT * PLOTS_PER_FIELD) / SCARECROW_COVERAGE_PLOTS;

export const SEASONS_ORDER: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const SEASON_INFO: Record<
  Season,
  {
    tempF: string;
    skyTop: string;
    skyBottom: string;
    meadowColor: string;
    meadowLight: string;
    description: string;
  }
> = {
  Spring: {
    tempF: '58°F',
    skyTop: '#7EC4E0',
    skyBottom: '#E9F4DF',
    meadowColor: '#69A34E',
    meadowLight: '#82B95F',
    description: 'Mild temperatures and gentle rain showers help seedlings sprout fast.',
  },
  Summer: {
    tempF: '82°F',
    skyTop: '#56ACE0',
    skyBottom: '#F7E7BE',
    meadowColor: '#5B9A40',
    meadowLight: '#76B24E',
    description: 'Long sunny days grow sweet corn, juicy tomatoes, and golden hay.',
  },
  Autumn: {
    tempF: '56°F',
    skyTop: '#8EB3C9',
    skyBottom: '#F5DAB3',
    meadowColor: '#8B9A46',
    meadowLight: '#B49B4E',
    description: 'Crisp harvest days for pumpkins, carrots, and winter wheat before frost.',
  },
  Winter: {
    tempF: '30°F',
    skyTop: '#95B1C7',
    skyBottom: '#E5EEF5',
    meadowColor: '#DCE6EC',
    meadowLight: '#EDF3F7',
    description: 'Frozen ground rests outdoors. Care for warm barn animals, grow hardy kale, or use a Greenhouse!',
  },
};

export const CROPS: Record<CropId, CropSpec> = {
  peas: {
    id: 'peas',
    name: 'Sweet Peas',
    seasons: ['Spring', 'Autumn'],
    growthDays: 2,
    seedCost: 5,
    baseSellPrice: 16,
    yieldPerPlot: 2,
    soilFamily: 'legume',
    nitrogenDelta: 22,
    xpPerHarvest: 14,
    farmFact: 'Peas are legumes! Their roots put natural nitrogen back into the soil to help future crops.',
    color: '#4D9B45',
    accentColor: '#98D96C',
  },
  lettuce: {
    id: 'lettuce',
    name: 'Crisp Lettuce',
    seasons: ['Spring'],
    growthDays: 2,
    seedCost: 6,
    baseSellPrice: 19,
    yieldPerPlot: 2,
    soilFamily: 'leafy',
    nitrogenDelta: -8,
    xpPerHarvest: 15,
    farmFact: 'Lettuce loves cool spring mornings and grows leafy heads quickly when kept watered.',
    color: '#6BBF4E',
    accentColor: '#C2EB8F',
  },
  strawberries: {
    id: 'strawberries',
    name: 'Strawberries',
    seasons: ['Spring', 'Summer'],
    growthDays: 3,
    seedCost: 12,
    baseSellPrice: 30,
    yieldPerPlot: 2,
    soilFamily: 'fruiting',
    nitrogenDelta: -12,
    xpPerHarvest: 22,
    farmFact: 'Bees pollinate white strawberry blossoms in spring so sweet red berries can form!',
    color: '#D93B3B',
    accentColor: '#FF8A80',
  },
  corn: {
    id: 'corn',
    name: 'Sweet Corn',
    seasons: ['Summer'],
    growthDays: 3,
    seedCost: 10,
    baseSellPrice: 26,
    yieldPerPlot: 2,
    soilFamily: 'grain',
    nitrogenDelta: -18,
    xpPerHarvest: 22,
    farmFact: 'Tall corn stalks use lots of soil nutrients, so farmers rotate corn with peas or clover!',
    color: '#EAB308',
    accentColor: '#FDE047',
  },
  tomatoes: {
    id: 'tomatoes',
    name: 'Heirloom Tomatoes',
    seasons: ['Summer'],
    growthDays: 3,
    seedCost: 12,
    baseSellPrice: 32,
    yieldPerPlot: 2,
    soilFamily: 'fruiting',
    nitrogenDelta: -14,
    xpPerHarvest: 24,
    farmFact: 'Tomatoes love warm summer sunshine and deep watering at their roots.',
    color: '#DC2626',
    accentColor: '#FCA5A5',
  },
  hay: {
    id: 'hay',
    name: 'Alfalfa Hay',
    seasons: ['Spring', 'Summer', 'Autumn'],
    growthDays: 2,
    seedCost: 4,
    baseSellPrice: 12,
    yieldPerPlot: 3,
    soilFamily: 'legume',
    nitrogenDelta: 15,
    xpPerHarvest: 12,
    farmFact: 'Growing your own Hay feeds your Cows and Sheep for free and enriches your fields!',
    color: '#C8A24A',
    accentColor: '#EAD07A',
    isAnimalFeed: true,
  },
  pumpkins: {
    id: 'pumpkins',
    name: 'Autumn Pumpkins',
    seasons: ['Autumn'],
    growthDays: 3,
    seedCost: 14,
    baseSellPrice: 40,
    yieldPerPlot: 2,
    soilFamily: 'fruiting',
    nitrogenDelta: -16,
    xpPerHarvest: 28,
    farmFact: 'Pumpkins grow on long leafy vines and are favorite sellers at Autumn harvest markets.',
    color: '#EA580C',
    accentColor: '#FDBA74',
  },
  carrots: {
    id: 'carrots',
    name: 'Sweet Carrots',
    seasons: ['Spring', 'Autumn'],
    growthDays: 2,
    seedCost: 7,
    baseSellPrice: 21,
    yieldPerPlot: 2,
    soilFamily: 'root',
    nitrogenDelta: -10,
    xpPerHarvest: 16,
    farmFact: 'Carrots are root vegetables! Loose, well-tilled soil helps them grow long and straight.',
    color: '#F97316',
    accentColor: '#4D9B45',
  },
  wheat: {
    id: 'wheat',
    name: 'Golden Wheat',
    seasons: ['Summer', 'Autumn'],
    growthDays: 2,
    seedCost: 5,
    baseSellPrice: 14,
    yieldPerPlot: 3,
    soilFamily: 'grain',
    nitrogenDelta: -12,
    xpPerHarvest: 14,
    farmFact: 'Wheat grain feeds hungry chickens and can be milled into flour for baking bread.',
    color: '#D99B26',
    accentColor: '#F7D774',
    isAnimalFeed: true,
  },
  kale: {
    id: 'kale',
    name: 'Frost-Hardy Kale',
    seasons: ['Autumn', 'Winter'],
    growthDays: 2,
    seedCost: 8,
    baseSellPrice: 24,
    yieldPerPlot: 2,
    soilFamily: 'leafy',
    nitrogenDelta: -8,
    xpPerHarvest: 18,
    farmFact: 'Winter Kale actually tastes sweeter after a light frost because the plant makes natural sugars!',
    color: '#2F6F4E',
    accentColor: '#6EE7B7',
    winterHardy: true,
  },
};

export const CROP_LIST: CropSpec[] = Object.values(CROPS);

export const PRODUCTS: Record<ProductId, ProductMeta> = {
  peas: { id: 'peas', name: 'Sweet Peas', baseSellPrice: 16, category: 'crop', color: '#4D9B45', unitLabel: 'basket' },
  lettuce: { id: 'lettuce', name: 'Crisp Lettuce', baseSellPrice: 19, category: 'crop', color: '#6BBF4E', unitLabel: 'head' },
  strawberries: { id: 'strawberries', name: 'Strawberries', baseSellPrice: 30, category: 'crop', color: '#D93B3B', unitLabel: 'pint' },
  corn: { id: 'corn', name: 'Sweet Corn', baseSellPrice: 26, category: 'crop', color: '#EAB308', unitLabel: 'crate' },
  tomatoes: { id: 'tomatoes', name: 'Heirloom Tomatoes', baseSellPrice: 32, category: 'crop', color: '#DC2626', unitLabel: 'basket' },
  hay: { id: 'hay', name: 'Alfalfa Hay', baseSellPrice: 12, category: 'crop', color: '#C8A24A', unitLabel: 'bale' },
  pumpkins: { id: 'pumpkins', name: 'Autumn Pumpkins', baseSellPrice: 40, category: 'crop', color: '#EA580C', unitLabel: 'pumpkin' },
  carrots: { id: 'carrots', name: 'Sweet Carrots', baseSellPrice: 21, category: 'crop', color: '#F97316', unitLabel: 'bunch' },
  wheat: { id: 'wheat', name: 'Golden Wheat', baseSellPrice: 14, category: 'crop', color: '#D99B26', unitLabel: 'sheaf' },
  kale: { id: 'kale', name: 'Frost-Hardy Kale', baseSellPrice: 24, category: 'crop', color: '#2F6F4E', unitLabel: 'bunch' },
  eggs: { id: 'eggs', name: 'Farm Fresh Eggs', baseSellPrice: 20, category: 'animal', color: '#D97706', unitLabel: 'carton' },
  duckEggs: { id: 'duckEggs', name: 'Fresh Duck Eggs', baseSellPrice: 26, category: 'animal', color: '#0284C7', unitLabel: 'carton' },
  milk: { id: 'milk', name: 'Fresh Cow Milk', baseSellPrice: 36, category: 'animal', color: '#3B82F6', unitLabel: 'jug' },
  goatMilk: { id: 'goatMilk', name: 'Fresh Goat Milk', baseSellPrice: 32, category: 'animal', color: '#10B981', unitLabel: 'bottle' },
  wool: { id: 'wool', name: 'Soft Merino Wool', baseSellPrice: 50, category: 'animal', color: '#8B5CF6', unitLabel: 'fleece' },
  horseRides: { id: 'horseRides', name: 'Meadow Trail Rides', baseSellPrice: 48, category: 'animal', color: '#B45309', unitLabel: 'pass' },
  yarn: { id: 'yarn', name: 'Spun Wool Yarn', baseSellPrice: 34, category: 'crafted', color: '#9333EA', unitLabel: 'skein' },
  blanket: { id: 'blanket', name: 'Cozy Wool Blanket', baseSellPrice: 102, category: 'crafted', color: '#B45309', unitLabel: 'blanket' },
  sweater: { id: 'sweater', name: 'Autumn Knit Sweater', baseSellPrice: 118, category: 'crafted', color: '#C2410C', unitLabel: 'sweater' },
  socks: { id: 'socks', name: 'Warm Fall Socks', baseSellPrice: 58, category: 'crafted', color: '#D97706', unitLabel: 'pair' },
  winterHat: { id: 'winterHat', name: 'Knit Winter Hat', baseSellPrice: 60, category: 'crafted', color: '#0284C7', unitLabel: 'hat' },
  scarf: { id: 'scarf', name: 'Cozy Winter Scarf', baseSellPrice: 64, category: 'crafted', color: '#DC2626', unitLabel: 'scarf' },
  gloves: { id: 'gloves', name: 'Knit Winter Gloves', baseSellPrice: 58, category: 'crafted', color: '#2563EB', unitLabel: 'pair' },
};

export const CRAFTED_WOOL_PRODUCT_ORDER: CraftedWoolProductId[] = [
  'yarn',
  'blanket',
  'sweater',
  'socks',
  'winterHat',
  'scarf',
  'gloves',
];

export const WOOL_CRAFT_RECIPES: WoolCraftRecipe[] = [
  {
    id: 'yarn',
    name: 'Spin Wool into Yarn',
    shortName: 'Yarn',
    description: 'Twist 1 Soft Merino Wool fleece on the spinning wheel into 2 skeins of colorful Spun Wool Yarn!',
    inputProduct: 'wool',
    inputQty: 1,
    outputQty: 2,
    seasons: 'all',
    xpReward: 12,
  },
  {
    id: 'blanket',
    name: 'Cozy Wool Blanket',
    shortName: 'Blanket',
    description: 'Weave 2 skeins of Spun Wool Yarn into a warm, heirloom farmhouse blanket — craftable in any season!',
    inputProduct: 'yarn',
    inputQty: 2,
    outputQty: 1,
    seasons: 'all',
    xpReward: 24,
  },
  {
    id: 'sweater',
    name: 'Autumn Knit Sweater',
    shortName: 'Sweater',
    description: 'Fall specialty! Knit 2 skeins of Yarn into a chunky autumn sweater that shoppers adore in crisp Fall weather.',
    inputProduct: 'yarn',
    inputQty: 2,
    outputQty: 1,
    seasons: ['Autumn'],
    xpReward: 28,
  },
  {
    id: 'socks',
    name: 'Warm Fall Socks',
    shortName: 'Socks',
    description: 'Fall specialty! Knit 1 skein of Yarn into toasty patterned wool socks for brisk Autumn mornings.',
    inputProduct: 'yarn',
    inputQty: 1,
    outputQty: 1,
    seasons: ['Autumn'],
    xpReward: 18,
  },
  {
    id: 'winterHat',
    name: 'Knit Winter Hat',
    shortName: 'Winter Hat',
    description: 'Winter specialty! Knit 1 skein of Yarn into a fluffy pom-pom winter beanie for snowy days.',
    inputProduct: 'yarn',
    inputQty: 1,
    outputQty: 1,
    seasons: ['Winter'],
    xpReward: 20,
  },
  {
    id: 'scarf',
    name: 'Cozy Winter Scarf',
    shortName: 'Scarf',
    description: 'Winter specialty! Knit 1 skein of Yarn into a long, soft striped scarf to keep neighbors warm.',
    inputProduct: 'yarn',
    inputQty: 1,
    outputQty: 1,
    seasons: ['Winter'],
    xpReward: 22,
  },
  {
    id: 'gloves',
    name: 'Knit Winter Gloves',
    shortName: 'Gloves',
    description: 'Winter specialty! Knit 1 skein of Yarn into warm woolen gloves perfect for snowball season.',
    inputProduct: 'yarn',
    inputQty: 1,
    outputQty: 1,
    seasons: ['Winter'],
    xpReward: 20,
  },
];

export const WOOL_CRAFT_RECIPE_MAP: Record<CraftedWoolProductId, WoolCraftRecipe> = WOOL_CRAFT_RECIPES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<CraftedWoolProductId, WoolCraftRecipe>
);

export const ANIMAL_ORDER: AnimalType[] = [
  'chickens',
  'ducks',
  'cows',
  'goats',
  'pigs',
  'sheep',
  'horses',
  'bulls',
  'sheepdog',
  'owls',
];

export const BULL_NAMES = [
  'Thunder', 'Brutus', 'Buckshot', 'Canyon',
  'Maverick', 'Copper', 'Bandit', 'Diesel',
  'Tornado', 'Blaze', 'Rooster', 'Titan',
];

export const COW_NAMES = [
  'Daisy', 'Clover', 'Buttercup', 'Maple',
  'Bessie', 'Marigold', 'Honeybell', 'Gingersnap',
  'Poppy', 'Cinnamon', 'Lulu', 'Meadow',
];

export const HEN_NAMES = [
  'Penny', 'Rosie', 'Sunny', 'Pepper', 'Hazel', 'Clucky',
  'Ginger', 'Peaches', 'Daffodil', 'Biscuit', 'Olive', 'Mabel',
  'Clementine', 'Ruby', 'Butterscotch', 'Nelly',
];

export const GOAT_NAMES = [
  'Nutmeg', 'Willow', 'Pip', 'Juniper',
  'Mochi', 'Sage', 'Bramble', 'Acorn',
  'Tansy', 'Pebble', 'Fig', 'Sprig',
];

export const SHEEP_NAMES = [
  'Cloud', 'Woolly', 'Cotton', 'Fleece',
  'Marshmallow', 'Flurry', 'Puff', 'Snowdrop',
  'Loom', 'Baa-rbara', 'Downy', 'Whisper',
];

export const HORSE_NAMES = [
  'Chestnut', 'Starlight', 'Biscuit', 'Meadow',
  'Amber', 'Willowwind', 'Copper', 'Sundance',
  'Brandy', 'Comet', 'Dapple', 'Harvest',
];

export const PIG_NAMES = [
  'Wilbur', 'Truffle', 'Bramble', 'Rosie',
  'Pudding', 'Acorn', 'Oinkers', 'Peaches',
  'Noodle', 'Pickles', 'Barnaby', 'Clover',
];

export const SHEEPDOG_NAMES = [
  'Barnaby', 'Scout', 'Shep', 'Lassie',
  'Baxter', 'Tessa', 'Ranger', 'Pippin',
];

export const DUCK_NAMES = [
  'Puddles', 'Quackers', 'Sunnybill', 'Waddles',
  'Pebble', 'Daisyduck', 'Splash', 'Buttercup',
  'Mallory', 'Ripples', 'Lilypad', 'Ducky',
];

export const OWL_NAMES = [
  'Hootie', 'Barnaby Owl', 'Moonbeam', 'Willowwing',
  'Starlight', 'Acorn', 'Bramble', 'Feather',
  'Rafter', 'Twilight', 'Clover', 'Pip',
];

export interface BabyAnimalSpec {
  singular: string;
  plural: string;
  actionLabel: string;
  careVerb: string;
  soundPhrase: string;
  growthDays: number;
  minParents: number;
  parentHint: string;
  names: string[];
  fact: string;
}

export const BABY_ANIMAL_SPECS: Record<AnimalType, BabyAnimalSpec> = {
  chickens: {
    singular: 'Chick',
    plural: 'Chicks',
    actionLabel: 'Hatch a Baby Chick',
    careVerb: 'Feed Chick Crumble',
    soundPhrase: 'Peep! Peep!',
    growthDays: 2,
    minParents: 1,
    parentHint: 'Needs 1 healthy Hen (with Sunny the Rooster keeping watch!)',
    names: ['Peep', 'Butterball', 'Sunny Jr.', 'Dandelion', 'Nugget', 'Goldie', 'Pip', 'Clover'],
    fact: 'Mother hens keep eggs warm and cozy until fluffy yellow baby chicks hatch and chirp "Peep! Peep!"',
  },
  cows: {
    singular: 'Calf',
    plural: 'Calves',
    actionLabel: 'Welcome a Baby Calf',
    careVerb: 'Bottle-Feed Milk',
    soundPhrase: 'Little moo!',
    growthDays: 2,
    minParents: 1,
    parentHint: 'Needs 1 healthy Cow (female) + 1 healthy Bull (male) in the separate Bull Pen!',
    names: ['Blossom', 'Moo-Bean', 'Patches', 'Dottie', 'Clover Jr.', 'Pebble', 'Sweetpea'],
    fact: 'Cows are female and bulls are male! Farmers keep them in separate pens because of a bull\'s bold temperament, and pair a cow and a bull to welcome a baby calf.',
  },
  goats: {
    singular: 'Kid',
    plural: 'Kids',
    actionLabel: 'Welcome a Baby Kid',
    careVerb: 'Bottle-Feed Milk',
    soundPhrase: 'Tiny meeh!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Goats in the Goat Barn',
    names: ['Pipkin', 'Skippy', 'Acorn', 'Sprig', 'Tumble', 'Bramble Jr.', 'Nibbles'],
    fact: 'Baby goats are called kids! They love bouncing, hopping, and playing tag in the sunny pasture.',
  },
  sheep: {
    singular: 'Lamb',
    plural: 'Lambs',
    actionLabel: 'Welcome a Baby Lamb',
    careVerb: 'Bottle-Feed Milk',
    soundPhrase: 'Sweet baa!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Sheep in the Wool Barn',
    names: ['Cloudlet', 'Cottonball', 'Marshmallow', 'Snowdrop', 'Flurry', 'Wisp', 'Puff'],
    fact: 'Baby lambs know their mother by her gentle "baa" and snuggle into soft woolly fleeces to nap!',
  },
  horses: {
    singular: 'Foal',
    plural: 'Foals',
    actionLabel: 'Welcome a Baby Foal',
    careVerb: 'Bottle-Feed & Brush',
    soundPhrase: 'Soft whinny!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Horses in the Barnyard',
    names: ['Starburst', 'Comet', 'Cinnamon', 'Breeze', 'Dandelion', 'Acorn', 'Meadow Jr.'],
    fact: 'Baby horses are called foals! Their extra-long legs help them trot right beside their mom across the meadow.',
  },
  pigs: {
    singular: 'Piglet',
    plural: 'Piglets',
    actionLabel: 'Welcome a Baby Piglet',
    careVerb: 'Share Apple Mush',
    soundPhrase: 'Wee oink!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Pigs in the Pig Barn',
    names: ['Oinklet', 'Peanut', 'Truffle Tot', 'Button', 'Sprout', 'Rosie Pip', 'Wiggles'],
    fact: 'Curious little piglets love wiggling their pink snouts, napping together in fresh straw, and squealing happily!',
  },
  sheepdog: {
    singular: 'Puppy',
    plural: 'Puppies',
    actionLabel: 'Welcome a Collie Puppy',
    careVerb: 'Puppy Biscuit & Cuddle',
    soundPhrase: 'Yip! Yip!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Sheepdogs in the Meadow',
    names: ['Scout Jr.', 'Paws', 'Biscuit', 'Wags', 'Clover Pup', 'Pebble', 'Dash'],
    fact: 'Border Collie puppies are super smart and playful — they start learning gentle herding games while still tiny!',
  },
  ducks: {
    singular: 'Duckling',
    plural: 'Ducklings',
    actionLabel: 'Hatch a Baby Duckling',
    careVerb: 'Share Pond Crumble',
    soundPhrase: 'Peep-quack!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Ducks at the Duck Pond',
    names: ['Pip', 'Splashlet', 'Ducky Jr.', 'Puddlepop', 'Sunny', 'Lily', 'Bubbles'],
    fact: 'Fluffy yellow ducklings can swim right behind their mother on the pond the very first day they hatch!',
  },
  owls: {
    singular: 'Owlet',
    plural: 'Owlets',
    actionLabel: 'Welcome a Baby Owlet',
    careVerb: 'Tuck Soft Straw & Treat',
    soundPhrase: 'Soft chirp-hoo!',
    growthDays: 2,
    minParents: 2,
    parentHint: 'Needs 2 healthy Barn Owls in the Owl Loft',
    names: ['Fluff', 'Pip-Hoo', 'Starlet', 'Downy', 'Pebble', 'Moondrop', 'Rafter Jr.'],
    fact: 'Baby barn owlets are covered in snowy white down feathers and grow up in cozy timber haylofts!',
  },
  bulls: {
    singular: 'Bull Calf',
    plural: 'Bull Calves',
    actionLabel: 'Welcome a Bull Calf',
    careVerb: 'Give Sweet Hay & Pat',
    soundPhrase: 'Snort-moo!',
    growthDays: 2,
    minParents: 1,
    parentHint: 'Needs 1 healthy Bull (male) + 1 healthy Cow (female) in the separate Dairy Cow Barn!',
    names: ['Mini Buck', 'Pebble', 'Sprout', 'Stubby', 'Rusty Jr.', 'Bouncer', 'Champ'],
    fact: 'Bulls are male cattle with strong, spirited temperaments, so they live in their own pen away from female dairy cows. Pairing a cow and a bull welcomes a sturdy baby bull calf!',
  },
};

export const ANIMAL_SPECS: Record<AnimalType, AnimalSpec> = {
  chickens: {
    type: 'chickens',
    name: 'Laying Hens',
    singular: 'Hen',
    unlockLevel: 1,
    unlockCost: 0,
    extraAnimalCost: 35,
    maxCount: 6,
    feedCrop: 'wheat',
    feedBagCost: 6,
    productId: 'eggs',
    productName: 'Fresh Eggs',
    daysPerProduce: 1,
    farmFact: 'Happy hens with clean bedding, fresh water, and wheat grain lay nutritious eggs every morning to sell at the Market!',
  },
  cows: {
    type: 'cows',
    name: 'Dairy Cows',
    singular: 'Cow',
    unlockLevel: 1,
    unlockCost: 110,
    extraAnimalCost: 85,
    maxCount: 4,
    feedCrop: 'hay',
    feedBagCost: 10,
    productId: 'milk',
    productName: 'Cow Milk',
    daysPerProduce: 1,
    farmFact: 'Dairy cows are female cattle that make fresh, creamy milk! Farmers keep them separate from male bulls because of temperament, and pair a cow and a bull to raise baby calves.',
  },
  goats: {
    type: 'goats',
    name: 'Dairy Goats',
    singular: 'Goat',
    unlockLevel: 1,
    unlockCost: 95,
    extraAnimalCost: 70,
    maxCount: 4,
    feedCrop: 'hay',
    feedBagCost: 8,
    productId: 'goatMilk',
    productName: 'Goat Milk',
    daysPerProduce: 1,
    farmFact: 'Playful dairy goats love clover and hay, and produce rich, gentle goat milk that families love at the farmers market!',
  },
  sheep: {
    type: 'sheep',
    name: 'Pasture Sheep',
    singular: 'Sheep',
    unlockLevel: 2,
    unlockCost: 160,
    extraAnimalCost: 100,
    maxCount: 4,
    feedCrop: 'hay',
    feedBagCost: 8,
    productId: 'wool',
    productName: 'Merino Wool',
    daysPerProduce: 2,
    farmFact: 'Gentle shearing gives sheep a cool haircut and provides warm, cozy wool for sweaters!',
  },
  horses: {
    type: 'horses',
    name: 'Meadow Horses',
    singular: 'Horse',
    unlockLevel: 2,
    unlockCost: 190,
    extraAnimalCost: 135,
    maxCount: 4,
    feedCrop: 'hay',
    feedBagCost: 12,
    productId: 'horseRides',
    productName: 'Trail Ride Passes',
    daysPerProduce: 1,
    farmFact: 'Brush horses using handmade pig-bristle brushes, and shovel their manure to make rich free compost soil for your fields!',
  },
  pigs: {
    type: 'pigs',
    name: 'Barn Pigs',
    singular: 'Pig',
    unlockLevel: 1,
    unlockCost: 130,
    extraAnimalCost: 75,
    maxCount: 4,
    feedCrop: 'wheat',
    feedBagCost: 8,
    productName: 'Pig Bristles (for Brushes)',
    daysPerProduce: 1,
    farmFact: 'Gentle grooming collects natural bristles from barn pigs so you can craft sturdy wooden horse brushes right on the farm!',
  },
  sheepdog: {
    type: 'sheepdog',
    name: 'Meadow Sheepdog',
    singular: 'Sheepdog',
    unlockLevel: 2,
    unlockCost: 150,
    extraAnimalCost: 95,
    maxCount: 2,
    feedCrop: 'wheat',
    feedBagCost: 7,
    productName: 'Flock Guardian',
    daysPerProduce: 1,
    farmFact: 'Smart Border Collie sheepdogs watch over your flock, keep sheep and pasture animals calm, and love playing fetch every day!',
  },
  ducks: {
    type: 'ducks',
    name: 'Pond Ducks',
    singular: 'Duck',
    unlockLevel: 1,
    unlockCost: 85,
    extraAnimalCost: 45,
    maxCount: 6,
    feedCrop: 'wheat',
    feedBagCost: 6,
    productId: 'duckEggs',
    productName: 'Fresh Duck Eggs',
    daysPerProduce: 1,
    farmFact: 'Farm ducks love splashing in a fresh meadow pond and lay rich, creamy duck eggs that bakers prize at the Farmers Market!',
  },
  owls: {
    type: 'owls',
    name: 'Barn Owls',
    singular: 'Barn Owl',
    unlockLevel: 1,
    unlockCost: 115,
    extraAnimalCost: 75,
    maxCount: 4,
    feedCrop: 'wheat',
    feedBagCost: 6,
    productName: 'Barn Guardian',
    daysPerProduce: 1,
    farmFact: 'Barn owls nest quietly in high barn rafters and keep haylofts and grain barns peaceful and pest-free for ALL your barn animals!',
  },
  bulls: {
    type: 'bulls',
    name: 'Rodeo Bulls',
    singular: 'Bull',
    unlockLevel: 1,
    unlockCost: 115,
    extraAnimalCost: 90,
    maxCount: 4,
    feedCrop: 'hay',
    feedBagCost: 12,
    productName: 'Bull Riding Challenge & Buckles',
    daysPerProduce: 1,
    farmFact: 'Bulls are male cattle kept in their own sturdy pen separate from female cows because of their strong, spirited temperament! Pair a bull and a cow to welcome baby calves, or enter the Bull Riding Arena.',
  },
};

export const PEN_UPGRADE_TIERS: Record<AnimalType, PenUpgradeTierSpec[]> = {
  chickens: [
    {
      tier: 0,
      name: 'Wooden Hen Coop',
      cost: 0,
      maxAdults: 6,
      maxBabies: 3,
      description: 'Cozy starter timber coop with 6 nesting boxes.',
    },
    {
      tier: 1,
      name: 'Painted Farmhouse Hen House',
      cost: 95,
      maxAdults: 9,
      maxBabies: 4,
      description: 'Bigger painted red-roof hen house with flower boxes — fits 9 hens & 4 chicks!',
    },
    {
      tier: 2,
      name: 'Grand Red-Roof Hen Manor',
      cost: 185,
      maxAdults: 12,
      maxBabies: 5,
      description: 'Two-story hen manor with cupola weathervane & sunny awning — fits 12 hens & 5 chicks!',
    },
    {
      tier: 3,
      name: 'Storybook Golden Meadow Coop',
      cost: 320,
      maxAdults: 16,
      maxBabies: 7,
      description: 'Stunning estate hen house with twin gables, bunting & porch — fits 16 hens & 7 chicks!',
    },
  ],
  cows: [
    {
      tier: 0,
      name: 'Timber Dairy Shed',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Starter pasture shelter for up to 4 dairy cows.',
    },
    {
      tier: 1,
      name: 'Red Timber Dairy Barn',
      cost: 120,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Classic red barn with white X-trim doors & hayloft — fits 6 cows & 4 calves!',
    },
    {
      tier: 2,
      name: 'Grand Gambrel Dairy Barn',
      cost: 220,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Spacious gambrel barn with attached silo & cupola — fits 8 cows & 5 calves!',
    },
    {
      tier: 3,
      name: 'Heritage Meadow Dairy Estate',
      cost: 380,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Grand estate barn with stone foundation, twin lanterns & flower boxes — fits 12 cows & 7 calves!',
    },
  ],
  goats: [
    {
      tier: 0,
      name: 'Wooden Goat Shelter',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Cozy timber goat shelter for up to 4 dairy goats.',
    },
    {
      tier: 1,
      name: 'Creamery Goat Barn',
      cost: 110,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Painted alpine-trim goat barn with sunny loft — fits 6 goats & 4 kids!',
    },
    {
      tier: 2,
      name: 'Alpine Timber Goat Lodge',
      cost: 200,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Grand timber goat lodge with bell cupola & stone trim — fits 8 goats & 5 kids!',
    },
    {
      tier: 3,
      name: 'Sunlit Meadow Creamery Hall',
      cost: 340,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Storybook creamery barn with flower boxes & white ranch fencing — fits 12 goats & 7 kids!',
    },
  ],
  pigs: [
    {
      tier: 0,
      name: 'Rustic Pig Shelter',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Straw-lined shelter for up to 4 friendly barn pigs.',
    },
    {
      tier: 1,
      name: 'Cozy Red Pig Barn',
      cost: 105,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Warm red-roof pig barn with white-trim doors — fits 6 pigs & 4 piglets!',
    },
    {
      tier: 2,
      name: 'Timber Orchard Pig House',
      cost: 195,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Grand orchard barn with hayloft window & glowing lantern — fits 8 pigs & 5 piglets!',
    },
    {
      tier: 3,
      name: 'Grand Harvest Pig Manor',
      cost: 330,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Heritage estate pig barn with cupola weathervane & blooming planters — fits 12 pigs & 7 piglets!',
    },
  ],
  sheep: [
    {
      tier: 0,
      name: 'Pasture Wool Shed',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Cozy timber wool shed for up to 4 Merino sheep.',
    },
    {
      tier: 1,
      name: 'White-Trim Shearing Barn',
      cost: 115,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Charming slate-blue shearing barn with crisp white trim — fits 6 sheep & 4 lambs!',
    },
    {
      tier: 2,
      name: 'Highland Wool Loft Barn',
      cost: 210,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Grand gambrel shearing barn with cupola & lantern — fits 8 sheep & 5 lambs!',
    },
    {
      tier: 3,
      name: 'Meadow Fleece Estate Barn',
      cost: 360,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Showpiece meadow barn with stone trim, flower boxes & white ranch fence — fits 12 sheep & 7 lambs!',
    },
  ],
  horses: [
    {
      tier: 0,
      name: 'Timber Horse Stall',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Starter wooden paddock stall for up to 4 horses.',
    },
    {
      tier: 1,
      name: 'Classic Red Horse Stable',
      cost: 150,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Handsome red stable with arched Dutch doors & hayloft — fits 6 horses & 4 foals!',
    },
    {
      tier: 2,
      name: 'Grand Cupola Equestrian Barn',
      cost: 275,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Spacious equestrian barn with brass weathervane cupola & lanterns — fits 8 horses & 5 foals!',
    },
    {
      tier: 3,
      name: 'Royal Meadow Carriage Stable',
      cost: 450,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Prestigious estate stable with stone base, twin lanterns & white ranch rail — fits 12 horses & 7 foals!',
    },
  ],
  sheepdog: [
    {
      tier: 0,
      name: 'Wooden Dog House',
      cost: 0,
      maxAdults: 2,
      maxBabies: 3,
      description: 'Snug starter wooden dog house for up to 2 sheepdogs.',
    },
    {
      tier: 1,
      name: 'Painted Meadow Dog Cottage',
      cost: 90,
      maxAdults: 4,
      maxBabies: 4,
      description: 'Bigger painted cottage dog house with scalloped roof, porch deck & bone plaque — fits 4 dogs & 4 puppies!',
    },
    {
      tier: 2,
      name: 'Deluxe Chimney Dog Cabin',
      cost: 170,
      maxAdults: 6,
      maxBabies: 5,
      description: 'Cozy cabin dog house with brick chimney, window & warm porch lantern — fits 6 dogs & 5 puppies!',
    },
    {
      tier: 3,
      name: 'Grand Guardian Dog Lodge',
      cost: 290,
      maxAdults: 8,
      maxBabies: 7,
      description: 'Showpiece guardian lodge with cupola, cushioned porch & blooming flowers — fits 8 dogs & 7 puppies!',
    },
  ],
  ducks: [
    {
      tier: 0,
      name: 'Cozy Pond Duck Hutch',
      cost: 0,
      maxAdults: 6,
      maxBabies: 3,
      description: 'Rustic timber duck house beside a shimmering farm pond for up to 6 ducks.',
    },
    {
      tier: 1,
      name: 'Painted Duck Boathouse',
      cost: 100,
      maxAdults: 8,
      maxBabies: 4,
      description: 'Cheerful lakeside boathouse with wooden ramp & flower boxes — fits 8 ducks & 4 ducklings!',
    },
    {
      tier: 2,
      name: 'Grand Lily Pond Pavilion',
      cost: 190,
      maxAdults: 10,
      maxBabies: 5,
      description: 'Charming gable duck pavilion with glowing dock lantern & reed bridge — fits 10 ducks & 5 ducklings!',
    },
    {
      tier: 3,
      name: 'Storybook Meadow Duck Manor',
      cost: 320,
      maxAdults: 14,
      maxBabies: 7,
      description: 'Estate waterside duck manor with cupola weathervane & white ranch fence — fits 14 ducks & 7 ducklings!',
    },
  ],
  owls: [
    {
      tier: 0,
      name: 'Timber Barn Owl Box',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Cozy elevated wooden barn owl nesting box for up to 4 Barn Owls.',
    },
    {
      tier: 1,
      name: 'Painted Barn Owl Loft',
      cost: 110,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Classic red-and-timber hayloft roost with warm perch beams — fits 6 owls & 4 owlets!',
    },
    {
      tier: 2,
      name: 'Grand Belfry Owl Roost',
      cost: 205,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Tall timber barn belfry with arched lookout gable & warm lantern — fits 8 owls & 5 owlets!',
    },
    {
      tier: 3,
      name: 'Storybook Moonlit Owl Tower',
      cost: 340,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Majestic barn tower roost with copper cupola & starlight perch — fits 12 owls & 7 owlets!',
    },
  ],
  bulls: [
    {
      tier: 0,
      name: 'Timber Rodeo Corral',
      cost: 0,
      maxAdults: 4,
      maxBabies: 3,
      description: 'Sturdy wooden corral & chute for up to 4 strong Rodeo Bulls.',
    },
    {
      tier: 1,
      name: 'Steel-Rail Stockade Pen',
      cost: 125,
      maxAdults: 6,
      maxBabies: 4,
      description: 'Reinforced ranch stockade with shaded hay shelter & wide gate — fits 6 bulls & 4 bull calves!',
    },
    {
      tier: 2,
      name: 'Grand Rodeo Chute Corral',
      cost: 225,
      maxAdults: 8,
      maxBabies: 5,
      description: 'Championship timber-and-steel bull barn with flags & warm arena lamps — fits 8 bulls & 5 calves!',
    },
    {
      tier: 3,
      name: 'Storybook Champion Bull Ranch',
      cost: 360,
      maxAdults: 12,
      maxBabies: 7,
      description: 'Grand estate rodeo bull ranch with twin banners, cupola & sunny pasture — fits 12 bulls & 7 calves!',
    },
  ],
};

export const MACHINERY: Record<MachineryId, MachinerySpec> = {
  composter: {
    id: 'composter',
    name: 'Organic Compost Spreader',
    shortName: 'Composter',
    unlockLevel: 2,
    cost: 100,
    summary: 'Turns every shoveled pile of Horse Manure into 3 bags of Rich Compost Soil instead of 2, and spreads compost across 1 full row (4 plots) in 1 click!',
    realFarmFact: 'Resourceful farmers use compost spreaders to enrich rows with organic nutrients so crops grow strong without spending money on store fertilizer!',
    benefitLabel: 'Stage 1: 3× Free Compost per Manure · Composts 1 Full Row in 1 Click',
    fieldUpgrade: {
      name: 'Field-Wide Compost Spreader',
      unlockLevel: 4,
      minFields: 4,
      cost: 240,
      summary: 'Upgrades your spreader with a wide hopper to enrich an entire field (all 16 plots) in 1 click!',
      benefitLabel: 'Stage 2: Composts an Entire Field (16 Plots) in 1 Click',
    },
  },
  sprinklers: {
    id: 'sprinklers',
    name: 'Drip Irrigation Sprinklers',
    shortName: 'Sprinklers',
    unlockLevel: 3,
    cost: 190,
    summary: 'Upgrades your Watering Can into Row Sprinklers that water 1 full row (4 plots) of growing crops with 1 click!',
    realFarmFact: 'Drip irrigation delivers water gently right to plant roots along each row, saving water while keeping crops hydrated!',
    benefitLabel: 'Stage 1: Waters 1 Full Row (4 Plots) in 1 Click',
    fieldUpgrade: {
      name: 'Whole-Field Irrigation System',
      unlockLevel: 5,
      minFields: 4,
      cost: 340,
      summary: 'Connects every drip line in a field so 1 click waters every thirsty crop across the entire field!',
      benefitLabel: 'Stage 2: Waters an Entire Field (16 Plots) in 1 Click',
    },
  },
  tractor: {
    id: 'tractor',
    name: 'Compact Farm Tractor',
    shortName: 'Tractor',
    unlockLevel: 4,
    cost: 320,
    summary: 'Tills and plants seeds across 1 full row (4 plots) in 1 click! Great helper as your farm expands beyond starter plots.',
    realFarmFact: 'Compact tractors pull plows and multi-row seed drills so growing farms can prep and plant full rows smoothly.',
    benefitLabel: 'Stage 1: Tills & Plants 1 Full Row (4 Plots) in 1 Click',
    fieldUpgrade: {
      name: 'Field-Wide Multi-Hitch Tractor',
      unlockLevel: 6,
      minFields: 5,
      cost: 520,
      summary: 'Adds a wide multi-row hitch so your tractor tills, plants seeds, and spreads compost across an entire field in 1 click!',
      benefitLabel: 'Stage 2: Tills, Plants & Composts an Entire Field in 1 Click',
    },
  },
  harvester: {
    id: 'harvester',
    name: 'Combine Harvester',
    shortName: 'Harvester',
    unlockLevel: 5,
    cost: 480,
    summary: 'Sweeps across 1 full row (4 plots) in 1 click to harvest every ripe crop in that row with +1 bonus crop and +15% XP!',
    realFarmFact: 'A combine harvester cuts, threshes, and cleans grain in one machine — combining three jobs into one!',
    benefitLabel: 'Stage 1: Harvests 1 Full Row in 1 Click (+1 Crop & +15% XP)',
    fieldUpgrade: {
      name: 'Wide-Header Field Harvester',
      unlockLevel: 7,
      minFields: 6,
      cost: 680,
      summary: 'Equips a wide harvest header that sweeps an entire field (all 16 ripe plots) in 1 click with +1 bonus crop and +15% XP!',
      benefitLabel: 'Stage 2: Harvests an Entire Field in 1 Click (+1 Crop & +15% XP)',
    },
  },
  greenhouse: {
    id: 'greenhouse',
    name: 'Solar Greenhouse Frame',
    shortName: 'Greenhouse',
    unlockLevel: 6,
    cost: 680,
    summary: 'Traps winter sunlight so ALL crops grow safely in Winter — even sweet summer Strawberries and Tomatoes!',
    realFarmFact: 'Greenhouses trap warm air from sunlight so farms can grow fresh produce even when snow falls outside.',
    benefitLabel: 'Grow Any Crop Safely All Winter',
  },
};

export interface FarmhandTierSpec {
  tier: 1 | 2;
  name: string;
  unlockLevel: number;
  minUnlockedPens: number;
  cost: number;
  summary: string;
  benefitLabel: string;
}

export const FARMHAND_TIERS: FarmhandTierSpec[] = [
  {
    tier: 1,
    name: 'Barn Helper Assistant',
    unlockLevel: 4,
    minUnlockedPens: 2,
    cost: 420,
    summary:
      'Hire a friendly farm assistant who helps you feed and water an entire animal pen or the Hen House in 1 tap — no noisy machines needed!',
    benefitLabel: 'Helps feed & water 1 whole pen in 1 tap (milking & eggs stay hands-on)',
  },
  {
    tier: 2,
    name: 'Head Barnyard Farmhand',
    unlockLevel: 6,
    minUnlockedPens: 4,
    cost: 1050,
    summary:
      'Your trusted Head Farmhand learns every barn routine! Feed, water, and brush every unlocked pen across the whole barnyard in 1 tap — while leaving cow milking, sheep shearing & egg gathering hands-on for you!',
    benefitLabel: 'Helps feed, water & brush every unlocked pen at once in 1 tap',
  },
];

export const FARM_WORKERS: FarmWorkerSpec[] = [
  {
    id: 'field_hand',
    title: 'Field Hand & Crop Worker',
    roleLabel: 'Crops & Harvest',
    unlockLevel: 2,
    cost: 220,
    summary:
      'Works your crop fields — gathers every ripe vegetable, berry, and grain across all fields in 1 tap.',
    benefitLabel: '1-tap Harvest All Ripe Crops across every field',
    actionLabel: 'Harvest All Ripe',
    accentHex: '#2D5A27',
  },
  {
    id: 'market_helper',
    title: 'Market & Delivery Helper',
    roleLabel: 'Wagons & Sales',
    unlockLevel: 2,
    cost: 260,
    summary:
      'Loads farm crates for town — adds a +12% Market Sale Bonus on every sale and delivers animal goods in 1 tap.',
    benefitLabel: '+12% coins on every sale & 1-tap Animal Goods delivery',
    actionLabel: 'Deliver Animal Goods (+12%)',
    accentHex: '#B45309',
  },
  {
    id: 'irrigation_tech',
    title: 'Irrigation & Soil Tech',
    roleLabel: 'Water & Moisture',
    unlockLevel: 3,
    cost: 300,
    summary:
      'Checks soil moisture and waters every thirsty growing crop across all fields in 1 tap.',
    benefitLabel: '1-tap Water All Thirsty Crops across every field',
    actionLabel: 'Water All Crops',
    accentHex: '#0284C7',
  },
  {
    id: 'farm_vet',
    title: 'Farm Veterinarian',
    roleLabel: 'Care Hut & Health',
    unlockLevel: 3,
    cost: 340,
    summary:
      'Tends resting animals in the Cozy Care Hut — checks up on every ill or tired animal in 1 tap (+32 HP per checkup).',
    benefitLabel: '1-tap Vet Checkup & Heal in Care Hut (+32 HP)',
    actionLabel: 'Vet Checkup All',
    accentHex: '#DC2626',
  },
  {
    id: 'shearer_farrier',
    title: 'Shearer & Farrier',
    roleLabel: 'Wool, Hooves & Brushes',
    unlockLevel: 4,
    cost: 380,
    summary:
      'Cleans & brushes Sheep, Horses, and Pigs and crafts Horse Brushes from bristles — keeping shearing, clipping & grooming hands-on!',
    benefitLabel: '1-tap Clean/Prep Sheep, Horses & Pigs + auto-craft Horse Brush',
    actionLabel: 'Prep Wool/Horse/Pig Pens',
    accentHex: '#7C3AED',
  },
  {
    id: 'equipment_operator',
    title: 'Equipment Operator & Mechanic',
    roleLabel: 'Tractors & Tilling',
    unlockLevel: 4,
    cost: 460,
    summary:
      'Prepares all grassy/cleared plots across your fields in 1 tap and tunes farm tools for 15% off Machinery Barn upgrades.',
    benefitLabel: '1-tap Till All Plots + 15% Machinery Barn discount',
    actionLabel: 'Till All Plots',
    accentHex: '#475569',
  },
];

export const FARM_WORKER_MAP: Record<FarmWorkerId, FarmWorkerSpec> = FARM_WORKERS.reduce(
  (acc, worker) => {
    acc[worker.id] = worker;
    return acc;
  },
  {} as Record<FarmWorkerId, FarmWorkerSpec>
);

export const DEFAULT_WORKER_PROFILES: Record<FarmWorkerId, FarmWorkerProfile> = {
  field_hand: {
    name: 'Sammy Fields',
    avatar: {
      skinTone: 'warm',
      bodyBuild: 'classic',
      hairStyle: 'short',
      hairColor: 'chestnut',
      faceStyle: 'cheerful',
      outfitStyle: 'harvestUniform',
      outfitColor: 'forest',
      hatStyle: 'safariHat',
      bootsStyle: 'workBoots',
      gear: 'basket',
    },
  },
  market_helper: {
    name: 'Maya Cart',
    avatar: {
      skinTone: 'tan',
      bodyBuild: 'classic',
      hairStyle: 'ponytail',
      hairColor: 'espresso',
      faceStyle: 'smile',
      outfitStyle: 'marketApron',
      outfitColor: 'sunflower',
      hatStyle: 'straw',
      bootsStyle: 'mudBoots',
      gear: 'crate',
    },
  },
  irrigation_tech: {
    name: 'Leo Brooks',
    avatar: {
      skinTone: 'peach',
      bodyBuild: 'classic',
      hairStyle: 'curly',
      hairColor: 'honey',
      faceStyle: 'wink',
      outfitStyle: 'irrigationGear',
      outfitColor: 'teal',
      hatStyle: 'cap',
      bootsStyle: 'rainBoots',
      gear: 'wateringCan',
    },
  },
  farm_vet: {
    name: 'Dr. Clara',
    avatar: {
      skinTone: 'brown',
      bodyBuild: 'classic',
      hairStyle: 'braids',
      hairColor: 'black',
      faceStyle: 'glasses',
      outfitStyle: 'vetScrubs',
      outfitColor: 'lavender',
      hatStyle: 'vetCap',
      bootsStyle: 'workBoots',
      gear: 'stethoscope',
    },
  },
  shearer_farrier: {
    name: 'Hank Wool',
    avatar: {
      skinTone: 'porcelain',
      bodyBuild: 'sturdy',
      hairStyle: 'short',
      hairColor: 'auburn',
      faceStyle: 'freckles',
      outfitStyle: 'shearerGear',
      outfitColor: 'barnRed',
      hatStyle: 'bandana',
      bootsStyle: 'cowboyBoots',
      gear: 'shears',
    },
  },
  equipment_operator: {
    name: 'Rusty Wrench',
    avatar: {
      skinTone: 'deep',
      bodyBuild: 'sturdy',
      hairStyle: 'afro',
      hairColor: 'black',
      faceStyle: 'cheerful',
      outfitStyle: 'mechanicGear',
      outfitColor: 'slate',
      hatStyle: 'hardHat',
      bootsStyle: 'workBoots',
      gear: 'wrench',
    },
  },
};

export const EXTRA_WORKER_PROFILES: Record<FarmWorkerId, FarmWorkerProfile[]> = {
  field_hand: [
    {
      name: 'Nora Meadow',
      avatar: {
        skinTone: 'tan',
        bodyBuild: 'classic',
        hairStyle: 'ponytail',
        hairColor: 'espresso',
        faceStyle: 'smile',
        outfitStyle: 'harvestUniform',
        outfitColor: 'sunflower',
        hatStyle: 'straw',
        bootsStyle: 'workBoots',
        gear: 'pitchfork',
      },
    },
    {
      name: 'Jake Acre',
      avatar: {
        skinTone: 'peach',
        bodyBuild: 'sturdy',
        hairStyle: 'short',
        hairColor: 'auburn',
        faceStyle: 'freckles',
        outfitStyle: 'harvestUniform',
        outfitColor: 'barnRed',
        hatStyle: 'safariHat',
        bootsStyle: 'mudBoots',
        gear: 'basket',
      },
    },
    {
      name: 'Tess Clover',
      avatar: {
        skinTone: 'brown',
        bodyBuild: 'petite',
        hairStyle: 'braids',
        hairColor: 'black',
        faceStyle: 'cheerful',
        outfitStyle: 'harvestUniform',
        outfitColor: 'teal',
        hatStyle: 'sunbonnet',
        bootsStyle: 'workBoots',
        gear: 'lantern',
      },
    },
  ],
  market_helper: [
    {
      name: 'Eli Wagon',
      avatar: {
        skinTone: 'warm',
        bodyBuild: 'classic',
        hairStyle: 'curly',
        hairColor: 'chestnut',
        faceStyle: 'cheerful',
        outfitStyle: 'marketApron',
        outfitColor: 'barnRed',
        hatStyle: 'cap',
        bootsStyle: 'workBoots',
        gear: 'crate',
      },
    },
    {
      name: 'Ruby Stand',
      avatar: {
        skinTone: 'deep',
        bodyBuild: 'petite',
        hairStyle: 'pigtails',
        hairColor: 'black',
        faceStyle: 'smile',
        outfitStyle: 'marketApron',
        outfitColor: 'teal',
        hatStyle: 'flowerCrown',
        bootsStyle: 'mudBoots',
        gear: 'guitar',
      },
    },
  ],
  irrigation_tech: [
    {
      name: 'Mina Creek',
      avatar: {
        skinTone: 'brown',
        bodyBuild: 'petite',
        hairStyle: 'bob',
        hairColor: 'black',
        faceStyle: 'smile',
        outfitStyle: 'irrigationGear',
        outfitColor: 'denim',
        hatStyle: 'safariHat',
        bootsStyle: 'rainBoots',
        gear: 'wateringCan',
      },
    },
    {
      name: 'Owen Spring',
      avatar: {
        skinTone: 'porcelain',
        bodyBuild: 'classic',
        hairStyle: 'short',
        hairColor: 'honey',
        faceStyle: 'glasses',
        outfitStyle: 'irrigationGear',
        outfitColor: 'forest',
        hatStyle: 'cap',
        bootsStyle: 'rainBoots',
        gear: 'lantern',
      },
    },
    {
      name: 'Kai River',
      avatar: {
        skinTone: 'tan',
        bodyBuild: 'sturdy',
        hairStyle: 'curly',
        hairColor: 'espresso',
        faceStyle: 'wink',
        outfitStyle: 'irrigationGear',
        outfitColor: 'slate',
        hatStyle: 'bandana',
        bootsStyle: 'rainBoots',
        gear: 'wateringCan',
      },
    },
  ],
  farm_vet: [
    {
      name: 'Dr. Mateo',
      avatar: {
        skinTone: 'tan',
        bodyBuild: 'classic',
        hairStyle: 'short',
        hairColor: 'espresso',
        faceStyle: 'smile',
        outfitStyle: 'vetScrubs',
        outfitColor: 'teal',
        hatStyle: 'vetCap',
        bootsStyle: 'workBoots',
        gear: 'stethoscope',
      },
    },
    {
      name: 'Dr. Mei',
      avatar: {
        skinTone: 'peach',
        bodyBuild: 'petite',
        hairStyle: 'ponytail',
        hairColor: 'black',
        faceStyle: 'glasses',
        outfitStyle: 'vetScrubs',
        outfitColor: 'forest',
        hatStyle: 'vetCap',
        bootsStyle: 'rainBoots',
        gear: 'stethoscope',
      },
    },
  ],
  shearer_farrier: [
    {
      name: 'Sadie Spurs',
      avatar: {
        skinTone: 'warm',
        bodyBuild: 'classic',
        hairStyle: 'braids',
        hairColor: 'honey',
        faceStyle: 'wink',
        outfitStyle: 'shearerGear',
        outfitColor: 'denim',
        hatStyle: 'cowboy',
        bootsStyle: 'cowboyBoots',
        gear: 'shears',
      },
    },
    {
      name: 'Colt Hoof',
      avatar: {
        skinTone: 'brown',
        bodyBuild: 'sturdy',
        hairStyle: 'short',
        hairColor: 'black',
        faceStyle: 'cheerful',
        outfitStyle: 'shearerGear',
        outfitColor: 'sunflower',
        hatStyle: 'bandana',
        bootsStyle: 'cowboyBoots',
        gear: 'guitar',
      },
    },
  ],
  equipment_operator: [
    {
      name: 'Vera Torque',
      avatar: {
        skinTone: 'warm',
        bodyBuild: 'classic',
        hairStyle: 'ponytail',
        hairColor: 'auburn',
        faceStyle: 'wink',
        outfitStyle: 'mechanicGear',
        outfitColor: 'barnRed',
        hatStyle: 'hardHat',
        bootsStyle: 'workBoots',
        gear: 'wrench',
      },
    },
    {
      name: 'Bo Axle',
      avatar: {
        skinTone: 'porcelain',
        bodyBuild: 'sturdy',
        hairStyle: 'short',
        hairColor: 'espresso',
        faceStyle: 'cheerful',
        outfitStyle: 'mechanicGear',
        outfitColor: 'forest',
        hatStyle: 'cap',
        bootsStyle: 'workBoots',
        gear: 'lantern',
      },
    },
  ],
};

export const MACHINERY_LIST: MachinerySpec[] = Object.values(MACHINERY);

export const LEVEL_THRESHOLDS = [0, 80, 200, 380, 620, 940, 1350, 1850, 2500];

export const RANK_TITLES = [
  'Seedling Helper',
  'Sprout Grower',
  'Pasture Keeper',
  'Row Captain',
  'Harvest Steward',
  'Greenhouse Master',
  'Valley Agronomist',
  'Golden Barn Champion',
  'Master of Meadowfarm',
];

export interface ToolLessonSpec {
  id: ToolId;
  name: string;
  stepTitle: string;
  shortLine: string;
  whatIsIt: string;
  whyImportant: string;
  howToDoIt: string;
}

export const TOOL_LESSONS: Record<ToolId, ToolLessonSpec> = {
  till: {
    id: 'till',
    name: 'Till',
    stepTitle: 'Step 1: What Does "Till" Mean?',
    shortLine: 'Tilling loosens hard, packed soil so tiny plant roots can breathe and drink water.',
    whatIsIt:
      'Tilling means digging into hard grassy ground and turning the dirt over until it becomes soft, dark, and fluffy.',
    whyImportant:
      'Packed soil is too tight for baby roots to push through, and rain runs right off the top. Tilling opens tiny air pockets so water soaks deep down and roots grow strong!',
    howToDoIt: 'Select Till below, then tap any green grassy plot in the field to turn it into soft brown garden soil.',
  },
  plant: {
    id: 'plant',
    name: 'Plant',
    stepTitle: 'Step 2: Dig & Plant Your Seeds',
    shortLine: 'Dig cozy holes in soft tilled soil, tuck seeds inside, and pat a blanket of dirt on top!',
    whatIsIt:
      'Planting means digging small holes at the right depth, placing seasonal seeds inside, and gently covering them back up.',
    whyImportant:
      'Seeds need to match the season and stay warm, dark, and safe from birds under a soft soil blanket so they can wake up and sprout.',
    howToDoIt: 'Pick a seasonal seed, tap any brown tilled plot, then dig 3 holes, drop the seeds in, and cover them up!',
  },
  water: {
    id: 'water',
    name: 'Water',
    stepTitle: 'Step 3: Water Growing Crops Every Day',
    shortLine: 'Crops must be watered every sunny day — without water they stop growing and wilt!',
    whatIsIt:
      'Watering gently soaks the soil around your seeds and growing stems every single day.',
    whyImportant:
      'Plants drink water through their roots just like a straw! If a crop misses water for a day it stops growing and droops; if it stays dry another day, it wilts!',
    howToDoIt: 'Select Water and tap planted plots every day until the soil turns dark brown. On rainy days, nature waters for free!',
  },
  compost: {
    id: 'compost',
    name: 'Compost',
    stepTitle: 'Step 4: Feed Soil with Horse Manure Compost',
    shortLine: 'Shovel horse manure in the Horse Barnyard to make free rich compost soil (+1 bonus harvest)!',
    whatIsIt:
      'Rich organic compost soil made by shoveling up horse manure from the Horse Barnyard — zero money spent!',
    whyImportant:
      'Resourceful farmers turn horse manure into nutrient-rich soil instead of buying expensive fertilizer. Without shoveled soil, you cannot compost!',
    howToDoIt: 'Shovel horse manure in the Horse Barnyard, mix it into free Compost Soil, then tap tilled or planted plots to boost Soil Health!',
  },
  harvest: {
    id: 'harvest',
    name: 'Harvest',
    stepTitle: 'Step 5: Harvest Ripe Crops',
    shortLine: 'Harvesting gathers ripe veggies, berries, and grain to feed animals or sell at market!',
    whatIsIt:
      'Harvesting means picking your fully grown crops right when they reach peak ripeness and sparkle in the field.',
    whyImportant:
      'Picking crops on time gives the freshest food for your barn and earns the best market coins — plus it frees the plot so you can rotate to a new crop family!',
    howToDoIt: 'When a crop finishes growing and glows ready, select Harvest and tap the plot to fill your barn.',
  },
};

export interface TutorialStepSpec {
  step: number;
  title: string;
  message: string;
  targetHint: string;
  tipFact: string;
}

export const TUTORIAL_STEPS: TutorialStepSpec[] = [
  {
    step: 0,
    title: 'Step 1: What Is Tilling? (Prepare the Soil)',
    message:
      'Hi! I am Farmer Clara. Before planting, real farmers TILL the field! Tilling means using a hoe to break up hard, packed grassy ground into soft, fluffy brown dirt.',
    targetHint: 'Tap the Till button below, then tap any green grassy plot to loosen the soil.',
    tipFact:
      'Why Tilling Matters: Hard earth squeezes tiny roots and blocks rainwater. Soft tilled soil has air pockets so roots can breathe, stretch deep, and drink water!',
  },
  {
    step: 1,
    title: 'Step 2: Dig & Plant Spring Sweet Peas',
    message:
      'Awesome tilling! Now let us plant Sweet Peas by hand. Pick Plant below and tap your brown tilled plot — you will dig 3 cozy holes, drop in the seeds, and pat the soil back over them!',
    targetHint: 'Tap Plant, then tap your tilled brown plot to dig holes and tuck in your seeds.',
    tipFact:
      'Why Digging & Covering Matters: Seeds need a warm, dark blanket of soil to stay moist and safe from hungry birds while they wake up!',
  },
  {
    step: 2,
    title: 'Step 3: Water Your Newly Planted Seeds',
    message:
      'Your seeds are tucked safely under the soil! Now they need a drink of water to soften their shells and start sprouting roots.',
    targetHint: 'Tap Water below, then tap your planted plot until the dirt looks damp and dark.',
    tipFact:
      'Why Watering Matters: Roots sip water and natural minerals from damp soil like a straw so seedlings can push up toward the sunshine!',
  },
  {
    step: 3,
    title: 'Step 4: Care for Your Laying Hens',
    message:
      'Real farmers care for their animals every morning! Tap the Animals tab at the bottom to visit the barnyard, scoop grain for your hens, and fill their water trough.',
    targetHint: 'Tap the Animals tab below, then tap Feed and Fresh Water for your Hens.',
    tipFact:
      'Why Animal Care Matters: Well-fed, hydrated, and clean hens stay happy and healthy — and lay fresh eggs every morning!',
  },
  {
    step: 4,
    title: 'Step 5: Rest & Let Nature Grow (Every 4 Hours)',
    message:
      "Today's chores are done! Real crops do not pop up in one second — a brand-new farm morning arrives automatically every 4 hours while your watered crops grow.",
    targetHint:
      'Watch the 4-hour sunrise timer at the top — while you wait patiently, play in the Horse Rodeo Arena or splash at the Duck Pond for a Sunrise Patience Bonus!',
    tipFact:
      'Why Patience Matters: Every 4 hours a new morning arrives, your watered crops grow taller, hens lay fresh eggs, cows are ready to milk, and seasons change!',
  },
  {
    step: 5,
    title: 'Step 6: Water Again & Harvest Ripe Crops',
    message:
      'Look — your Sweet Peas sprouted! Go to Fields, water them one more day, tap Next Day, and when bright green pea pods are ready, use Harvest to pick them into your barn!',
    targetHint: 'On Fields: Water -> Next Day -> Harvest ripe Sweet Peas (and collect Eggs on Animals!).',
    tipFact:
      'Why Harvesting On Time Matters: Picking ripe produce fills your barn for market sales and clears the soil for your next crop rotation!',
  },
  {
    step: 6,
    title: 'Step 7: Sell at the Farmers Market',
    message:
      'Wonderful harvest! Tap the Market tab at the bottom to see how Supply and Demand work — High Demand days pay extra coins when shoppers really want your produce!',
    targetHint: 'Tap the Market tab below and sell your Sweet Peas or Fresh Eggs.',
    tipFact:
      'Why Market Economics Matter: Farmers earn money from harvests to buy next season\'s seeds, animal feed, and helpful farm machinery.',
  },
  {
    step: 7,
    title: 'Step 8: Explore Real Farm Machinery',
    message:
      'Final step! Tap the Machinery tab at the bottom to see real farm equipment you can unlock as you grow — like Compost Spreaders, Drip Sprinklers, a Tractor, and a Harvester!',
    targetHint: 'Tap the Machinery tab below to earn your Junior Farmer Ribbon (+$100 bonus!).',
    tipFact:
      'Why Machinery Matters: Smart farm tools save time and water so farmers can grow more healthy food while protecting their soil.',
  },
];

export const DEFAULT_NEIGHBORS: LeaderboardEntry[] = [
  {
    id: 'neighbor-sammy',
    farmerName: 'Sammy',
    farmName: 'Sunny Brook Patch',
    avatarId: 'chick',
    score: 260,
    cropsHarvested: 14,
    machinesUnlocked: 0,
    animalsOwned: 2,
    dayLabel: 'Spring · Yr 1',
    isNeighbor: true,
  },
  {
    id: 'neighbor-maya',
    farmerName: 'Maya',
    farmName: 'Clover Hill Farm',
    avatarId: 'strawberry',
    score: 640,
    cropsHarvested: 42,
    machinesUnlocked: 1,
    animalsOwned: 5,
    dayLabel: 'Summer · Yr 1',
    isNeighbor: true,
  },
  {
    id: 'neighbor-leo',
    farmerName: 'Leo',
    farmName: 'Maple Creek Barn',
    avatarId: 'tractor',
    score: 1380,
    cropsHarvested: 95,
    machinesUnlocked: 3,
    animalsOwned: 8,
    dayLabel: 'Autumn · Yr 1',
    isNeighbor: true,
  },
  {
    id: 'neighbor-zoe',
    farmerName: 'Zoe',
    farmName: 'Honeybee Valley',
    avatarId: 'sunflower',
    score: 2650,
    cropsHarvested: 190,
    machinesUnlocked: 5,
    animalsOwned: 12,
    dayLabel: 'Spring · Yr 2',
    isNeighbor: true,
  },
];
