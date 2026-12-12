import React, { useMemo } from 'react';
import { Award, CheckCircle2, HeartPulse, Sparkles, Trophy, X } from 'lucide-react';
import { farmAudio } from '../game/audio';
import {
  FAIR_RIBBONS,
  getCountyFairPreview,
  getFairRibbonStatus,
  getRodeoDailyPursesLeft,
  RODEO_BUCKLES,
  RODEO_DAILY_PURSE_LIMIT,
} from '../game/engine';
import {
  FairRibbonPlace,
  FarmState,
  ProductId,
  SeasonalFairEntry,
} from '../game/types';
import { RodeoBuckleBadge } from './HorseRodeoModal';
import { SeasonalCountyFairSection } from './SeasonalCountyFairSection';

interface FairAwardsModalProps {
  state: FarmState;
  onEnterJudging: () => void;
  onClaimRibbon: (ribbonId: string) => void;
  onOpenCareHut: () => void;
  onOpenRodeo?: () => void;
  onEnterSeasonalContest?: (
    productId: ProductId | 'sunbeam_sample'
  ) => SeasonalFairEntry | undefined;
  onClose?: () => void;
  asScreen?: boolean;
  embedded?: boolean;
}

const FairRibbonMedallion: React.FC<{ place: FairRibbonPlace; unlocked: boolean }> = ({
  place,
  unlocked,
}) => {
  const palette =
    place === 'grand'
      ? { outer: '#D97706', inner: '#FEF3C7', tail: '#B45309', text: '#78350F', label: 'GOLD' }
      : place === 'first'
      ? { outer: '#1D4ED8', inner: '#DBEAFE', tail: '#1E40AF', text: '#1E3A8A', label: '1ST' }
      : place === 'second'
      ? { outer: '#DC2626', inner: '#FEE2E2', tail: '#991B1B', text: '#7F1D1D', label: '2ND' }
      : { outer: '#64748B', inner: '#F1F5F9', tail: '#475569', text: '#334155', label: '3RD' };

  return (
    <svg
      viewBox="0 0 64 76"
      className={`w-12 h-14 shrink-0 ${unlocked ? '' : 'opacity-45 grayscale'}`}
      aria-hidden="true"
    >
      {/* Twin swallowtail ribbon tails */}
      <polygon points="20,44 12,72 24,65 30,72 30,44" fill={palette.tail} />
      <polygon points="44,44 52,72 40,65 34,72 34,44" fill={palette.outer} />
      {/* Scalloped fair rosette */}
      <circle cx="32" cy="28" r="22" fill={palette.outer} stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="32" cy="28" r="16" fill={palette.inner} stroke={palette.outer} strokeWidth="1.5" />
      <text
        x="32"
        y="32"
        textAnchor="middle"
        fill={palette.text}
        fontSize="11"
        fontWeight="800"
      >
        {palette.label}
      </text>
    </svg>
  );
};

