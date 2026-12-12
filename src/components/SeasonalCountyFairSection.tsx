import React, { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { PRODUCTS } from '../game/data';
import {
  getSeasonalFairEntryForCurrentSeason,
  previewSeasonalFairContest,
} from '../game/engine';
import {
  FarmState,
  ProductId,
  Season,
  SeasonalFairCategory,
  SeasonalFairEntry,
  SeasonalFairRibbonKind,
} from '../game/types';
import { ProductIcon } from './FarmIcons';

export interface SeasonPavilionTheme {
  season: Season;
  title: string;
  subtitle: string;
  emoji: string;
  bannerBg: string;
  bannerBorder: string;
  titleColor: string;
  subColor: string;
  buttonBg: string;
  buntingColors: [string, string, string, string];
}

export const SEASON_PAVILION_THEMES: Record<Season, SeasonPavilionTheme> = {
  Spring: {
    season: 'Spring',
    title: 'Spring Blossom County Fair Pavilion',
    subtitle: 'Fresh berries, sweet peas, spring eggs & hand-spun wool!',
    emoji: '🌸',
    bannerBg: 'from-[#ECF8E9] via-[#FFF9F2] to-[#FCE7F3]',
    bannerBorder: 'border-[#86C784]',
    titleColor: 'text-[#1E4E24]',
    subColor: 'text-[#3F5E42]',
    buttonBg: 'bg-[#2D5A27] hover:bg-[#23481E]',
    buntingColors: ['#EC4899', '#2D5A27', '#F59E0B', '#38BDF8'],
  },
  Summer: {
    season: 'Summer',
    title: 'Summer Sunburst County Fair Pavilion',
    subtitle: 'Sweet corn, sun-ripened tomatoes, creamy milk & blue ribbons!',
    emoji: '🌻',
    bannerBg: 'from-[#FEF3C7] via-[#FFFBEB] to-[#FFEDD5]',
    bannerBorder: 'border-[#EAB308]',
    titleColor: 'text-[#78350F]',
    subColor: 'text-[#6B4E23]',
    buttonBg: 'bg-[#D97706] hover:bg-[#B45309]',
    buntingColors: ['#DC2626', '#F59E0B', '#1D4ED8', '#16A34A'],
  },
  Autumn: {
    season: 'Autumn',
    title: 'Autumn Harvest County Fair Pavilion',
    subtitle: 'Prize pumpkins, golden wheat, cozy fall sweaters & warm socks!',
    emoji: '🎃',
    bannerBg: 'from-[#FFEDD5] via-[#FEF3C7] to-[#FEE2E2]',
    bannerBorder: 'border-[#EA580C]',
    titleColor: 'text-[#7C2D12]',
    subColor: 'text-[#6C3A21]',
    buttonBg: 'bg-[#C2410C] hover:bg-[#9A3412]',
    buntingColors: ['#EA580C', '#B91C1C', '#D97706', '#2D5A27'],
  },
  Winter: {
    season: 'Winter',
    title: 'Winter Frost & Wool County Fair Pavilion',
    subtitle: 'Hand-knitted scarves, mittens, winter hats & frosty kale!',
    emoji: '❄️',
    bannerBg: 'from-[#E0F2FE] via-[#F8FAFC] to-[#E0E7FF]',
    bannerBorder: 'border-[#60A5FA]',
    titleColor: 'text-[#1E3A8A]',
    subColor: 'text-[#3B4F78]',
    buttonBg: 'bg-[#1D4ED8] hover:bg-[#1E40AF]',
    buntingColors: ['#1D4ED8', '#DC2626', '#0EA5E9', '#15803D'],
  },
};

const ALL_PRODUCT_IDS = Object.keys(PRODUCTS) as ProductId[];

export const SeasonalRibbonSvg: React.FC<{
  ribbon: SeasonalFairRibbonKind;
  size?: 'sm' | 'md';
}> = ({ ribbon, size = 'md' }) => {
  const palette =
    ribbon === 'sunbeam'
      ? {
          outer: '#F59E0B',
          inner: '#FEF3C7',
          tail: '#D97706',
          tail2: '#FBBF24',
          text: '#78350F',
          label: 'SUN',
        }
      : ribbon === 'blue'
      ? {
          outer: '#1D4ED8',
          inner: '#DBEAFE',
          tail: '#1E40AF',
          tail2: '#2563EB',
          text: '#1E3A8A',
          label: 'BLUE',
        }
      : ribbon === 'red'
      ? {
          outer: '#DC2626',
          inner: '#FEE2E2',
          tail: '#991B1B',
          tail2: '#EF4444',
          text: '#7F1D1D',
          label: 'RED',
        }
      : {
          outer: '#94A3B8',
          inner: '#FFFFFF',
          tail: '#64748B',
          tail2: '#CBD5E1',
          text: '#334155',
          label: '3RD',
        };

  return (
    <svg
      viewBox="0 0 64 78"
      className={size === 'sm' ? 'w-10 h-12 shrink-0' : 'w-12 h-14 shrink-0'}
      aria-hidden="true"
    >
      <polygon points="19,44 10,75 23,67 30,75 30,44" fill={palette.tail} />
      <polygon points="45,44 54,75 41,67 34,75 34,44" fill={palette.tail2} />
      <circle cx="32" cy="28" r="22" fill={palette.outer} stroke="#FFFFFF" strokeWidth="2.2" />
      <circle cx="32" cy="28" r="15.5" fill={palette.inner} stroke={palette.outer} strokeWidth="1.5" />
      <text
        x="32"
        y="31.5"
        textAnchor="middle"
        fill={palette.text}
        fontSize="10"
        fontWeight="900"
      >
        {palette.label}
      </text>
    </svg>
  );
};

export const PavilionBuntingSvg: React.FC<{ colors: [string, string, string, string] }> = ({
  colors,
}) => (
  <svg
    viewBox="0 0 480 26"
    preserveAspectRatio="none"
    className="w-full h-5 sm:h-6 block"
    aria-hidden="true"
  >
    <path d="M0 3 Q 240 15 480 3" fill="none" stroke="#8C6E52" strokeWidth="2" />
    {Array.from({ length: 16 }).map((_, idx) => {
      const x = idx * 30 + 2;
      const color = colors[idx % colors.length];
      return <polygon key={idx} points={`${x},5 ${x + 26},5 ${x + 13},24`} fill={color} />;
    })}
  </svg>
);

export const BarnWallRibbonRack: React.FC<{
  entries: SeasonalFairEntry[];
  compact?: boolean;
}> = ({ entries, compact = false }) => {
  return (
    <div
      className="rounded-2xl border-2 border-[#7C4A27] bg-gradient-to-b from-[#9A5F37] via-[#864E29] to-[#74401F] p-3.5 sm:p-4 text-[#FFF7E8] shadow-inner"
      aria-label="Barn Wall County Fair Ribbon Rack"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#B97B4F]/40">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#FCD34D] shrink-0" />
          <span className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#FFFBEB]">
            Barn Wall Ribbon Rack
          </span>
        </div>
        <span className="font-[var(--font-mono)] text-[11px] font-bold text-[#FDE68A] tabular-nums">
          {entries.length} {entries.length === 1 ? 'Ribbon' : 'Ribbons'} Displayed
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="pt-3 text-xs font-medium text-[#FDEFD8]/90">
          Your warm wooden barn wall is ready! Enter one prize crop, knitted wool craft, or livestock product each season to hang your Sunbeam, Blue, Red, or White ribbons here.
        </p>
      ) : (
        <div
          className={`pt-3 grid gap-2.5 ${
            compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {(compact ? entries.slice(0, 4) : entries).map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-[#C68E5E]/50 bg-[#5C3116]/75 px-3 py-2 flex items-center gap-2.5 shadow-xs"
            >
              <SeasonalRibbonSvg ribbon={entry.ribbon} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#FFFBEB] truncate">
                  {entry.ribbon === 'sunbeam'
                    ? 'Golden Sunbeam'
                    : entry.ribbon === 'blue'
                    ? 'Blue Champion'
                    : entry.ribbon === 'red'
                    ? 'Red Champion'
                    : 'White Champion'}
                </div>
                <div className="text-[11px] font-semibold text-[#FDE68A] truncate">
                  {entry.productName}
                </div>
                <div className="text-[10px] font-medium text-[#F3D7B6] font-[var(--font-mono)] tabular-nums">
                  {entry.season} Yr {entry.year} · {entry.ribbon === 'sunbeam' ? 'Sunbeam' : `${entry.score}/100`}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const SeasonalFairGateBanner: React.FC<{
  state: FarmState;
  onOpenFair: () => void;
}> = ({ state, onOpenFair }) => {
  const theme = SEASON_PAVILION_THEMES[state.season];
  const currentEntry = getSeasonalFairEntryForCurrentSeason(state);
  const totalRibbons = (state.seasonalFairEntries ?? []).length;

  return (
    <div
      className={`max-w-4xl mx-auto rounded-xl border-2 ${theme.bannerBorder} bg-gradient-to-r ${theme.bannerBg} overflow-hidden shadow-xs`}
    >
      <PavilionBuntingSvg colors={theme.buntingColors} />
      <div className="px-3.5 pb-3 pt-1 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl leading-none shrink-0" role="img" aria-hidden="true">
            {theme.emoji}
          </span>
          <div className="min-w-0">
            <div className={`font-[var(--font-display)] text-xs sm:text-sm font-bold ${theme.titleColor} truncate`}>
              {theme.title}
            </div>
            <p className={`text-[11px] font-semibold ${theme.subColor} truncate`}>
              {currentEntry
                ? `Entered ${currentEntry.productName} · Won ${currentEntry.ribbonTitle}! (${totalRibbons} on Barn Wall)`
                : `${theme.subtitle} Enter 1 prize item this ${state.season}!`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            onOpenFair();
          }}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs ${theme.buttonBg}`}
        >
          <Trophy className="w-3.5 h-3.5 shrink-0" />
          <span>{currentEntry ? `Barn Wall (${totalRibbons})` : 'Enter County Fair'}</span>
        </button>
      </div>
    </div>
  );
};

interface SeasonalCountyFairSectionProps {
  state: FarmState;
  onEnterSeasonalContest: (
    productId: ProductId | 'sunbeam_sample'
  ) => SeasonalFairEntry | undefined;
}

const CONFETTI_PIECES = [
  { left: '8%', bg: '#F59E0B', delay: '0ms', rotate: '-18deg' },
  { left: '17%', bg: '#EC4899', delay: '60ms', rotate: '22deg' },
  { left: '28%', bg: '#22C55E', delay: '120ms', rotate: '-12deg' },
  { left: '39%', bg: '#3B82F6', delay: '40ms', rotate: '30deg' },
  { left: '50%', bg: '#EAB308', delay: '90ms', rotate: '-25deg' },
  { left: '61%', bg: '#EF4444', delay: '150ms', rotate: '16deg' },
  { left: '72%', bg: '#8B5CF6', delay: '30ms', rotate: '-20deg' },
  { left: '83%', bg: '#10B981', delay: '110ms', rotate: '24deg' },
  { left: '92%', bg: '#F97316', delay: '70ms', rotate: '-14deg' },
];

export const SeasonalCountyFairSection: React.FC<SeasonalCountyFairSectionProps> = ({
  state,
  onEnterSeasonalContest,
}) => {
  const theme = SEASON_PAVILION_THEMES[state.season];
  const currentEntry = getSeasonalFairEntryForCurrentSeason(state);
  const allEntries = state.seasonalFairEntries ?? [];

  const [categoryTab, setCategoryTab] = useState<SeasonalFairCategory>('crop');
  const [selectedItem, setSelectedItem] = useState<ProductId | 'sunbeam_sample' | null>(null);
  const [celebrationEntry, setCelebrationEntry] = useState<SeasonalFairEntry | null>(null);

  const itemsByCategory = useMemo(() => {
    const grouped: Record<SeasonalFairCategory, ProductId[]> = {
      crop: [],
      wool: [],
      livestock: [],
    };
    ALL_PRODUCT_IDS.forEach((id) => {
      const cat = PRODUCTS[id].category;
      if (cat === 'crop') grouped.crop.push(id);
      else if (cat === 'crafted') grouped.wool.push(id);
      else grouped.livestock.push(id);
    });
    (Object.keys(grouped) as SeasonalFairCategory[]).forEach((k) => {
      grouped[k].sort((a, b) => (state.barn[b] || 0) - (state.barn[a] || 0));
    });
    return grouped;
  }, [state.barn]);

  const anyBarnItemOwned = useMemo(
    () => ALL_PRODUCT_IDS.some((id) => (state.barn[id] || 0) > 0),
    [state.barn]
  );

  const activeCategoryItems = itemsByCategory[categoryTab];
  const effectiveSelected: ProductId | 'sunbeam_sample' | null = useMemo(() => {
    if (selectedItem && selectedItem !== 'sunbeam_sample' && (state.barn[selectedItem] || 0) > 0) {
      return selectedItem;
    }
    const ownedInTab = activeCategoryItems.find((id) => (state.barn[id] || 0) > 0);
    if (ownedInTab) return ownedInTab;
    const anyOwned = ALL_PRODUCT_IDS.find((id) => (state.barn[id] || 0) > 0);
    if (anyOwned) return anyOwned;
    return 'sunbeam_sample';
  }, [selectedItem, state.barn, activeCategoryItems]);

  const livePreview = useMemo(() => {
    if (!effectiveSelected) return null;
    return previewSeasonalFairContest(state, effectiveSelected);
  }, [state, effectiveSelected]);

  const handleEnterClick = () => {
    if (!effectiveSelected || currentEntry) return;
    const result = onEnterSeasonalContest(effectiveSelected);
    if (result) {
      setCelebrationEntry(result);
      if (result.ribbon === 'sunbeam' || result.ribbon === 'blue') {
        window.setTimeout(() => farmAudio.playSfx('cow'), 350);
        window.setTimeout(() => farmAudio.playSfx('sheep'), 800);
        window.setTimeout(() => farmAudio.playSfx('chicken'), 1200);
      }
    }
  };

  return (
    <section
      aria-label="Seasonal County Fair Pavilion"
      className={`relative rounded-2xl border-2 ${theme.bannerBorder} bg-gradient-to-br ${theme.bannerBg} overflow-hidden shadow-sm`}
    >
      {/* Festive Seasonal Pennant Bunting */}
      <PavilionBuntingSvg colors={theme.buntingColors} />

      <div className="p-4 sm:p-5 space-y-4">
        {/* Pavilion Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/90 border border-[#DFD2B8] flex items-center justify-center text-3xl shrink-0 shadow-xs">
              <span role="img" aria-hidden="true">
                {theme.emoji}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6B5B4A]">
                {state.season} Year {state.year} · 1 Entry Per Season
              </div>
              <h3 className={`font-[var(--font-display)] text-lg sm:text-xl font-bold ${theme.titleColor} leading-tight`}>
                {theme.title}
              </h3>
              <p className={`text-xs sm:text-sm font-medium ${theme.subColor} mt-0.5`}>
                {theme.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Celebration Confetti & Animal Cheers Banner right after entering! */}
        {celebrationEntry && (
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4 shadow-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-8 overflow-hidden" aria-hidden="true">
              {CONFETTI_PIECES.map((piece, idx) => (
                <span
                  key={idx}
                  className="absolute top-1 w-2.5 h-2.5 rounded-xs animate-bounce"
                  style={{
                    left: piece.left,
                    backgroundColor: piece.bg,
                    animationDelay: piece.delay,
                    transform: `rotate(${piece.rotate})`,
                  }}
                />
              ))}
            </div>
            <div className="relative flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3 min-w-0">
                <SeasonalRibbonSvg ribbon={celebrationEntry.ribbon} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[#B45309]">
                    {celebrationEntry.ribbon === 'sunbeam'
                      ? 'Moo! Baa! Cluck! The Whole Barnyard Cheers!'
                      : 'County Fair Judging Results Are In!'}
                  </div>
                  <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                    {celebrationEntry.ribbonTitle}
                  </div>
                  <p className="text-xs font-medium text-[#574938] mt-0.5">
                    Entered <strong>{celebrationEntry.productName}</strong> · Earned +${celebrationEntry.rewardCoins} &amp; +{celebrationEntry.rewardXp} XP! Hung proudly on your Barn Wall!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCelebrationEntry(null)}
                className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D5C6AA] bg-white text-xs font-bold text-[#4A3D2C] hover:bg-[#F4ECDC] cursor-pointer"
              >
                Yay!
              </button>
            </div>
          </div>
        )}

        {/* Current Season Entry Status OR Entry Picker */}
        {currentEntry ? (
          <div className="rounded-2xl border border-[#C5DFC0] bg-white/95 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SeasonalRibbonSvg ribbon={currentEntry.ribbon} />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{state.season} Entry Complete · Hung on Your Barn Wall!</span>
                </div>
                <div className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                  {currentEntry.ribbonTitle} — {currentEntry.productName}
                </div>
                <p className="text-xs text-[#574938] mt-0.5">{currentEntry.judgeNote}</p>
              </div>
            </div>
            {currentEntry.ribbon !== 'sunbeam' && (
              <div className="flex items-center gap-2 text-xs font-bold font-[var(--font-mono)] tabular-nums text-[#1E3A8A]">
                <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE]">
                  Score {currentEntry.score}/100
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#DFD2B8] bg-white/95 p-4 space-y-3.5">
            {/* Judging explanation */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                  Pick 1 Prize Item for the {state.season} Contest
                </h4>
                <p className="text-xs text-[#574938]">
                  Pick any harvested crop, knitted wool craft, or livestock good from your Barn. Judges score Item Quality, Care Steps (brushing/trimming), and Crafting Tier to award Blue, Red, or White Champion Ribbons!
                </p>
              </div>
            </div>

            {/* Category Tabs: Prize Crops / Knitted Wool / Livestock Products */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'crop', label: 'Prize Crops', emoji: '🥕' },
                  { id: 'wool', label: 'Knitted Wool', emoji: '🧶' },
                  { id: 'livestock', label: 'Livestock Goods', emoji: '🥛' },
                ] as const
              ).map((tab) => {
                const ownedCount = itemsByCategory[tab.id].reduce(
                  (sum, id) => sum + ((state.barn[id] || 0) > 0 ? 1 : 0),
                  0
                );
                const active = categoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setCategoryTab(tab.id);
                    }}
                    className={`min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#2D5A27] text-white shadow-xs'
                        : 'bg-[#FAF5EA] border border-[#DFD2B8] text-[#4A3D2C] hover:bg-[#EFE6D4]'
                    }`}
                  >
                    <span aria-hidden="true">{tab.emoji}</span>
                    <span className="truncate">{tab.label}</span>
                    <span className="font-[var(--font-mono)] text-[11px] opacity-85 tabular-nums">
                      ({ownedCount})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selectable Items Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {activeCategoryItems.map((id) => {
                const qty = state.barn[id] || 0;
                const canSelect = qty > 0;
                const isSelected = effectiveSelected === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!canSelect}
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setSelectedItem(id);
                    }}
                    className={`min-h-[54px] rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 text-left transition-all ${
                      isSelected
                        ? 'border-[#D97706] bg-[#FFFBEB] ring-2 ring-[#F59E0B]/40 cursor-pointer'
                        : canSelect
                        ? 'border-[#DFD2B8] bg-white hover:border-[#2D5A27] cursor-pointer'
                        : 'border-[#EDE4D3] bg-[#F8F5EE] opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <ProductIcon id={id} className="w-7 h-7 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#263A1F] truncate">
                        {PRODUCTS[id].name}
                      </div>
                      <div className="text-[10px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                        {qty > 0 ? `In Barn: ${qty}` : 'Need 1'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Gentle helper when barn is completely empty */}
            {!anyBarnItemOwned && (
              <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]">
                Your Barn is still warming up! Harvest crops, gather animal goods, or enter the Fair Sunbeam Basket below!
              </div>
            )}

            {/* Live Rubric Preview & Enter Button */}
            <div className="pt-1 flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-[#EFE6D4]">
              {livePreview && effectiveSelected ? (
                effectiveSelected === 'sunbeam_sample' ? (
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#78350F]">
                    <SeasonalRibbonSvg ribbon="sunbeam" size="sm" />
                    <div>
                      <div className="font-bold text-[#92400E]">
                        Fair Sunbeam Basket: Golden Sunbeam Participant Ribbon!
                      </div>
                      <div>
                        Includes confetti burst, happy animal cheers, +${livePreview.rewardCoins} &amp; +{livePreview.rewardXp} XP!
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold font-[var(--font-mono)] tabular-nums">
                    <span className="px-2.5 py-1 rounded-lg bg-[#FAF5EA] border border-[#DFD2B8] text-[#263A1F]">
                      Quality {livePreview.qualityScore}/40
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#FAF5EA] border border-[#DFD2B8] text-[#263A1F]">
                      Care Steps {livePreview.careScore}/35
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#FAF5EA] border border-[#DFD2B8] text-[#263A1F]">
                      Craft Tier {livePreview.craftTierScore}/25
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#93C5FD] text-[#1E3A8A]">
                      Projected: {livePreview.ribbon.toUpperCase()} ({livePreview.score}/100)
                    </span>
                  </div>
                )
              ) : (
                <div className="text-xs font-semibold text-[#6B5B4A]">
                  Harvest a crop, gather milk/eggs, or knit a wool craft in your Barn to enter County Fair judging!
                </div>
              )}

              <button
                type="button"
                disabled={!effectiveSelected || !livePreview}
                onClick={handleEnterClick}
                className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-sm transition-colors ${
                  effectiveSelected && livePreview
                    ? effectiveSelected === 'sunbeam_sample'
                      ? 'bg-[#D97706] hover:bg-[#B45309] cursor-pointer'
                      : 'bg-[#1D4ED8] hover:bg-[#1E40AF] cursor-pointer'
                    : 'bg-[#C9B798] cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {effectiveSelected
                    ? `Enter ${
                        effectiveSelected === 'sunbeam_sample'
                          ? 'Sunbeam Basket'
                          : PRODUCTS[effectiveSelected].name
                      }`
                    : 'Choose an Item First'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Barn Wall Ribbon Rack */}
        <BarnWallRibbonRack entries={allEntries} />
      </div>
    </section>
  );
};
