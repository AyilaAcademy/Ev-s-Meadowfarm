import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Leaf, Lock, Snowflake, Sparkles } from 'lucide-react';
import { PRODUCTS, WOOL_CRAFT_RECIPES } from '../game/data';
import { isWoolRecipeInSeason } from '../game/engine';
import { CraftedWoolProductId, FarmState, ProductId, WoolCraftRecipe } from '../game/types';
import { ProductIcon } from './FarmIcons';

interface WoolWorkshopPanelProps {
  state: FarmState;
  onCraftWoolItem: (recipeId: CraftedWoolProductId) => void;
  onGoToMarket?: (productId?: ProductId) => void;
  compact?: boolean;
}

const SpinningWheelSvg: React.FC<{
  spinTick: number;
  isSpinning: boolean;
  hasWool: boolean;
  hasYarn: boolean;
}> = ({ spinTick, isSpinning, hasWool, hasYarn }) => (
  <svg
    viewBox="0 0 132 104"
    className="w-[116px] h-[92px] sm:w-[132px] sm:h-[104px] drop-shadow-sm overflow-visible select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="spin-wheel-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#D98A46" />
        <stop offset="55%" stopColor="#A65E24" />
        <stop offset="100%" stopColor="#6E3B12" />
      </linearGradient>
      <linearGradient id="spin-yarn-spool" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C4B5FD" />
        <stop offset="55%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#5B21B6" />
      </linearGradient>
    </defs>

    {/* Floor shadow */}
    <ellipse cx="66" cy="96" rx="52" ry="5.5" fill="rgba(43, 28, 14, 0.2)" />

    {/* Wooden Spinning Wheel Bench Frame & Legs */}
    <path
      d="M24 91 L36 62 L94 62 L106 91"
      fill="none"
      stroke="#6E3B12"
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="26" y="57" width="76" height="8" rx="4" fill="url(#spin-wheel-wood)" stroke="#522B0D" strokeWidth="1.6" />
    {/* Wheel upright posts */}
    <path d="M40 58 L46 46 L52 58" fill="none" stroke="#854819" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Bobbin & spindle upright post on the right */}
    <rect x="92" y="34" width="6" height="25" rx="3" fill="#854819" stroke="#522B0D" strokeWidth="1.3" />
    {/* Distaff post holding fluffy white Merino wool */}
    <path d="M104 58 L108 18" fill="none" stroke="#854819" strokeWidth="3.2" strokeLinecap="round" />

    {/* Foot Treadle (rocks while spinning!) */}
    <g key={`treadle-${spinTick}`} className={isSpinning ? 'wool-treadle-rock' : undefined}>
      <rect x="44" y="85" width="38" height="5.5" rx="2.5" fill="#B45309" stroke="#522B0D" strokeWidth="1.2" />
      <line x1="63" y1="85" x2="51" y2="50" stroke="#A65E24" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Drive Cord connecting Big Wheel to Bobbin Spindle */}
    <path d="M46 21 L95 40 M46 72 L95 47" fill="none" stroke="#D6B484" strokeWidth="1.6" strokeDasharray="3 2" />

    {/* Fluffy White Merino Wool Cloud on the Distaff */}
    {(hasWool || isSpinning) && (
      <g opacity={hasWool || isSpinning ? 1 : 0.45}>
        <circle cx="109" cy="18" r="8" fill="#FAF8F3" stroke="#D6C9B4" strokeWidth="1.2" />
        <circle cx="115" cy="22" r="7" fill="#FFFDF9" stroke="#D6C9B4" strokeWidth="1.2" />
        <circle cx="104" cy="24" r="6.5" fill="#F5F1E8" stroke="#D6C9B4" strokeWidth="1.1" />
      </g>
    )}

    {/* Twisting Wool Thread Flowing onto the Spool & Wheel */}
    <path
      d="M106 27 Q99 34 95 42 Q76 34 62 32"
      fill="none"
      stroke={isSpinning ? '#A78BFA' : '#C4B5FD'}
      strokeWidth={isSpinning ? '2.6' : '1.9'}
      strokeLinecap="round"
    />

    {/* Spun Wool Yarn Bobbin on Spindle (pulses as yarn winds on!) */}
    <g key={`bobbin-${spinTick}`} className={isSpinning ? 'wool-yarn-wind' : undefined}>
      <rect x="85" y="38" width="20" height="11" rx="5.5" fill="url(#spin-yarn-spool)" stroke="#4C1D95" strokeWidth="1.4" />
      <path d="M89 41 Q95 44 101 41" fill="none" stroke="#EDE9FE" strokeWidth="1.2" opacity="0.85" />
      <path d="M89 45 Q95 48 101 45" fill="none" stroke="#DDD6FE" strokeWidth="1.2" opacity="0.85" />
    </g>

    {/* LARGE SPINNING WHEEL WITH WOOL YARN WRAPPED ON IT (spins on click!) */}
    <g transform="translate(46, 47)">
      <g key={`wheel-${spinTick}`} className={isSpinning ? 'wool-wheel-spin' : undefined}>
        {/* Invisible symmetric bounds circle so rotation stays dead-centered */}
        <circle cx="0" cy="0" r="33" fill="transparent" />

        {/* Wooden Spokes */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2={Math.cos((deg * Math.PI) / 180) * 28}
            y2={Math.sin((deg * Math.PI) / 180) * 28}
            stroke="#9A531E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ))}

        {/* Spun Wool Yarn Loops Wrapped Around the Wheel Spokes & Rim so kids clearly see the yarn spinning! */}
        {(hasYarn || hasWool || isSpinning) && (
          <g>
            {/* Fluffy cream raw wool tuft near one spoke */}
            <circle cx="15" cy="-11" r="6" fill="#FAF5FF" stroke="#C4B5FD" strokeWidth="1.3" />
            <circle cx="19" cy="-6" r="4.5" fill="#F3E8FF" stroke="#C4B5FD" strokeWidth="1.1" />
            {/* Wrapped purple wool yarn band around the wheel */}
            <circle
              cx="0"
              cy="0"
              r="21"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="4.2"
              strokeDasharray="18 10 14 12"
              strokeLinecap="round"
              opacity="0.92"
            />
            {/* Cozy yarn ball tucked onto the wheel hub */}
            <circle cx="-11" cy="11" r="7" fill="url(#spin-yarn-spool)" stroke="#4C1D95" strokeWidth="1.3" />
            <path d="M-15 8 Q-11 11 -7 8" fill="none" stroke="#EDE9FE" strokeWidth="1.2" />
            <path d="M-15 13 Q-11 16 -7 13" fill="none" stroke="#DDD6FE" strokeWidth="1.2" />
          </g>
        )}

        {/* Outer Wooden Rim */}
        <circle cx="0" cy="0" r="29" fill="none" stroke="url(#spin-wheel-wood)" strokeWidth="5.5" />
        <circle cx="0" cy="0" r="31.6" fill="none" stroke="#522B0D" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="26.3" fill="none" stroke="#522B0D" strokeWidth="1" />

        {/* Center Wooden Hub */}
        <circle cx="0" cy="0" r="6.2" fill="#B45309" stroke="#522B0D" strokeWidth="1.6" />
        <circle cx="0" cy="0" r="2.2" fill="#FDE68A" />
      </g>
    </g>

    {/* Sparkles around the wheel when spinning! */}
    {isSpinning && (
      <g>
        <path
          d="M16 14 Q17.3 19 22.3 20.3 Q17.3 21.6 16 26.6 Q14.7 21.6 9.7 20.3 Q14.7 19 16 14 Z"
          fill="#FDE047"
          stroke="#F59E0B"
          strokeWidth="0.8"
          className="sparkle-burst"
        />
        <path
          d="M84 10 Q85.3 15 90.3 16.3 Q85.3 17.6 84 22.6 Q82.7 17.6 77.7 16.3 Q82.7 15 84 10 Z"
          fill="#C4B5FD"
          stroke="#7C3AED"
          strokeWidth="0.8"
          className="sparkle-burst"
          style={{ animationDelay: '0.12s' }}
        />
        <path
          d="M118 44 Q119 48 123 49 Q119 50 118 54 Q117 50 113 49 Q117 48 118 44 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.7"
          className="sparkle-burst"
          style={{ animationDelay: '0.2s' }}
        />
      </g>
    )}
  </svg>
);

