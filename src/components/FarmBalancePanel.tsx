import React, { useMemo } from 'react';
import { Scale, Sparkles, Sprout, Wrench } from 'lucide-react';
import { computeFarmBalance, STORE_COMPOST_BAG_COST, STORE_HORSE_BRUSH_COST } from '../game/engine';
import { FarmState } from '../game/types';

interface FarmBalancePanelProps {
  state: FarmState;
  compact?: boolean;
}

const BalanceBar: React.FC<{ pct: number }> = ({ pct }) => {
  const fillColor =
    pct >= 85 ? 'bg-[#16A34A]' : pct >= 50 ? 'bg-[#D97706]' : 'bg-[#DC2626]';
  return (
    <div className="h-2 w-full rounded-full bg-[#E6DAC4] overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
        style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
      />
    </div>
  );
};

export const FarmBalancePanel: React.FC<FarmBalancePanelProps> = ({
  state,
  compact = false,
}) => {
  const report = useMemo(() => computeFarmBalance(state), [state]);

  const badgeTone =
    report.overallPct >= 85
      ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]'
      : report.overallPct >= 55
      ? 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]'
      : 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]';

  return (
    <div
      className={`rounded-2xl border border-[#D4C5AA] bg-[#FFFDF7] ${
        compact ? 'p-3.5 space-y-3' : 'p-4 sm:p-5 space-y-4'
      }`}
    >
      {/* Header & Overall Self-Sufficiency Score */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] leading-tight">
              Farm Balance &amp; Self-Sufficiency Gauge
            </h3>
            <p className="text-[11px] font-medium text-[#5C4B3A]">
              Compare what your farm makes for FREE vs. what you may need to buy at the store.
            </p>
          </div>
        </div>

        <div
          className={`px-2.5 py-1 rounded-xl border text-xs font-bold font-[var(--font-mono)] tabular-nums whitespace-nowrap ${badgeTone}`}
        >
          {report.overallPct}% · {report.tierLabel}
        </div>
      </div>

      {/* 3 Linked Resource Ratios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {/* 1. Compost Soil Ratio (Horses -> Fields) */}
        <div className="rounded-xl border border-[#E5D9C3] bg-[#FBF7EE] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#263A1F]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2D5A27]" />
              <span>Compost Soil</span>
            </span>
            <span className="font-[var(--font-mono)] tabular-nums text-[#2D5A27]">
              {report.compost.dailyFreeSupply}/{report.compost.dailyNeed}/day
            </span>
          </div>
          <BalanceBar pct={report.compost.coveragePct} />
          <p className="text-[11px] text-[#574938] leading-snug">
            {report.compost.horsesUnlocked ? (
              <>
                <strong>{report.compost.horseCount}/{report.compost.maxHorses} horses</strong> make{' '}
                <strong>{report.compost.dailyFreeSupply} free bags/day</strong> (saves ${report.compost.dailySavings}/day).{' '}
                {report.compost.coveragePct < 100 && report.compost.horseCount < report.compost.maxHorses
                  ? `Adopt another horse or buy $${STORE_COMPOST_BAG_COST} backup bags.`
                  : 'Your horses richly supply your fields!'}
              </>
            ) : (
              <>
                Unlock Horses to make free daily compost soil, or buy bagged compost (${STORE_COMPOST_BAG_COST}) at the Market.
              </>
            )}
          </p>
        </div>

        {/* 2. Animal Feed Ratio (Crops -> Herd) */}
        <div className="rounded-xl border border-[#E5D9C3] bg-[#FBF7EE] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#263A1F]">
            <span className="inline-flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Homegrown Feed</span>
            </span>
            <span className="font-[var(--font-mono)] tabular-nums text-[#2D5A27]">
              {report.feed.pensCoveredFreeToday}/{report.feed.pensUnlocked} pens free
            </span>
          </div>
          <BalanceBar pct={report.feed.coveragePct} />
          <p className="text-[11px] text-[#574938] leading-snug">
            {report.feed.dailyWheatNeed > 0 && (
              <span>
                Wheat: <strong>{report.feed.wheatInBarn}</strong> ({report.feed.dailyWheatNeed}/day
                {report.feed.wheatDaysLeft > 0 ? ` · ${report.feed.wheatDaysLeft}d` : ''}).{' '}
              </span>
            )}
            {report.feed.dailyHayNeed > 0 && (
              <span>
                Hay: <strong>{report.feed.hayInBarn}</strong> ({report.feed.dailyHayNeed}/day
                {report.feed.hayDaysLeft > 0 ? ` · ${report.feed.hayDaysLeft}d` : ''}).{' '}
              </span>
            )}
            {report.feed.coveragePct < 100
              ? `Plant feed crops to avoid spending up to $${report.feed.dailyStoreCostIfBought}/day on feed bags!`
              : `Great planning! You can feed every unlocked pen free today.`}
          </p>
        </div>

        {/* 3. Horse Brushes Ratio (Pigs -> Horses) */}
        <div className="rounded-xl border border-[#E5D9C3] bg-[#FBF7EE] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#263A1F]">
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[#B45309]" />
              <span>Horse Brushes</span>
            </span>
            <span className="font-[var(--font-mono)] tabular-nums text-[#2D5A27]">
              {report.brushes.active
                ? `${report.brushes.dailyFreeSupply}/${report.brushes.dailyNeed}/day`
                : `${report.brushes.inBarn} ready`}
            </span>
          </div>
          <BalanceBar pct={report.brushes.coveragePct} />
          <p className="text-[11px] text-[#574938] leading-snug">
            {report.brushes.active ? (
              <>
                <strong>{report.brushes.pigCount}/{report.brushes.maxPigs} pigs</strong> craft ~
                <strong>{report.brushes.dailyFreeSupply} free brush/day</strong> (in barn: {report.brushes.inBarn}).{' '}
                {report.brushes.coveragePct < 100
                  ? `Keep pigs happy or adopt another pig — or buy a spare store brush ($${STORE_HORSE_BRUSH_COST}).`
                  : `Your pigs keep your horses brushed for $0!`}
              </>
            ) : (
              <>
                Adopt Pigs &amp; Horses to start the free Pig-Bristle Brush crafting loop!
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