export const FairAwardsModal: React.FC<FairAwardsModalProps> = ({
  state,
  onEnterJudging,
  onClaimRibbon,
  onOpenCareHut,
  onOpenRodeo,
  onEnterSeasonalContest,
  onClose,
  asScreen = false,
  embedded = false,
}) => {
  const preview = useMemo(() => getCountyFairPreview(state), [state]);
  const claimedCount = (state.claimedFairRibbons ?? []).length;
  const judgingHistory = state.fairJudgingHistory ?? [];
  const earnedBuckles = state.rodeoBuckles ?? [];
  const rodeoPursesLeft = getRodeoDailyPursesLeft(state);
  const totalFirstPrizes =
    (state.claimedFairRibbons ?? []).filter((id) => id !== 'fair_grand_champion').length +
    judgingHistory.filter((j) => j.place === 'first').length;

  const fairSections = (
    <div className="max-w-5xl mx-auto space-y-5">
      {embedded && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DFD2B8] bg-[#F4ECDC] px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight truncate">
                County Fair &amp; 1st Prize Rewards
              </h3>
              <div className="text-xs font-semibold text-[#574938] font-[var(--font-mono)] tabular-nums truncate">
                1st Prize Blue Ribbons: {totalFirstPrizes} · Trophy Case: {claimedCount}/{FAIR_RIBBONS.length} · Daily Stars: {state.stats.dailyTodosCompleted ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}
          {/* 0. Seasonal County Fair Pavilion & Barn Wall Ribbon Rack */}
          {onEnterSeasonalContest && (
            <SeasonalCountyFairSection
              state={state}
              onEnterSeasonalContest={onEnterSeasonalContest}
            />
          )}

          {/* 1. Daily County Fair Judging Booth */}
          <section
            aria-label="Daily County Fair Judging Booth"
            className="rounded-2xl border-2 border-[#93C5FD] bg-gradient-to-br from-[#EFF6FF] via-[#FBF7EE] to-[#FEF3C7]/60 p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <FairRibbonMedallion place={preview.projectedPlace} unlocked />
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-[#1D4ED8]">
                    Daily County Fair Judging · {state.season} Day {state.day}
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-[#1E3A8A]">
                    Enter Your Farm for Today&apos;s Fair Ribbon!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3A3022] leading-relaxed">
                    County Fair judges inspect your <strong>Animal Health</strong>, <strong>Barnyard Happiness</strong>, and <strong>Soil Health</strong> once every farm morning. Reach 84+ points with 0 ill animals to win the <strong>1st Prize Blue Ribbon (+$55 &amp; +40 XP)</strong>!
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                {preview.illCount > 0 && !preview.alreadyJudgedToday && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onClose?.();
                      onOpenCareHut();
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <HeartPulse className="w-4 h-4" />
                    <span>Heal {preview.illCount} in Care Hut First</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={preview.alreadyJudgedToday}
                  onClick={onEnterJudging}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm whitespace-nowrap transition-colors ${
                    preview.alreadyJudgedToday
                      ? 'bg-[#E7F3E4] text-[#2D5A27] border border-[#BBD9B4] cursor-default'
                      : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white cursor-pointer'
                  }`}
                >
                  {preview.alreadyJudgedToday ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Judged Today · Return Tomorrow</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-4 h-4" />
                      <span>
                        Enter Fair Judging (
                        {preview.projectedPlace === 'first'
                          ? '1st Prize · +$55'
                          : preview.projectedPlace === 'second'
                          ? '2nd Prize · +$30'
                          : '3rd Prize · +$15'}
                        )
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Judge's Live Inspection Rubric */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="rounded-xl border border-[#DFD2B8] bg-white px-3 py-2">
                <div className="text-[11px] font-semibold text-[#6B5B4A]">Animal Health</div>
                <div
                  className={`font-[var(--font-mono)] text-base font-bold tabular-nums ${
                    preview.animalHealthAvg >= 85
                      ? 'text-[#15803D]'
                      : preview.animalHealthAvg >= 65
                      ? 'text-[#B45309]'
                      : 'text-[#B91C1C]'
                  }`}
                >
                  {preview.animalHealthAvg}%
                </div>
              </div>
              <div className="rounded-xl border border-[#DFD2B8] bg-white px-3 py-2">
                <div className="text-[11px] font-semibold text-[#6B5B4A]">Happiness</div>
                <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                  {preview.animalHappinessAvg}%
                </div>
              </div>
              <div className="rounded-xl border border-[#DFD2B8] bg-white px-3 py-2">
                <div className="text-[11px] font-semibold text-[#6B5B4A]">Soil Health</div>
                <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                  {preview.soilHealthAvg}%
                </div>
              </div>
              <div className="rounded-xl border border-[#93C5FD] bg-white px-3 py-2">
                <div className="text-[11px] font-semibold text-[#1D4ED8]">Fair Score</div>
                <div className="font-[var(--font-mono)] text-base font-bold text-[#1E3A8A] tabular-nums">
                  {preview.score}/100
                </div>
              </div>
            </div>
          </section>

          {/* 1B. Meadowfarm Horse Rodeo Arena & Championship Belt Buckles */}
          <section
            aria-label="Meadowfarm Horse Rodeo Belt Buckles"
            className="rounded-2xl border-2 border-[#E9C476] bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7]/75 to-[#FBF7EE] p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-bold text-[#B45309]">
                  Meadowfarm Horse Rodeo Arena · Championship Buckles
                </div>
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[#451A03]">
                  Western Rodeo Belt Buckle Trophy Case ({earnedBuckles.length}/{RODEO_BUCKLES.length})
                </h3>
                <p className="text-xs sm:text-sm text-[#574938] leading-relaxed">
                  Compete in <strong>Barrel Racing</strong>, <strong>Show Jumping</strong>, and <strong>Pole Bending</strong> for engraved Championship Belt Buckles! Up to {RODEO_DAILY_PURSE_LIMIT} prize purses per farm morning ({rodeoPursesLeft} left today) — practice anytime for glory and buckles.
                </p>
              </div>
              {onOpenRodeo && (
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('horse', 1.05);
                    onClose?.();
                    onOpenRodeo();
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>Enter Horse Rodeo Arena</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {RODEO_BUCKLES.map((buckle) => {
                const earned = earnedBuckles.includes(buckle.id);
                return (
                  <div
                    key={buckle.id}
                    className={`rounded-xl border p-3 flex items-center gap-3 ${
                      earned
                        ? 'border-[#D97706] bg-white shadow-2xs'
                        : 'border-[#DFD2B8] bg-[#FAF4E8]/80'
                    }`}
                  >
                    <RodeoBuckleBadge tier={buckle.tier} unlocked={earned} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#263A1F] leading-snug">
                        {buckle.title}
                      </div>
                      <p className="text-[11px] text-[#5C4B3A] mt-0.5 leading-snug">
                        {buckle.description}
                      </p>
                      <div
                        className={`mt-1 text-[10px] font-bold font-[var(--font-mono)] ${
                          earned ? 'text-[#B45309]' : 'text-[#8C6E52]'
                        }`}
                      >
                        {earned ? 'Buckle Won!' : `Bonus: +$${buckle.rewardCoins}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. County Fair 1st Prize Blue Ribbon Trophy Case */}
          <section aria-label="1st Prize Blue Ribbon Trophy Case" className="space-y-3">
            <div>
              <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                1st Prize Blue Ribbons &amp; Grand Champion Awards
              </h3>
              <p className="text-xs text-[#574938]">
                Earn prestigious County Fair Blue Ribbons as you master caring for animals, growing crops, crafting brushes, and finishing your Daily To-Do List!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAIR_RIBBONS.map((ribbon) => {
                const status = getFairRibbonStatus(state, ribbon.id);
                const readyToClaim = status.eligible && !status.claimed;
                return (
                  <article
                    key={ribbon.id}
                    className={`rounded-2xl border p-4 flex items-start gap-3.5 transition-colors ${
                      status.claimed
                        ? 'border-[#93C5FD] bg-[#F0F7FF]'
                        : readyToClaim
                        ? 'border-[#F59E0B] bg-[#FFFBEB] ring-2 ring-[#F59E0B]/35'
                        : 'border-[#DFD2B8] bg-white'
                    }`}
                  >
                    <FairRibbonMedallion
                      place={ribbon.place}
                      unlocked={status.claimed || readyToClaim}
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#6B5B4A]">
                        {ribbon.category} · Reward +${ribbon.rewardCoins} · +{ribbon.rewardXp} XP
                      </div>
                      <h4 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] leading-snug">
                        {ribbon.title}
                      </h4>
                      <p className="text-xs text-[#574938] leading-relaxed">
                        {ribbon.description}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold font-[var(--font-mono)] text-[#4A3D2C] tabular-nums">
                          {status.progressText}
                        </span>

                        {status.claimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8]">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Won &amp; Displayed!</span>
                          </span>
                        ) : readyToClaim ? (
                          <button
                            type="button"
                            onClick={() => onClaimRibbon(ribbon.id)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Claim Ribbon (+${ribbon.rewardCoins})</span>
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#8C6E52]">
                            In Progress
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 3. Past Daily Fair Judging Ribbons Shelf */}
          {judgingHistory.length > 0 && (
            <section aria-label="Past County Fair Judging Results" className="space-y-2.5">
              <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                Recent County Fair Judging Ribbons
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {judgingHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[#DFD2B8] bg-white p-3 flex items-center gap-3"
                  >
                    <FairRibbonMedallion place={entry.place} unlocked />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#263A1F] truncate">
                        {entry.ribbonTitle}
                      </div>
                      <div className="text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                        {entry.dayLabel} · Score {entry.score}/100 · +${entry.rewardCoins}
                      </div>
                      <p className="text-[11px] text-[#574938] mt-0.5 line-clamp-2">
                        {entry.judgeNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
    </div>
  );

  if (embedded) {
    return fairSections;
  }

  const content = (
    <div
      className={
        asScreen
          ? 'w-full h-full flex flex-col bg-[#FBF7EE] text-[#2B241A] overflow-hidden'
          : 'w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden'
      }
    >
      {/* Pavilion Header */}
      <header className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#DFD2B8] bg-[#F4ECDC]">
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight truncate">
                County Fair &amp; 1st Prize Rewards
              </h2>
              <div className="text-xs font-semibold text-[#574938] font-[var(--font-mono)] tabular-nums truncate">
                1st Prize Blue Ribbons: {totalFirstPrizes} · Trophy Case: {claimedCount}/{FAIR_RIBBONS.length} · Daily Stars: {state.stats.dailyTodosCompleted ?? 0}
              </div>
            </div>
          </div>

          {!asScreen && onClose && (
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                onClose();
              }}
              aria-label="Close County Fair"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] flex items-center justify-center text-[#4A3D2C] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Fairgrounds Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-6">
        {fairSections}
      </div>
    </div>
  );

  if (asScreen) {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Meadowbrook County Fair & 1st Prize Awards"
    >
      {content}
    </div>
  );
};