export const WoolWorkshopPanel: React.FC<WoolWorkshopPanelProps> = ({
  state,
  onCraftWoolItem,
  compact = false,
}) => {
  const [spinTick, setSpinTick] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [justCraftedId, setJustCraftedId] = useState<CraftedWoolProductId | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const craftedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
      if (craftedTimerRef.current !== null) {
        window.clearTimeout(craftedTimerRef.current);
      }
    };
  }, []);

  const woolQty = state.barn.wool || 0;
  const yarnQty = state.barn.yarn || 0;

  const spinRecipe = WOOL_CRAFT_RECIPES.find((r) => r.id === 'yarn')!;
  const yearRoundRecipes = WOOL_CRAFT_RECIPES.filter((r) => r.id === 'blanket');
  const autumnRecipes = WOOL_CRAFT_RECIPES.filter((r) => Array.isArray(r.seasons) && r.seasons.includes('Autumn'));
  const winterRecipes = WOOL_CRAFT_RECIPES.filter((r) => Array.isArray(r.seasons) && r.seasons.includes('Winter'));

  const handleSpinWool = () => {
    if (woolQty < spinRecipe.inputQty) return;
    setSpinTick((t) => t + 1);
    setIsSpinning(true);
    if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
    }, 1180);
    onCraftWoolItem('yarn');
  };

  const handleKnitItem = (recipeId: CraftedWoolProductId) => {
    setJustCraftedId(recipeId);
    if (craftedTimerRef.current !== null) window.clearTimeout(craftedTimerRef.current);
    craftedTimerRef.current = window.setTimeout(() => {
      setJustCraftedId((curr) => (curr === recipeId ? null : curr));
    }, 1400);
    onCraftWoolItem(recipeId);
  };

  const renderRecipeCard = (recipe: WoolCraftRecipe) => {
    const inSeason = isWoolRecipeInSeason(recipe.id, state.season);
    const haveInput = state.barn[recipe.inputProduct] || 0;
    const canCraft = inSeason && haveInput >= recipe.inputQty;
    const outQty = state.barn[recipe.id] || 0;
    const marketPrice = state.market[recipe.id]?.price ?? PRODUCTS[recipe.id].baseSellPrice;
    const isAutumnOnly = Array.isArray(recipe.seasons) && recipe.seasons.includes('Autumn');
    const isWinterOnly = Array.isArray(recipe.seasons) && recipe.seasons.includes('Winter');
    const isJustCrafted = justCraftedId === recipe.id;

    return (
      <div
        key={recipe.id}
        className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors ${
          isJustCrafted
            ? 'border-[#2D5A27] bg-[#ECF8E9] ring-2 ring-[#4ADE80]/45 shadow-sm'
            : inSeason
            ? canCraft
              ? 'border-[#C4B5FD] bg-white shadow-xs'
              : 'border-[#E6DBC4] bg-[#FFFDF8]'
            : 'border-dashed border-[#D8CCB4] bg-[#F7F2E7] opacity-85'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
              inSeason ? 'bg-[#F5F3FF] border-[#DDD6FE]' : 'bg-[#EFE8D8] border-[#DFD2B8]'
            }`}
          >
            <ProductIcon id={recipe.id} className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="font-[var(--font-display)] text-sm font-bold text-[#263A1F] leading-tight">
                {PRODUCTS[recipe.id].name}
              </h4>
              {isAutumnOnly && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    inSeason
                      ? 'bg-[#FFEDD5] text-[#C2410C]'
                      : 'bg-[#EFE6D5] text-[#785C3A]'
                  }`}
                >
                  <Leaf className="w-3 h-3" />
                  Fall Only
                </span>
              )}
              {isWinterOnly && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    inSeason
                      ? 'bg-[#E0F2FE] text-[#0369A1]'
                      : 'bg-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  <Snowflake className="w-3 h-3" />
                  Winter Only
                </span>
              )}
              {!isAutumnOnly && !isWinterOnly && (
                <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#15803D]">
                  All Seasons
                </span>
              )}
              {isJustCrafted && (
                <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold bg-[#2D5A27] text-white">
                  +1 Saved in Barn!
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-[#5C4B3A] leading-snug">{recipe.description}</p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold font-[var(--font-mono)] tabular-nums">
              <span className={haveInput >= recipe.inputQty ? 'text-[#6D28D9]' : 'text-[#B45309]'}>
                Uses {recipe.inputQty} {recipe.inputProduct === 'wool' ? 'Wool' : 'Yarn'}
              </span>
              <span className="text-[#2D5A27]">Market ~${marketPrice}</span>
              <span className="text-[#5C4B3A]">In barn: {outQty}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canCraft}
            onClick={() => handleKnitItem(recipe.id)}
            className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
              canCraft
                ? 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white shadow-xs'
                : 'bg-[#E7DFCE] text-[#7A6A55] cursor-not-allowed'
            }`}
          >
            {!inSeason ? (
              <>
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Unlocks in {isAutumnOnly ? 'Autumn' : 'Winter'}</span>
              </>
            ) : haveInput < recipe.inputQty ? (
              <span>Need {recipe.inputQty} Yarn</span>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Knit {recipe.shortName}</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Wool Spinning and Seasonal Knitting Workshop"
      className={`rounded-2xl border-2 border-[#C4B5FD] bg-gradient-to-br from-[#FAF5FF] via-[#FFFDF7] to-[#FEF7E6] shadow-sm ${
        compact ? 'p-4 space-y-4' : 'p-4 sm:p-5 space-y-5'
      }`}
    >
      {/* Header + Yarn & Wool Stash */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#6D28D9]">
              <Sparkles className="w-3.5 h-3.5" />
              Wool &amp; Yarn Workshop
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
              Current Season: {state.season}
            </span>
          </div>
          <h3 className="mt-1 font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
            Spin Wool into Yarn &amp; Knit Cozy Goods
          </h3>
          <p className="text-xs text-[#5C4B3A] leading-relaxed">
            Spin Soft Merino Wool into Spun Yarn anytime! Weave <strong>Blankets</strong> all year, knit{' '}
            <strong>Sweaters &amp; Socks</strong> in <strong>Autumn (Fall)</strong>, and knit{' '}
            <strong>Hats, Scarves &amp; Gloves</strong> in <strong>Winter</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="rounded-xl border border-[#DDD6FE] bg-white px-3 py-2 flex items-center gap-2">
            <ProductIcon id="wool" className="w-6 h-6 shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4A]">Wool</div>
              <div className="font-[var(--font-mono)] text-sm font-bold text-[#5B21B6] tabular-nums">{woolQty}</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#8B5CF6] shrink-0" />
          <div className="rounded-xl border border-[#DDD6FE] bg-white px-3 py-2 flex items-center gap-2">
            <ProductIcon id="yarn" className="w-6 h-6 shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4A]">Yarn</div>
              <div className="font-[var(--font-mono)] text-sm font-bold text-[#7C3AED] tabular-nums">{yarnQty}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Interactive Spinning Wheel with Wool & Yarn (Wool -> Yarn) */}
      <div className="rounded-2xl border-2 border-[#A78BFA] bg-white p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            disabled={woolQty < spinRecipe.inputQty}
            onClick={handleSpinWool}
            aria-label={
              woolQty >= spinRecipe.inputQty
                ? 'Tap spinning wheel to spin 1 Wool into 2 Yarn'
                : 'Shear sheep first to spin wool on the spinning wheel'
            }
            title={
              woolQty >= spinRecipe.inputQty
                ? 'Tap the Spinning Wheel to spin 1 Wool → 2 Yarn!'
                : 'Collect Wool from your sheep first'
            }
            className={`rounded-2xl border-2 px-2 py-1.5 flex items-center justify-center shrink-0 transition-all ${
              isSpinning
                ? 'border-[#7C3AED] bg-[#F3E8FF] ring-2 ring-[#A78BFA]/45 cursor-pointer'
                : woolQty >= spinRecipe.inputQty
                ? 'border-[#D8B4FE] bg-[#FAF5FF] hover:bg-[#F3E8FF] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-xs'
                : 'border-[#E6DBC4] bg-[#FAF6EE] opacity-80 cursor-not-allowed'
            }`}
          >
            <SpinningWheelSvg
              spinTick={spinTick}
              isSpinning={isSpinning}
              hasWool={woolQty > 0}
              hasYarn={yarnQty > 0}
            />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#7C3AED]">
                Step 1 · Spinning Wheel (Any Season)
              </span>
              {isSpinning && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#EDE9FE] px-2 py-0.5 text-[11px] font-extrabold text-[#6D28D9]">
                  <Sparkles className="w-3 h-3" />
                  Spinning +2 Yarn!
                </span>
              )}
            </div>
            <h4 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] mt-0.5">
              Spin 1 Soft Merino Wool → 2 Spun Wool Yarn
            </h4>
            <p className="text-xs text-[#5C4B3A] mt-0.5">
              {woolQty > 0
                ? `Tap the spinning wheel or button! You have ${woolQty} Wool ready (Yarn sells for ~$${state.market.yarn?.price ?? 34}).`
                : 'Shear your fluffy Merino sheep to gather Wool fleeces for the spinning wheel.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={woolQty < spinRecipe.inputQty}
          onClick={handleSpinWool}
          className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
            woolQty >= spinRecipe.inputQty
              ? 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-sm'
              : 'bg-[#E7DFCE] text-[#7A6A55] cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Spin 1 Wool → 2 Yarn</span>
        </button>
      </div>

      {/* Step 2: Seasonal & Year-Round Knitting Grid */}
      <div className="space-y-3.5">
        {/* Year-Round Blankets */}
        <div>
          <div className="text-xs font-bold text-[#263A1F] mb-2">
            Step 2A · Year-Round Loom (All Seasons)
          </div>
          <div className="grid grid-cols-1 gap-3">
            {yearRoundRecipes.map(renderRecipeCard)}
          </div>
        </div>

        {/* Autumn (Fall) Sweaters & Socks */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A3412]">
              <Leaf className="w-3.5 h-3.5" />
              <span>Step 2B · Fall / Autumn Knitting (Sweaters &amp; Socks)</span>
            </div>
            <span className="text-[11px] font-bold text-[#7C2D12]">
              {state.season === 'Autumn' ? 'Active Right Now!' : 'Open in Autumn'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {autumnRecipes.map(renderRecipeCard)}
          </div>
        </div>

        {/* Winter Hats, Scarves & Gloves */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369A1]">
              <Snowflake className="w-3.5 h-3.5" />
              <span>Step 2C · Winter Knitting (Hats, Scarves &amp; Gloves)</span>
            </div>
            <span className="text-[11px] font-bold text-[#075985]">
              {state.season === 'Winter' ? 'Active Right Now!' : 'Open in Winter'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {winterRecipes.map(renderRecipeCard)}
          </div>
        </div>
      </div>
    </section>
  );
};
