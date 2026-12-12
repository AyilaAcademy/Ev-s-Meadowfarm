import React from 'react';
import { ChevronRight } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { getSeasonalFairEntryForCurrentSeason } from '../game/engine';
import { FarmDayPhase, FarmState, Season } from '../game/types';
import { SHIFT_EMOJI_META } from './FarmBasketModal';
import { SEASON_PAVILION_THEMES } from './SeasonalCountyFairSection';

/** Pretty illustrated woven wicker farm basket brimming with meadow harvests */
export const WickerFarmBasketIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Soft sunlit backdrop */}
    <circle cx="32" cy="34" r="26" fill="#FFF4D6" />
    {/* Woven arched basket handle */}
    <path
      d="M17 32 C17 14, 47 14, 47 32"
      stroke="#8D5524"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    <path
      d="M19.5 31 C19.5 17.5, 44.5 17.5, 44.5 31"
      stroke="#C98A4B"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeDasharray="3 3"
    />

    {/* Golden wheat stalk peeking out left */}
    <path d="M19 31 L14 18" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="14.5" cy="18.5" rx="2.3" ry="3.6" transform="rotate(-22 14.5 18.5)" fill="#F59E0B" />
    <ellipse cx="16.5" cy="23" rx="2.1" ry="3.2" transform="rotate(-22 16.5 23)" fill="#FBBF24" />

    {/* Fresh milk bottle peeking out center-left */}
    <rect x="21" y="19" width="9" height="14" rx="2.8" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
    <rect x="22.8" y="16" width="5.4" height="3.5" rx="1.2" fill="#E0F2FE" stroke="#60A5FA" strokeWidth="1.2" />
    <rect x="22.5" y="25" width="6" height="3.5" rx="1" fill="#DBEAFE" />

    {/* Farm fresh egg peeking out center-right */}
    <ellipse cx="35.5" cy="25.5" rx="5.2" ry="6.6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.3" />
    <ellipse cx="33.8" cy="23.5" rx="1.3" ry="2.1" fill="#FFFFFF" opacity="0.8" />

    {/* Ripe red strawberry peeking out right */}
    <path
      d="M44 21 C48.5 21, 50.5 25.5, 48.5 29.8 C47.3 32.3, 45.2 33.5, 44 33.5 C42.8 33.5, 40.7 32.3, 39.5 29.8 C37.5 25.5, 39.5 21, 44 21 Z"
      fill="#EF4444"
      stroke="#B91C1C"
      strokeWidth="1.2"
    />
    <path d="M40.5 21.8 L44 20 L47.5 21.8 L45.5 23 L44 21.8 L42.5 23 Z" fill="#16A34A" />
    <circle cx="42.5" cy="25.8" r="0.8" fill="#FEF08A" />
    <circle cx="45.6" cy="26.2" r="0.8" fill="#FEF08A" />
    <circle cx="44" cy="29.1" r="0.8" fill="#FEF08A" />

    {/* Basket body */}
    <path
      d="M11 31 H53 L48.5 50 C47.8 53, 45.4 55, 42.3 55 H21.7 C18.6 55, 16.2 53, 15.5 50 L11 31 Z"
      fill="#D49553"
      stroke="#7C4718"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Woven horizontal & vertical ribs */}
    <path d="M13 38.5 H51" stroke="#9A5B25" strokeWidth="1.8" />
    <path d="M14.8 46 H49.2" stroke="#9A5B25" strokeWidth="1.8" />
    <path d="M22 31.5 L24 54.5" stroke="#8D5524" strokeWidth="1.6" />
    <path d="M32 31.5 L32 54.5" stroke="#8D5524" strokeWidth="1.6" />
    <path d="M42 31.5 L40 54.5" stroke="#8D5524" strokeWidth="1.6" />
    {/* Woven rim lip */}
    <rect x="9" y="28.5" width="46" height="5.5" rx="2.75" fill="#B77435" stroke="#7C4718" strokeWidth="2" />
    <path d="M15 31.2 H49" stroke="#F4CFA0" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="4 4" />
  </svg>
);

