import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  Gift,
  HeartPulse,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Sunset,
  Trophy,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { NextDayOffer, PHASE_META } from '../game/dailyFlow';
import { FarmDayPhase } from '../game/types';

interface NextStepDockProps {
  offer: NextDayOffer;
  completedCount: number;
  totalCount: number;
  nextDayCountdown?: string;
  gentleNudge: boolean;
  nudgeReason?: 'dwell' | 'repeatTap' | 'areaDone' | null;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onRunOffer: () => void;
  onCycleBreakIdea?: () => void;
  onDismissNudge?: () => void;
  variant?: 'floating' | 'overlayBanner';
}

function ShiftGlyph({ phase, className = 'w-4 h-4' }: { phase: FarmDayPhase; className?: string }) {
  if (phase === 'morning') return <Sun className={className} />;
  if (phase === 'afternoon') return <Sunset className={className} />;
  return <Moon className={className} />;
}

export const NextStepDock: React.FC<NextStepDockProps> = ({
  offer,
  completedCount,
  totalCount,
  nextDayCountdown,
  gentleNudge,
  nudgeReason,
  collapsed = false,
  onToggleCollapsed,
  onRunOffer,
  onCycleBreakIdea,
  onDismissNudge,
  variant = 'floating',
}) => {
  const isBreak = offer.kind === 'cozyBreak';
  const isReward =
    offer.kind === 'claimDailyStar' ||
    offer.kind === 'claimPhaseBonus' ||
    offer.kind === 'claimTodo';

  const kickerText = (() => {
    if (isBreak) {
      return nextDayCountdown
        ? `All Day Chores Complete · Sunrise in ${nextDayCountdown}`
        : 'All Day Chores Complete · Cozy Break Idea';
    }
    if (nudgeReason === 'repeatTap') {
      return 'Ready for the next farm step? One tap goes right there!';
    }
    if (nudgeReason === 'dwell') {
      return 'Still exploring here? Here is the next step for today:';
    }
    if (nudgeReason === 'areaDone') {
      return 'Nice work here! Ready for your next step today?';
    }
    if (isReward) {
      return `${PHASE_META[offer.phase].label} Reward Ready · ${completedCount}/${totalCount}`;
    }
    return `Next Step · ${PHASE_META[offer.phase].label} (${completedCount}/${totalCount})`;
  })();

  const buttonClasses = (() => {
    if (offer.urgent) {
      return 'bg-[#DC2626] hover:bg-[#B91C1C] text-white';
    }
    if (isReward) {
      return 'bg-[#D97706] hover:bg-[#B45309] text-white';
    }
    if (isBreak) {
      return 'bg-[#B45309] hover:bg-[#92400E] text-white';
    }
    if (offer.phase === 'night') {
      return 'bg-[#312E81] hover:bg-[#1E1B4B] text-white';
    }
    if (offer.phase === 'afternoon') {
      return 'bg-[#B45309] hover:bg-[#92400E] text-white';
    }
    return 'bg-[#2D5A27] hover:bg-[#23481E] text-white';
  })();

  const iconBgClasses = (() => {
    if (offer.urgent) return 'bg-[#DC2626] text-white';
    if (isReward) return 'bg-[#D97706] text-white';
    if (isBreak) return 'bg-[#2D5A27] text-white';
    if (offer.phase === 'night') return 'bg-[#312E81] text-white';
    if (offer.phase === 'afternoon') return 'bg-[#B45309] text-white';
    return 'bg-[#2D5A27] text-white';
  })();

  const renderLeadingIcon = () => {
    if (offer.urgent) return <HeartPulse className="w-4 h-4 shrink-0" />;
    if (offer.kind === 'claimDailyStar') return <Award className="w-4 h-4 shrink-0" />;
    if (isReward) return <Gift className="w-4 h-4 shrink-0" />;
    if (isBreak) return <BookOpen className="w-4 h-4 shrink-0" />;
    return <ShiftGlyph phase={offer.phase} className="w-4 h-4 shrink-0" />;
  };

  // Overlay Banner variant (used inside Hen House, Animal Habitats, and Horse Rodeo Arena)
  if (variant === 'overlayBanner') {
    return (
      <div
        data-next-step-control="true"
        className={`shrink-0 border-b px-3 sm:px-5 py-2 transition-colors ${
          gentleNudge
            ? 'bg-[#FFFBEB] border-[#F59E0B]'
            : isBreak
            ? 'bg-[#ECF8E9] border-[#B7DFB0]'
            : 'bg-[#FBF7EE] border-[#DFD2B8]'
        }`}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBgClasses}`}>
              {renderLeadingIcon()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-[#8C5A2B] truncate font-[var(--font-mono)] tabular-nums">
                {kickerText}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#263A1F] truncate">
                {isBreak ? offer.offlineIdea : offer.headline}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isBreak && onCycleBreakIdea && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onCycleBreakIdea();
                }}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#BBD9B4] bg-white hover:bg-[#F1F8EF] text-xs font-bold text-[#263A1F] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Another Idea</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                onRunOffer();
              }}
              className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap ${buttonClasses}`}
            >
              {isBreak ? (
                <Trophy className="w-4 h-4 shrink-0" />
              ) : isReward ? (
                <Sparkles className="w-4 h-4 shrink-0" />
              ) : null}
              <span>{offer.buttonLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            {onDismissNudge && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onDismissNudge();
                }}
                aria-label="Hide next step suggestion"
                className="min-h-[40px] min-w-[34px] px-2 rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#F4ECDC] text-[#6B5B4A] inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Compact single-button collapsed state (still 1 click, zero layout overlap!)
  if (collapsed && !gentleNudge) {
    return (
      <div
        data-next-step-control="true"
        className="shrink-0 z-20 border-t border-[#DFD2B8] bg-[#F7F1E3] px-2.5 sm:px-4 py-1 flex items-center justify-between gap-2"
      >
        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            onToggleCollapsed?.();
          }}
          className="min-h-[32px] text-[11px] sm:text-xs font-bold text-[#5C4B3A] hover:text-[#263A1F] inline-flex items-center gap-1.5 truncate cursor-pointer"
        >
          <span className="font-[var(--font-mono)] tabular-nums text-[#8C5A2B]">
            {completedCount}/{totalCount}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{isBreak ? offer.headline : offer.headline}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            onRunOffer();
          }}
          className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap shrink-0 ${buttonClasses}`}
        >
          {renderLeadingIcon()}
          <span>{isBreak ? offer.buttonLabel : offer.buttonLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    );
  }

  // Full friendly one-click bar in-flow above the bottom nav (never overlaps tools or plots)
  return (
    <div
      data-next-step-control="true"
      className={`shrink-0 z-20 border-t-2 px-2.5 sm:px-4 py-1.5 transition-colors duration-200 ${
        gentleNudge
          ? 'bg-[#FFFBEB] border-[#D97706]'
          : isBreak
          ? 'bg-[#ECF8E9] border-[#86C77C]'
          : 'bg-[#FBF7EE] border-[#D5C6AA]'
      }`}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBgClasses}`}>
            {renderLeadingIcon()}
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[10px] sm:text-[11px] font-bold text-[#8C5A2B] truncate font-[var(--font-mono)] tabular-nums">
              {kickerText}
            </div>
            <div className="text-xs sm:text-sm font-bold text-[#263A1F] leading-snug truncate">
              {isBreak ? offer.offlineIdea : offer.headline}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isBreak && onCycleBreakIdea && (
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                onCycleBreakIdea();
              }}
              aria-label="Try another cozy break idea"
              title="Another cozy break idea"
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#BBD9B4] bg-white hover:bg-[#ECF8E9] text-xs font-bold text-[#263A1F] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Another Idea</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('click');
              onRunOffer();
            }}
            className={`min-h-[42px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap ${buttonClasses}`}
          >
            {isBreak ? (
              <Trophy className="w-4 h-4 shrink-0" />
            ) : isReward ? (
              <Sparkles className="w-4 h-4 shrink-0" />
            ) : null}
            <span>{offer.buttonLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          {(onDismissNudge || onToggleCollapsed) && (
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                if (gentleNudge && onDismissNudge) {
                  onDismissNudge();
                } else {
                  onToggleCollapsed?.();
                }
              }}
              aria-label="Minimize next step bar"
              title="Make compact"
              className="min-h-[40px] min-w-[32px] px-1.5 rounded-xl border border-[#DFD2B8] bg-white hover:bg-[#F4ECDC] text-[#6B5B4A] inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
