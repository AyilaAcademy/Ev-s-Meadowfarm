import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Lightbulb,
  Package,
  PawPrint,
  ShoppingBasket,
  Sparkles,
  Store,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import {
  ANIMAL_ORDER,
  ANIMAL_SPECS,
  CRAFTED_WOOL_PRODUCT_ORDER,
  MAX_SCARECROWS,
  PRODUCTS,
  SCARECROW_COST,
  SCARECROW_COVERAGE_PLOTS,
} from '../game/data';
import {
  getAnimalSellPrice,
  getClaimableFairRibbonCount,
  getDemandLabel,
  getFarmWorkerProfile,
  getMarketSaleBonusRate,
  getPenMaxCount,
  getScarecrowCoverage,
  getSupplyLabel,
  getWorkerStaffingOverview,
  hasHiredWorker,
  hydrateMarketListing,
  STORE_COMPOST_BAG_COST,
  STORE_COMPOST_BUNDLE_COST,
  STORE_HORSE_BRUSH_COST,
} from '../game/engine';
import {
  AnimalType,
  CraftedWoolProductId,
  FarmState,
  ProductId,
  SaleLesson,
  SeasonalFairEntry,
} from '../game/types';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { FairAwardsModal } from './FairAwardsModal';
import { FarmBalancePanel } from './FarmBalancePanel';
import { AnimalIcon, ProductIcon, ScarecrowIcon } from './FarmIcons';
import { SupplyDemandModal } from './SupplyDemandModal';
import { WoolWorkshopPanel } from './WoolWorkshopPanel';

interface MarketModalProps {
  state: FarmState;
  onSell: (productId: ProductId, quantity: number) => void;
  onSellAnimal?: (animalType: AnimalType) => void;
  onBuyCompost?: (quantity: 1 | 3) => void;
  onBuyHorseBrush?: () => void;
  onBuyScarecrow?: () => void;
  onOpenHorses?: () => void;
  onEnterJudging?: () => void;
  onClaimRibbon?: (ribbonId: string) => void;
  onOpenCareHut?: () => void;
  onOpenRodeo?: () => void;
  onEnterSeasonalContest?: (
    productId: ProductId | 'sunbeam_sample'
  ) => SeasonalFairEntry | undefined;
  onCraftWoolItem?: (recipeId: CraftedWoolProductId) => void;
  onDeliverAnimalGoods?: () => void;
  onOpenCrew?: () => void;
  initialSubTab?: MarketTab;
  highlightProduct?: ProductId | null;
  onClearHighlight?: () => void;
  lastSaleLesson?: SaleLesson | null;
  onDismissSaleLesson?: () => void;
  onClose?: () => void;
  asScreen?: boolean;
}

export type MarketTab = 'goods' | 'animals' | 'fair';

const BARNYARD_PRODUCT_ORDER: ProductId[] = ['eggs', 'duckEggs', 'milk', 'goatMilk', 'wool', 'horseRides'];

const BARNYARD_COLLECT_HINT: Record<string, string> = {
  eggs: 'Visit the Hen House in the Barnyard to gather Fresh Eggs.',
  duckEggs: 'Visit the Duck Pond in the Barnyard to gather Fresh Duck Eggs.',
  milk: 'Visit the Dairy Barn to milk your cows for Cow Milk.',
  goatMilk: 'Visit the Goat Barn to milk your goats for Goat Milk.',
  wool: 'Visit the Wool Shearing Barn to shear your sheep for Wool.',
  horseRides: 'Brush & care for your horses in the Barnyard for Trail Passes.',
  yarn: 'Spin 1 Soft Merino Wool into 2 skeins of Yarn in the Workshop above!',
  blanket: 'Weave 2 skeins of Yarn into a Cozy Wool Blanket any season!',
  sweater: 'Knit 2 skeins of Yarn into an Autumn Knit Sweater during Fall!',
  socks: 'Knit 1 skein of Yarn into Warm Fall Socks during Fall!',
  winterHat: 'Knit 1 skein of Yarn into a Knit Winter Hat during Winter!',
  scarf: 'Knit 1 skein of Yarn into a Cozy Winter Scarf during Winter!',
  gloves: 'Knit 1 skein of Yarn into Knit Winter Gloves during Winter!',
};

const BARNYARD_SHORT_SELL_LABEL: Record<string, string> = {
  eggs: 'Eggs',
  duckEggs: 'Duck Eggs',
  milk: 'Milk',
  goatMilk: 'Goat Milk',
  wool: 'Wool',
  horseRides: 'Pass',
  yarn: 'Yarn',
  blanket: 'Blanket',
  sweater: 'Sweater',
  socks: 'Socks',
  winterHat: 'Hat',
  scarf: 'Scarf',
  gloves: 'Gloves',
};

const MiniMeter: React.FC<{
  level: number;
  activeClass: string;
  emptyClass: string;
  label: string;
  valueText: string;
  icon: React.ReactNode;
}> = ({ level, activeClass, emptyClass, label, valueText, icon }) => (
  <div className="flex items-center gap-1.5 min-w-0">
    <span className="shrink-0">{icon}</span>
    <span className="text-[11px] font-bold text-[#5C4B3A] whitespace-nowrap">{label}:</span>
    <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`w-2.5 h-2 rounded-xs ${n <= level ? activeClass : emptyClass}`}
        />
      ))}
    </div>
    <span className="text-[11px] font-semibold text-[#6B5B4A] truncate">{valueText}</span>
  </div>
);