/** Pretty illustrated striped County Fair Pavilion tent with seasonal colors & ribbon star */
export const CountyFairPavilionIcon: React.FC<{
  season: Season;
  className?: string;
}> = ({ season, className = 'w-11 h-11' }) => {
  const palette =
    season === 'Spring'
      ? { stripe: '#EC4899', roofDark: '#BE185D', badge: '#2D5A27', bg: '#FCE7F3' }
      : season === 'Summer'
      ? { stripe: '#DC2626', roofDark: '#991B1B', badge: '#D97706', bg: '#FEF3C7' }
      : season === 'Autumn'
      ? { stripe: '#EA580C', roofDark: '#9A3412', badge: '#B45309', bg: '#FFEDD5' }
      : { stripe: '#2563EB', roofDark: '#1E40AF', badge: '#0284C7', bg: '#E0F2FE' };

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="34" r="26" fill={palette.bg} />
      {/* Top flagpole & pennant */}
      <line x1="32" y1="8" x2="32" y2="17" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 8.5 L44 12 L32 15.5 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" strokeLinejoin="round" />

      {/* Pavilion Tent Walls */}
      <rect x="13" y="31" width="38" height="22" rx="2" fill="#FFFDF7" stroke="#9A7B56" strokeWidth="2" />
      {/* Wooden posts & warm open fair archway */}
      <path
        d="M23 53 V39 C23 34.5, 41 34.5, 41 39 V53 Z"
        fill="#FDE68A"
        stroke="#B45309"
        strokeWidth="1.8"
      />
      {/* Hanging prize ribbon rosette inside pavilion */}
      <circle cx="32" cy="43" r="4.6" fill={palette.badge} stroke="#FFFFFF" strokeWidth="1.4" />
      <path d="M30 47 L28.5 52 L31.2 50.5 Z" fill={palette.badge} />
      <path d="M34 47 L35.5 52 L32.8 50.5 Z" fill={palette.badge} />
      <circle cx="32" cy="43" r="1.8" fill="#FEF08A" />

      {/* Striped Pavilion Roof */}
      <path
        d="M32 15 L55 31 H9 L32 15 Z"
        fill="#FFFDF7"
        stroke={palette.roofDark}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Left & center & right roof stripes */}
      <path d="M32 15 L23 31 H13 L32 15 Z" fill={palette.stripe} />
      <path d="M32 15 L37.5 31 H26.5 L32 15 Z" fill={palette.stripe} />
      <path d="M32 15 L51 31 H41 L32 15 Z" fill={palette.stripe} />
      {/* Scalloped awning trim */}
      <path
        d="M9 31 Q13.5 35.5 18 31 Q22.5 35.5 27 31 Q31.5 35.5 36 31 Q40.5 35.5 45 31 Q49.5 35.5 55 31"
        stroke={palette.roofDark}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Ground line */}
      <path d="M9 53 H55" stroke="#8B6F4E" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

interface FarmGateQuickStripProps {
  state: FarmState;
  shiftPhase: FarmDayPhase;
  onOpenFarmBasket: () => void;
  onOpenFair: () => void;
}

/**
 * Pretty, compact 2-card Farm Gate strip placed at the top of the scrollable
 * Fields and Animals screens so kids can spot and tap the K. K.'s Café Farm Basket
 * crate and Seasonal County Fair Pavilion right away without cluttering fixed bars.
 */
export const FarmGateQuickStrip: React.FC<FarmGateQuickStripProps> = ({
  state,
  shiftPhase,
  onOpenFarmBasket,
  onOpenFair,
}) => {
  const shiftInfo = SHIFT_EMOJI_META[shiftPhase];
  const fairTheme = SEASON_PAVILION_THEMES[state.season];
  const currentSeasonEntry = getSeasonalFairEntryForCurrentSeason(state);

  return (
    <div className="shrink-0 w-full px-2.5 sm:px-4 pt-2 pb-1.5">
      <div className="max-w-5xl mx-auto grid grid-cols-2 gap-2 sm:gap-3">
        {/* 1. Pack Farm Basket for K. K.'s Café */}
        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            onOpenFarmBasket();
          }}
          className="group relative overflow-hidden rounded-2xl border-2 border-[#C7A16B] bg-gradient-to-br from-[#FFFBF0] via-[#FAF0DA] to-[#F2DFB6] px-2.5 sm:px-3.5 py-2 text-left shadow-sm hover:shadow-md hover:border-[#9A5B25] active:scale-[0.99] transition-all cursor-pointer flex items-center gap-2 sm:gap-3 min-h-[58px]"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/85 border border-[#DEC295] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <WickerFarmBasketIcon className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-[var(--font-display)] text-xs sm:text-sm font-bold text-[#4A2B0F] leading-tight truncate">
                Pack Farm Basket
              </span>
              <span
                className="text-xs sm:text-sm leading-none shrink-0"
                title={`${shiftInfo.label} shift`}
              >
                {shiftInfo.emoji}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-[#7C522B] leading-snug truncate mt-0.5">
              For K. K.&apos;s Café · 4-Emoji Crate
            </p>
          </div>
          <ChevronRight className="hidden sm:block w-4 h-4 text-[#9A5B25] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* 2. Seasonal County Fair Pavilion */}
        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            onOpenFair();
          }}
          className={`group relative overflow-hidden rounded-2xl border-2 ${fairTheme.bannerBorder} bg-gradient-to-br ${fairTheme.bannerBg} px-2.5 sm:px-3.5 py-2 text-left shadow-sm hover:shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center gap-2 sm:gap-3 min-h-[58px]`}
        >
          {/* Festive seasonal bunting along the top edge */}
          <div className="pointer-events-none absolute top-0 left-0 right-0 flex justify-around px-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="inline-block w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent opacity-85"
                style={{ borderTopColor: fairTheme.buntingColors[i % 4] }}
              />
            ))}
          </div>

          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/85 border border-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform mt-0.5">
            <CountyFairPavilionIcon season={state.season} className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <div className="min-w-0 flex-1 mt-0.5">
            <div className="flex items-center gap-1 min-w-0">
              <span
                className={`font-[var(--font-display)] text-xs sm:text-sm font-bold leading-tight truncate ${fairTheme.titleColor}`}
              >
                County Fair Pavilion
              </span>
              <span className="text-xs sm:text-sm leading-none shrink-0" aria-hidden="true">
                {fairTheme.emoji}
              </span>
            </div>
            <p className={`text-[10px] sm:text-xs font-semibold leading-snug truncate mt-0.5 ${fairTheme.subColor}`}>
              {currentSeasonEntry
                ? `🏆 ${state.season} Ribbon Won · View`
                : `${state.season} Contest · Enter Prize!`}
            </p>
          </div>
          <ChevronRight className={`hidden sm:block w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${fairTheme.titleColor}`} />
        </button>
      </div>
    </div>
  );
};