export const MarketModal: React.FC<MarketModalProps> = ({
  state,
  onSell,
  onSellAnimal,
  onBuyCompost,
  onBuyHorseBrush,
  onBuyScarecrow,
  onOpenHorses,
  onEnterJudging,
  onClaimRibbon,
  onOpenCareHut,
  onOpenRodeo,
  onEnterSeasonalContest,
  onCraftWoolItem,
  onDeliverAnimalGoods,
  onOpenCrew,
  initialSubTab,
  highlightProduct,
  onClearHighlight,
  lastSaleLesson,
  onDismissSaleLesson,
  onClose,
  asScreen = false,
}) => {
  const [activeTab, setActiveTab] = useState<MarketTab>(initialSubTab ?? 'goods');
  const [confirmAnimal, setConfirmAnimal] = useState<AnimalType | null>(null);
  const [showLearnLab, setShowLearnLab] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (highlightProduct) {
      setActiveTab('goods');
    } else if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [highlightProduct, initialSubTab]);

  const claimableFairRibbons = getClaimableFairRibbonCount(state);
  const hasMarketHelper = hasHiredWorker(state, 'market_helper');
  const marketHelperStaff = getWorkerStaffingOverview(state).roles.market_helper;
  const marketBonusPct = Math.round(getMarketSaleBonusRate(state) * 100);
  const totalAnimalGoods = BARNYARD_PRODUCT_ORDER.reduce((sum, id) => sum + (state.barn[id] || 0), 0);

  const highlightedQty = highlightProduct ? state.barn[highlightProduct] || 0 : 0;
  const highlightedListing = highlightProduct
    ? hydrateMarketListing(state.market[highlightProduct])
    : null;
  const highlightedMeta = highlightProduct ? PRODUCTS[highlightProduct] : null;

  const allProducts = Object.keys(PRODUCTS) as ProductId[];
  const ownedCrops = allProducts.filter(
    (id) => PRODUCTS[id].category === 'crop' && (state.barn[id] || 0) > 0
  );
  const totalBarnGoods = allProducts.reduce((sum, id) => sum + (state.barn[id] || 0), 0);

  const sellableAnimals = ANIMAL_ORDER.filter(
    (type) => state.animals[type]?.unlocked && state.animals[type].count > 0
  );
  const totalAnimalsCount = sellableAnimals.reduce(
    (sum, type) => sum + (state.animals[type]?.count || 0),
    0
  );

  const netProfit = state.stats.totalEarned - state.stats.totalSpent;

  const openLab = () => {
    farmAudio.playSfx('click');
    setShowLearnLab(true);
  };

  const switchTab = (tab: MarketTab) => {
    farmAudio.playSfx('click');
    setActiveTab(tab);
    setConfirmAnimal(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderProductRow = (id: ProductId, options?: { isBarnyard?: boolean }) => {
    const meta = PRODUCTS[id];
    const listing = hydrateMarketListing(state.market[id]);
    const count = state.barn[id] || 0;
    const unitDelta = listing.price - listing.basePrice;
    const trendColor =
      listing.trend === 'high'
        ? 'text-[#15803D]'
        : listing.trend === 'low'
        ? 'text-[#B45309]'
        : 'text-[#574938]';
    const shortSellName = options?.isBarnyard ? BARNYARD_SHORT_SELL_LABEL[id] : undefined;

    const isHighlighted = highlightProduct === id && count > 0;

    return (
      <div
        key={id}
        className={`flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 sm:p-4 ${
          isHighlighted
            ? 'bg-[#FFFBEB] ring-2 ring-inset ring-[#F59E0B]'
            : count === 0
            ? 'bg-[#FCF9F2]'
            : 'bg-white'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              count > 0 ? 'bg-[#F6EFE0]' : 'bg-[#EFE8D8] opacity-75'
            }`}
          >
            <ProductIcon id={id} className="w-7 h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-[#2B241A]">
              <span>{meta.name}</span>
              <span
                className={`text-xs font-bold font-[var(--font-mono)] tabular-nums ${
                  count > 0 ? 'text-[#2D5A27]' : 'text-[#8C7A64]'
                }`}
              >
                · {count} in barn
              </span>
              {listing.soldToday > 0 && (
                <span className="text-[11px] font-bold text-[#92400E] font-[var(--font-mono)] tabular-nums">
                  · Sold {listing.soldToday} today
                </span>
              )}
            </div>

            {/* Visual Supply & Demand Meters */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
              <MiniMeter
                level={listing.supplyLevel}
                activeClass="bg-[#D97706]"
                emptyClass="bg-[#EFE4CE]"
                label="Supply"
                valueText={getSupplyLabel(listing.supplyLevel)}
                icon={<Package className="w-3.5 h-3.5 text-[#D97706]" />}
              />
              <MiniMeter
                level={listing.demandLevel}
                activeClass="bg-[#2D5A27]"
                emptyClass="bg-[#E1ECE0]"
                label="Demand"
                valueText={getDemandLabel(listing.demandLevel)}
                icon={<Users className="w-3.5 h-3.5 text-[#2D5A27]" />}
              />
            </div>

            {count > 0 ? (
              <>
                <div className={`flex items-start gap-1 text-xs font-semibold mt-1.5 ${trendColor}`}>
                  {listing.trend === 'high' ? (
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : listing.trend === 'low' ? (
                    <ArrowDownRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {listing.trend === 'high'
                      ? 'High Demand'
                      : listing.trend === 'low'
                      ? 'Full Shelves (Surplus)'
                      : 'Balanced Market'}{' '}
                    — {listing.reason}
                  </span>
                </div>

                {listing.trend === 'low' && (
                  <p className="mt-1 text-[11px] font-semibold text-[#92400E]">
                    Smart Tip: Keeping {meta.name} in your barn until Demand rises tomorrow can earn more coins!
                  </p>
                )}
              </>
            ) : (
              <p className="mt-1.5 text-xs font-medium text-[#75624E]">
                {BARNYARD_COLLECT_HINT[id] || `Harvest ${meta.name} to sell it here.`}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          <div className="text-right mr-1">
            <div
              className={`font-[var(--font-mono)] font-bold text-sm tabular-nums ${
                listing.trend === 'high'
                  ? 'text-[#15803D]'
                  : listing.trend === 'low'
                  ? 'text-[#B45309]'
                  : 'text-[#2D5A27]'
              }`}
            >
              ${listing.price} ea
            </div>
            <div className="text-[11px] font-semibold font-[var(--font-mono)] tabular-nums text-[#75624E]">
              {unitDelta > 0 ? (
                <span className="text-[#15803D]">+${unitDelta} extra</span>
              ) : unitDelta < 0 ? (
                <span className="text-[#B45309]">-${Math.abs(unitDelta)} lower</span>
              ) : (
                <span>Normal ${listing.basePrice}</span>
              )}
            </div>
          </div>

          {count > 0 ? (
            <>
              <button
                type="button"
                onClick={() => onSell(id, 1)}
                className="min-h-[40px] rounded-xl border-2 border-[#2D5A27] bg-white px-3 py-1.5 text-xs font-bold text-[#2D5A27] hover:bg-[#EBF5E8] transition-colors cursor-pointer whitespace-nowrap"
              >
                {shortSellName ? `Sell 1 ${shortSellName}` : 'Sell 1'}
              </button>
              {count > 1 && (
                <button
                  type="button"
                  onClick={() => onSell(id, count)}
                  className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    listing.trend === 'low'
                      ? 'bg-[#B45309] hover:bg-[#92400E]'
                      : 'bg-[#2D5A27] hover:bg-[#23481E]'
                  }`}
                >
                  Sell All (${listing.price * count})
                </button>
              )}
            </>
          ) : (
            <span className="min-h-[38px] inline-flex items-center rounded-xl border border-dashed border-[#D5C6AA] bg-[#F5EFE2] px-3 py-1.5 text-xs font-semibold text-[#7A6852] whitespace-nowrap">
              0 in barn
            </span>
          )}
        </div>
      </div>
    );
  };

  const body = (
    <div
      className={
        asScreen
          ? 'w-full h-full flex flex-col bg-[#FBF7EE] text-[#2B241A] overflow-hidden'
          : 'w-full max-w-3xl max-h-[88dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden'
      }
    >
      {/* Slim Top Banner with Market Title + Wallet, Harvest Sales & Farm Net */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-1.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#C2410C] text-white flex items-center justify-center shrink-0">
            <Store className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] leading-tight truncate">
              Market · <span className="font-sans text-xs font-semibold text-[#6B5B4A]">{state.season} D{state.day}</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          {/* Top Banner Economics: Wallet, Harvest Sales, Farm Net */}
          <div className="flex items-center gap-2 sm:gap-3 rounded-lg border border-[#E2D4B8] bg-[#FAF5EA] px-2.5 py-1 text-[11px] sm:text-xs">
            <div className="leading-tight">
              <div className="text-[9px] sm:text-[10px] text-[#75624E] font-medium">Wallet</div>
              <div className="font-[var(--font-mono)] font-bold text-[#2D5A27] text-xs tabular-nums">
                ${state.coins}
              </div>
            </div>
            <div className="w-px h-5 bg-[#E2D4B8]" aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-[9px] sm:text-[10px] text-[#75624E] font-medium">Harvest Sales</div>
              <div className="font-[var(--font-mono)] font-bold text-[#2B241A] text-xs tabular-nums">
                ${state.stats.totalEarned}
              </div>
            </div>
            <div className="w-px h-5 bg-[#E2D4B8]" aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-[9px] sm:text-[10px] text-[#75624E] font-medium">Farm Net</div>
              <div
                className={`font-[var(--font-mono)] font-bold text-xs tabular-nums ${
                  netProfit >= 0 ? 'text-[#2D5A27]' : 'text-[#B45309]'
                }`}
              >
                {netProfit >= 0 ? `+$${netProfit}` : `-$${Math.abs(netProfit)}`}
              </div>
            </div>
          </div>

          {!asScreen && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Market"
              className="min-h-[34px] min-w-[34px] rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Market Selections & Info (Full Available Viewport Height) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-3 sm:p-4"
      >
        <div className="max-w-5xl mx-auto space-y-5">
          {activeTab === 'fair' && onEnterJudging && onClaimRibbon && onOpenCareHut ? (
            <FairAwardsModal
              embedded
              state={state}
              onEnterJudging={onEnterJudging}
              onClaimRibbon={onClaimRibbon}
              onOpenCareHut={onOpenCareHut}
              onOpenRodeo={onOpenRodeo}
              onEnterSeasonalContest={onEnterSeasonalContest}
            />
          ) : activeTab === 'goods' ? (
            <>
              {/* Ready-to-Sell Spotlight Card (appears immediately at top when arriving from Hen House / Barn!) */}
              {highlightProduct && highlightedMeta && highlightedListing && highlightedQty > 0 && (
                <section
                  aria-label={`Ready to sell ${highlightedMeta.name}`}
                  className="rounded-2xl border-2 border-[#D97706] bg-gradient-to-r from-[#FFFBEB] via-[#FEF7E0] to-[#F3FAF1] p-4 sm:p-5 shadow-md"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-2xl border-2 border-[#E9C476] bg-white flex items-center justify-center shrink-0 shadow-xs">
                        <ProductIcon id={highlightProduct} className="w-10 h-10" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#B45309]">
                          Basket Ready at the Farmers Market!
                        </div>
                        <h3 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight">
                          Sell Your Fresh {highlightedMeta.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-bold text-[#4A3D2C] font-[var(--font-mono)] tabular-nums">
                          <span>
                            {highlightedQty} {highlightedQty === 1 ? highlightedMeta.unitLabel : `${highlightedMeta.unitLabel}s`} ready
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#2D5A27]">
                            ${highlightedListing.price} each
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {highlightedListing.trend === 'high'
                              ? 'High Demand Bonus!'
                              : highlightedListing.trend === 'low'
                              ? 'Full Shelves Today'
                              : 'Steady Market Price'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSell(highlightProduct, highlightedQty)}
                        className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-sm font-bold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        <ShoppingBasket className="w-4 h-4 shrink-0" />
                        <span>
                          Sell {highlightedQty === 1 ? `1 ${BARNYARD_SHORT_SELL_LABEL[highlightProduct] || highlightedMeta.name}` : `All ${highlightedQty} ${BARNYARD_SHORT_SELL_LABEL[highlightProduct] || highlightedMeta.name}`} ($
                          {highlightedQty * highlightedListing.price})
                        </span>
                      </button>

                      {highlightedQty > 1 && (
                        <button
                          type="button"
                          onClick={() => onSell(highlightProduct, 1)}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl border-2 border-[#2D5A27] bg-white hover:bg-[#EBF5E8] text-xs sm:text-sm font-bold text-[#2D5A27] cursor-pointer whitespace-nowrap tabular-nums"
                        >
                          Sell 1 (${highlightedListing.price})
                        </button>
                      )}

                      {onClearHighlight && (
                        <button
                          type="button"
                          onClick={onClearHighlight}
                          aria-label="Hide ready-to-sell banner"
                          className="min-h-[40px] min-w-[40px] rounded-xl border border-[#DFD2B8] bg-white/80 hover:bg-white flex items-center justify-center text-[#6B5B4A] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* Live "What Just Happened?" Post-Sale Supply & Demand Lesson */}
              {lastSaleLesson && (
                <section
                  aria-live="polite"
                  className={`rounded-2xl border-2 p-4 shadow-xs ${
                    lastSaleLesson.isSmartSale
                      ? 'border-[#A7D7A0] bg-[#ECF8E9]'
                      : lastSaleLesson.deltaVsBase < 0
                      ? 'border-[#F2CE97] bg-[#FEF6E7]'
                      : 'border-[#D5C6AA] bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          lastSaleLesson.isSmartSale
                            ? 'bg-[#2D5A27] text-white'
                            : lastSaleLesson.deltaVsBase < 0
                            ? 'bg-[#D97706] text-white'
                            : 'bg-[#F4ECDC] text-[#4A3D2C]'
                        }`}
                      >
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                          What Just Happened? · Supply &amp; Demand Lesson
                        </div>
                        <h3
                          className={`font-[var(--font-display)] text-sm sm:text-base font-bold mt-0.5 ${
                            lastSaleLesson.isSmartSale
                              ? 'text-[#15803D]'
                              : lastSaleLesson.deltaVsBase < 0
                              ? 'text-[#B45309]'
                              : 'text-[#263A1F]'
                          }`}
                        >
                          {lastSaleLesson.headline}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#3F3528] leading-relaxed">
                          {lastSaleLesson.explanation}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums">
                          <span>
                            Earned: ${lastSaleLesson.earned} ({lastSaleLesson.quantity} × ${lastSaleLesson.unitPrice})
                          </span>
                          <span>
                            Shelves (Supply): {lastSaleLesson.supplyBefore}/5
                            {lastSaleLesson.supplyAfter > lastSaleLesson.supplyBefore
                              ? ` → ${lastSaleLesson.supplyAfter}/5`
                              : ''}
                          </span>
                          <span>Shoppers (Demand): {lastSaleLesson.demandLevel}/5</span>
                          {lastSaleLesson.bonusXp > 0 && (
                            <span className="text-[#15803D]">+{lastSaleLesson.bonusXp} Smart Seller XP</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {onDismissSaleLesson && (
                      <button
                        type="button"
                        onClick={onDismissSaleLesson}
                        aria-label="Dismiss Sale Lesson"
                        className="shrink-0 min-h-[34px] min-w-[34px] rounded-lg border border-[#D5C6AA] bg-white/80 flex items-center justify-center text-[#5C4B3A] hover:bg-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </section>
              )}

              {(hasMarketHelper || onOpenCrew) && (
                <section
                  aria-label="Market & Delivery Helper"
                  className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
                    hasMarketHelper
                      ? 'border-[#A7D7A0] bg-[#ECF8E9]'
                      : 'border-[#E2D4B8] bg-[#FAF4E8]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      {marketHelperStaff.roster
                        .slice(0, Math.max(1, marketHelperStaff.hired))
                        .map((mp, idx) => (
                          <div
                            key={idx}
                            className="w-10 h-11 rounded-xl border border-[#DFD2B8] bg-[#F4ECDC] flex items-center justify-center shrink-0 overflow-hidden"
                          >
                            <CustomFarmerPortrait
                              farmer={mp.avatar}
                              className="w-10 h-11"
                              showBackdrop={false}
                            />
                          </div>
                        ))}
                    </div>
                    <div className="min-w-0">
                      <div className="font-[var(--font-display)] text-sm font-bold text-[#263A1F] leading-tight">
                        {getFarmWorkerProfile(state, 'market_helper').name} · Market Helpers ({marketHelperStaff.hired}/{marketHelperStaff.needed})
                      </div>
                      <p className="text-xs font-semibold text-[#4A3D2C]">
                        {hasMarketHelper
                          ? `+${marketBonusPct}% sale bonus active on every product sold!${
                              marketHelperStaff.missing > 0
                                ? ` Hire +${marketHelperStaff.missing} more for your farm size to boost bonus further.`
                                : ''
                            }`
                          : 'Hire in Farm Crew for +12% extra coins per sale & 1-tap barnyard delivery.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {hasMarketHelper && onDeliverAnimalGoods && totalAnimalGoods > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          onDeliverAnimalGoods();
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        Deliver Animal Goods ({totalAnimalGoods} · +{marketBonusPct}%)
                      </button>
                    )}
                    {marketHelperStaff.missing > 0 && onOpenCrew && (
                      <button
                        type="button"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          onOpenCrew();
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#D97706]/60 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs font-bold text-[#92400E] cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        {hasMarketHelper ? `Hire Helper #${marketHelperStaff.hired + 1}` : 'Hire Market Helper'}
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* Section 1: Always-Visible Fresh Barnyard Goods (Eggs, Milk, Goat Milk, Wool, Trail Passes) */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Fresh Barnyard Goods (Eggs, Milk &amp; Wool)
                  </h3>
                  <span className="text-xs font-semibold text-[#2D5A27]">
                    Animals stay safe in your barnyard!
                  </span>
                </div>

                <div className="divide-y divide-[#E8DEC8] rounded-xl border border-[#DFD2B8] bg-white overflow-hidden">
                  {BARNYARD_PRODUCT_ORDER.map((id) => renderProductRow(id, { isBarnyard: true }))}
                </div>
              </section>

              {/* Section 1B: Wool Spinning & Seasonal Knitting Workshop + Crafted Wool Market Stalls */}
              <section className="space-y-3">
                {onCraftWoolItem && (
                  <WoolWorkshopPanel state={state} onCraftWoolItem={onCraftWoolItem} compact />
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Handcrafted Yarn &amp; Knitwear Stalls
                  </h3>
                  <span className="text-xs font-semibold text-[#6D28D9]">
                    Fall Sweaters &amp; Socks · Winter Hats, Scarves &amp; Gloves · Year-Round Blankets!
                  </span>
                </div>

                <div className="divide-y divide-[#E8DEC8] rounded-xl border border-[#DFD2B8] bg-white overflow-hidden">
                  {CRAFTED_WOOL_PRODUCT_ORDER.map((id) => renderProductRow(id, { isBarnyard: true }))}
                </div>
              </section>

              {/* Section 2: Harvested Farm Crops Ready to Sell */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Harvested Farm Crops
                  </h3>
                  <span className="text-xs font-medium text-[#6B5B4A]">
                    Keep Wheat &amp; Hay to feed your animals free!
                  </span>
                </div>

                {ownedCrops.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D5C6AA] bg-[#F6EFE0] p-4 text-center">
                    <p className="text-sm font-semibold text-[#4A3D2C]">
                      No harvested crops in your barn right now.
                    </p>
                    <p className="mt-1 text-xs text-[#6B5B4A]">
                      Till, plant, water, and harvest crops in your fields — then sell them here when Demand is high!
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E8DEC8] rounded-xl border border-[#DFD2B8] bg-white overflow-hidden">
                    {ownedCrops.map((id) => renderProductRow(id))}
                  </div>
                )}
              </section>

              {/* Section 2B: Farm Balance & Farm Supply Store (Compost & Backup Brushes) */}
              {onBuyCompost && (() => {
                const horsePen = state.animals.horses;
                const horseSpec = ANIMAL_SPECS.horses;
                const maxHorses = getPenMaxCount('horses', horsePen);
                const bagsPerManure = state.machinery.composter ? 3 : 2;
                const dailyFreeBags = horsePen.unlocked ? horsePen.count * bagsPerManure : 0;
                const canAdoptMoreHorses = horsePen.unlocked && horsePen.count < maxHorses;
                const plotsNeedingSoil = state.plots.filter((p) => !p.composted).length;
                return (
                  <section className="space-y-3">
                    <FarmBalancePanel state={state} compact />

                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                        Farm Supply Store (Backup Supplies)
                      </h3>
                      <span className="text-xs font-bold font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
                        Compost: {state.compostBags} · Brushes: {state.horseBrushes ?? 0} · {plotsNeedingSoil}/{state.plots.length} plots uncomposted
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#D8C5A0] bg-[#FFFDF7] p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-sm font-bold text-[#263A1F]">
                            <Sparkles className="w-4 h-4 text-[#2D5A27] shrink-0" />
                            <span>Store-Bought Organic Compost Bags</span>
                          </div>
                          <p className="text-xs text-[#5C4B3A] leading-relaxed">
                            Your {horsePen.unlocked ? horsePen.count : 0}/{maxHorses} horses make{' '}
                            <strong className="text-[#2D5A27]">{dailyFreeBags} FREE bags/day</strong> ({bagsPerManure} bags per manure pile).
                            Buy backup bags when your fields outpace your stable — or adopt more horses to save money every day!
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={state.coins < STORE_COMPOST_BAG_COST}
                            onClick={() => onBuyCompost(1)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white cursor-pointer disabled:opacity-45 whitespace-nowrap"
                          >
                            Buy 1 Bag (${STORE_COMPOST_BAG_COST})
                          </button>
                          <button
                            type="button"
                            disabled={state.coins < STORE_COMPOST_BUNDLE_COST}
                            onClick={() => onBuyCompost(3)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white cursor-pointer disabled:opacity-45 whitespace-nowrap"
                          >
                            Buy 3 Bags (${STORE_COMPOST_BUNDLE_COST})
                          </button>
                        </div>
                      </div>

                      {onBuyScarecrow && (() => {
                        const cov = getScarecrowCoverage(state);
                        const atMax = cov.owned >= MAX_SCARECROWS;
                        return (
                          <div className="pt-3 border-t border-[#E8DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2 text-sm font-bold text-[#263A1F]">
                                <ScarecrowIcon className="w-5 h-5 shrink-0" />
                                <span>
                                  Field Scarecrows ({cov.owned} owned · {cov.needed} needed for {cov.plantedPlots} crops)
                                </span>
                              </div>
                              <p className="text-xs text-[#5C4B3A] leading-relaxed">
                                Each Scarecrow protects <strong>{SCARECROW_COVERAGE_PLOTS} planted crop plots</strong> from hungry crows!{' '}
                                {cov.unprotectedPlots > 0 ? (
                                  <strong className="text-[#B45309]">
                                    {cov.unprotectedPlots} planted {cov.unprotectedPlots === 1 ? 'plot is' : 'plots are'} currently unprotected — add {cov.needed - cov.owned} more!
                                  </strong>
                                ) : (
                                  <strong className="text-[#15803D]">
                                    All planted crops are safely guarded (covers up to {cov.coveredPlots} plots)!
                                  </strong>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={atMax}
                              onClick={onBuyScarecrow}
                              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                                atMax
                                  ? 'bg-[#EFE6D4] border border-[#C9B38A] text-[#6B5B4A] opacity-60 cursor-not-allowed'
                                  : state.coins < SCARECROW_COST
                                  ? 'bg-[#EFE6D4] border border-[#C9B38A] text-[#6B5B4A] hover:bg-[#E7DBC4] cursor-pointer'
                                  : 'bg-[#B45309] hover:bg-[#92400E] text-white cursor-pointer'
                              }`}
                            >
                              {atMax ? `Max (${MAX_SCARECROWS})` : `Buy Scarecrow ($${SCARECROW_COST})`}
                            </button>
                          </div>
                        );
                      })()}

                      {onBuyHorseBrush && horsePen.unlocked && (
                        <div className="pt-3 border-t border-[#E8DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-sm font-bold text-[#263A1F]">
                              Spare Store Horse Brush ({state.horseBrushes ?? 0} in barn)
                            </div>
                            <p className="text-xs text-[#5C4B3A]">
                              Combing Pigs in the Pig Barn crafts brushes for <strong>$0</strong>, or buy a backup brush here if you have more horses than pigs.
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={state.coins < STORE_HORSE_BRUSH_COST}
                            onClick={onBuyHorseBrush}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9B798] bg-white hover:bg-[#F3EBD8] text-xs font-bold text-[#263A1F] cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                          >
                            Buy 1 Brush (${STORE_HORSE_BRUSH_COST})
                          </button>
                        </div>
                      )}

                      {onOpenHorses && (
                        <div className="rounded-lg border border-[#CFE2CA] bg-[#F1F8EF] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold text-[#1E4E24]">
                            {!horsePen.unlocked
                              ? `Resourceful Tip: Unlock Horses in the Barnyard to shovel manure and make FREE Compost Soil every day!`
                              : canAdoptMoreHorses
                              ? `Resourceful Tip: Adopt another horse ($${horseSpec.extraAnimalCost}) to get +${bagsPerManure} more FREE Compost bags every single morning (saves $${bagsPerManure * STORE_COMPOST_BAG_COST}/day)!`
                              : `Smart Farming: You have all ${maxHorses} horses making up to ${dailyFreeBags} FREE Compost bags every morning!`}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              farmAudio.playSfx('click');
                              onOpenHorses();
                            }}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white border border-[#BBD9B4] hover:bg-[#E7F3E4] text-[11px] font-bold text-[#2D5A27] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>{canAdoptMoreHorses ? 'Adopt / Visit Horses' : 'Visit Horse Stable'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                );
              })()}

              {/* Section 3: Today's Supply & Demand Price Board (with quick Sell 1 when in barn!) */}
              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Today&apos;s Supply &amp; Demand Board ({state.season})
                  </h3>
                  <button
                    type="button"
                    onClick={openLab}
                    className="text-xs font-bold text-[#2D5A27] hover:underline cursor-pointer"
                  >
                    How do prices change? Try the Farm Stand Lab →
                  </button>
                </div>
                <p className="text-xs text-[#6B5B4A] mb-3">
                  Compare orange <strong>Supply</strong> bars (shelves) with green <strong>Demand</strong> bars (shoppers). Green prices are higher than normal!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {allProducts.map((id) => {
                    const meta = PRODUCTS[id];
                    const listing = hydrateMarketListing(state.market[id]);
                    const count = state.barn[id] || 0;
                    const unitDelta = listing.price - listing.basePrice;
                    return (
                      <div
                        key={id}
                        className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 ${
                          listing.trend === 'high'
                            ? 'border-[#B7DFB0] bg-[#F5FBF3]'
                            : listing.trend === 'low'
                            ? 'border-[#F2CE97] bg-[#FFFBF2]'
                            : 'border-[#E5D9C3] bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ProductIcon id={id} className="w-7 h-7 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B241A] truncate">
                              <span className="truncate">{meta.name}</span>
                              {count > 0 && (
                                <span className="text-[10px] font-mono text-[#2D5A27] shrink-0">
                                  ({count} in barn)
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-bold text-[#6B5B4A]">
                              <span className="inline-flex items-center gap-1">
                                <span className="text-[#92400E]">S</span>
                                <span className="inline-flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <span
                                      key={n}
                                      className={`w-1.5 h-1.5 rounded-xs ${
                                        n <= listing.supplyLevel ? 'bg-[#D97706]' : 'bg-[#E5D9C3]'
                                      }`}
                                    />
                                  ))}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <span className="text-[#1E4E24]">D</span>
                                <span className="inline-flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <span
                                      key={n}
                                      className={`w-1.5 h-1.5 rounded-xs ${
                                        n <= listing.demandLevel ? 'bg-[#2D5A27]' : 'bg-[#DCE8D8]'
                                      }`}
                                    />
                                  ))}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <div
                              className={`font-[var(--font-mono)] text-sm font-bold tabular-nums ${
                                listing.trend === 'high'
                                  ? 'text-[#15803D]'
                                  : listing.trend === 'low'
                                  ? 'text-[#B45309]'
                                  : 'text-[#2B241A]'
                              }`}
                            >
                              ${listing.price}
                              <span className="text-[11px] font-normal text-[#75624E]">
                                /{meta.unitLabel}
                              </span>
                            </div>
                            <div className="text-[10px] font-bold font-[var(--font-mono)] tabular-nums text-[#75624E]">
                              {unitDelta > 0 ? (
                                <span className="text-[#15803D]">+${unitDelta} extra</span>
                              ) : unitDelta < 0 ? (
                                <span className="text-[#B45309]">-${Math.abs(unitDelta)} lower</span>
                              ) : (
                                <span>Steady</span>
                              )}
                            </div>
                          </div>

                          {count > 0 && (
                            <button
                              type="button"
                              onClick={() => onSell(id, 1)}
                              className="min-h-[34px] rounded-lg bg-[#2D5A27] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Sell 1
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Quick Golden Rule Reminder (Moved to Bottom to Create Space at Top) */}
              <div className="rounded-xl px-4 py-2.5 bg-[#F3ECDD] border border-[#E5D9C3] flex items-center gap-2 text-xs text-[#4A3D2C]">
                <Lightbulb className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>
                  <strong className="text-[#263A1F]">Supply &amp; Demand Rule:</strong> Few baskets on shelves (Low Supply) + lots of shoppers (High Demand) ={' '}
                  <strong className="text-[#15803D]">Higher Price!</strong> Selling eggs, milk, or wool keeps all your animals safe in the barnyard.
                </span>
              </div>
            </>
          ) : (
            /* Tab 2: Livestock Market — Sell Healthy Animals to Neighboring Farms */
            onSellAnimal && (
              <section className="space-y-4">
                <div className="rounded-xl border border-[#F2CE97] bg-[#FEF6E7] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B3E07]">
                  <span>
                    <strong>Looking to sell Eggs, Milk, or Wool without selling your animals?</strong> Switch back to the{' '}
                    <strong>Eggs, Milk, Wool &amp; Crops</strong> tab! Use this tab only when you want to sell an animal to a neighbor farm.
                  </span>
                  <button
                    type="button"
                    onClick={() => switchTab('goods')}
                    className="min-h-[34px] rounded-lg bg-[#2D5A27] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#23481E] cursor-pointer whitespace-nowrap"
                  >
                    Go to Eggs, Milk &amp; Wool
                  </button>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F] inline-flex items-center gap-2">
                    <PawPrint className="w-4 h-4 text-[#B45309]" />
                    <span>Livestock Market — Sell Animals</span>
                  </h3>
                  <span className="text-xs font-medium text-[#6B5B4A]">
                    An animal&apos;s worth grows with daily feeding, fresh water, and grooming!
                  </span>
                </div>

                {sellableAnimals.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D5C6AA] bg-[#F6EFE0] p-5 text-center text-xs font-medium text-[#6B5B4A]">
                    No animals available to sell right now. Visit the <strong>Animals</strong> tab to adopt Hens, Cows, Goats, Sheep, or Horses!
                  </div>
                ) : (
                  <div className="divide-y divide-[#E8DEC8] rounded-xl border border-[#DFD2B8] bg-white overflow-hidden">
                    {sellableAnimals.map((type) => {
                      const spec = ANIMAL_SPECS[type];
                      const pen = state.animals[type];
                      const offer = getAnimalSellPrice(type, pen);
                      const isConfirming = confirmAnimal === type;

                      return (
                        <div
                          key={type}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4"
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] border border-[#F2CE97] flex items-center justify-center shrink-0 mt-0.5">
                              <AnimalIcon type={type} className="w-8 h-8" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#2B241A]">
                                <span>{spec.name}</span>
                                <span className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                                  · {pen.count} in pasture · {offer.careScore}% Care
                                </span>
                              </div>
                              <div
                                className={`text-xs font-semibold mt-0.5 ${
                                  offer.isPrize
                                    ? 'text-[#15803D]'
                                    : offer.grade === 'Needs Care'
                                    ? 'text-[#B45309]'
                                    : 'text-[#2D5A27]'
                                }`}
                              >
                                {offer.grade} — {offer.tip}
                              </div>
                              <div className="mt-1.5 flex items-center gap-2 max-w-xs">
                                <div className="flex-1 h-1.5 rounded-full bg-[#E8DEC8] overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      offer.isPrize
                                        ? 'bg-[#15803D]'
                                        : offer.grade === 'Needs Care'
                                        ? 'bg-[#D97706]'
                                        : 'bg-[#2D5A27]'
                                    }`}
                                    style={{ width: `${offer.careScore}%` }}
                                  />
                                </div>
                                <span className="text-[10px] font-semibold text-[#6B5B4A] whitespace-nowrap">
                                  {[
                                    pen.fedToday ? 'Fed' : null,
                                    pen.wateredToday ? 'Watered' : null,
                                    pen.caredToday ? 'Brushed' : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ') || 'Not cared for today yet'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <div className="text-right mr-1">
                              <div className="font-[var(--font-mono)] font-bold text-sm text-[#2D5A27] tabular-nums">
                                ${offer.price} ea
                              </div>
                              <div className="text-[11px] text-[#75624E] font-[var(--font-mono)] tabular-nums">
                                Max ${offer.maxPrice}
                              </div>
                            </div>

                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSellAnimal(type);
                                    setConfirmAnimal(null);
                                  }}
                                  className="min-h-[40px] rounded-xl bg-[#2D5A27] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                                >
                                  Confirm (+${offer.price})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmAnimal(null)}
                                  className="min-h-[40px] rounded-xl border border-[#D5C6AA] bg-white px-3 py-1.5 text-xs font-bold text-[#5C4B3A] hover:bg-[#EFE6D4] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmAnimal(type)}
                                className="min-h-[40px] rounded-xl bg-[#D97706] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B45309] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                Sell 1 {spec.singular}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )
          )}
          {/* Bottom of Page Market Sections: Fair Prizes, Learn Supply & Demand, Eggs Milk & Crops, Sell Animals */}
          <section
            aria-label="Market Sections"
            className="rounded-2xl border border-[#DFD2B8] bg-[#EFE6D4] p-3 sm:p-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:justify-center gap-2">
              {onSellAnimal && onEnterJudging && onClaimRibbon && onOpenCareHut && (
                <button
                  type="button"
                  onClick={() => switchTab('fair')}
                  className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'fair'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'bg-[#FBF7EE] text-[#1E3A8A] border border-[#BFDBFE] hover:bg-[#EFF6FF]'
                  }`}
                >
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>Fair Prizes</span>
                  {claimableFairRibbons > 0 && (
                    <span
                      className={`font-[var(--font-mono)] text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        activeTab === 'fair' ? 'bg-white/20 text-white' : 'bg-[#1D4ED8] text-white'
                      }`}
                    >
                      {claimableFairRibbons}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={openLab}
                className="min-h-[42px] rounded-xl bg-[#2D5A27] px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#23481E] inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Learn Supply &amp; Demand</span>
              </button>

              {onSellAnimal && (
                <>
                  <button
                    type="button"
                    onClick={() => switchTab('goods')}
                    className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'goods'
                        ? 'bg-[#2D5A27] text-white shadow-xs'
                        : 'bg-[#FBF7EE] text-[#4A3D2C] border border-[#D5C6AA] hover:bg-white'
                    }`}
                  >
                    <ShoppingBasket className="w-4 h-4 shrink-0" />
                    <span>Eggs, Milk &amp; Crops</span>
                    <span
                      className={`font-[var(--font-mono)] text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        activeTab === 'goods' ? 'bg-white/20 text-white' : 'bg-[#EAE0CC] text-[#4A3D2C]'
                      }`}
                    >
                      {totalBarnGoods}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => switchTab('animals')}
                    className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      activeTab === 'animals'
                        ? 'bg-[#B45309] text-white shadow-xs'
                        : 'bg-[#FBF7EE] text-[#4A3D2C] border border-[#D5C6AA] hover:bg-white'
                    }`}
                  >
                    <PawPrint className="w-4 h-4 shrink-0" />
                    <span>Sell Animals</span>
                    <span
                      className={`font-[var(--font-mono)] text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        activeTab === 'animals' ? 'bg-white/20 text-white' : 'bg-[#EAE0CC] text-[#4A3D2C]'
                      }`}
                    >
                      {totalAnimalsCount}
                    </span>
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      {showLearnLab && <SupplyDemandModal onClose={() => setShowLearnLab(false)} />}
    </div>
  );

  if (asScreen) {
    return body;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6">
      {body}
    </div>
  );
};
