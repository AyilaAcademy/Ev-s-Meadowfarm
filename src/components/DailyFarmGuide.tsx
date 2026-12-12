import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Gift,
  HeartPulse,
  Lock,
  Moon,
  Sparkles,
  Sun,
  Sunset,
  Trophy,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import {
  DailyGuideAction,
  DailyTodoStep,
  getDailyFlowSummary,
  getOfflineBreakIdea,
  PHASE_META,
  PHASE_ORDER,
} from '../game/dailyFlow';
import { FarmDayPhase, FarmState, FarmTab } from '../game/types';

export type { DailyGuideAction };

interface DailyFarmGuideProps {
  state: FarmState;
  activeTab: FarmTab;
  nowMs?: number;
  nextDayCountdown?: string;
  onExecuteAction: (action: DailyGuideAction) => void;
  onClaimTodoReward: (todoId: string, rewardCoins: number, rewardXp: number) => void;
  onClaimPhaseBonus?: (phase: FarmDayPhase) => void;
  onClaimDailyStar: () => void;
  variant?: 'banner' | 'headerButton';
}

function PhaseIcon({ phase, className = 'w-4 h-4' }: { phase: FarmDayPhase; className?: string }) {
  if (phase === 'morning') return <Sun className={className} />;
  if (phase === 'afternoon') return <Sunset className={className} />;
  return <Moon className={className} />;
}

export const DailyFarmGuide: React.FC<DailyFarmGuideProps> = ({
  state,
  activeTab,
  nowMs,
  nextDayCountdown,
  onExecuteAction,
  onClaimTodoReward,
  onClaimPhaseBonus,
  onClaimDailyStar,
  variant = 'banner',
}) => {
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [manualPhase, setManualPhase] = useState<FarmDayPhase | null>(null);

  const flow = useMemo(
    () => getDailyFlowSummary(state, nowMs ?? Date.now()),
    [state, nowMs]
  );

  const {
    dayPhaseInfo,
    shiftTodos,
    unlockedMap,
    phaseDoneMap,
    canClaimPhaseBonusMap,
    claimedTodoIds,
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
  } = flow;

  const selectedPhase: FarmDayPhase = manualPhase ?? activeShift;
  const selectedSteps = shiftTodos[selectedPhase];
  const selectedUnlocked = unlockedMap[selectedPhase];
  const selectedDone = phaseDoneMap[selectedPhase];
  const selectedCanClaimBonus = canClaimPhaseBonusMap[selectedPhase];
  const cozyBreakIdea = useMemo(() => getOfflineBreakIdea(state.day), [state.day]);

  const handleOpenModal = () => {
    farmAudio.playSfx('click');
    setManualPhase(activeShift);
    setExpanded((prev) => !prev);
  };

  const handleRunStep = (step: DailyTodoStep) => {
    farmAudio.playSfx('click');
    if (!step.inlineAction) {
      setExpanded(false);
    }
    onExecuteAction(step.action);
  };

  if (variant === 'headerButton') {
    const hasRewardWaiting = totalRewardsWaiting > 0;
    const isUrgent = Boolean(nextStep?.urgent);

    return (
      <>
        <button
          type="button"
          onClick={handleOpenModal}
          aria-expanded={expanded}
          title={
            canClaimDailyStar
              ? 'Claim your Daily Star Award (+$45)!'
              : claimablePhaseBonuses.length > 0
              ? `Claim ${PHASE_META[claimablePhaseBonuses[0]].label} Shift Bonus (+$15)!`
              : nextStep
              ? `${PHASE_META[activeShift].label} Chore: ${nextStep.title}`
              : 'All Morning, Afternoon & Night chores complete!'
          }
          className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
            isUrgent
              ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs'
              : hasRewardWaiting
              ? 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-xs'
              : allShiftsDone
              ? 'bg-[#ECF8E9] border border-[#9FD496] hover:bg-[#E1F4DC] text-[#2D5A27]'
              : activeShift === 'night'
              ? 'bg-[#EEF2FF] border border-[#C7D2FE] hover:bg-[#E0E7FF] text-[#312E81]'
              : activeShift === 'afternoon'
              ? 'bg-[#FEF3C7] border border-[#F59E0B]/60 hover:bg-[#FDE68A] text-[#92400E]'
              : 'bg-[#FAF4E8] border border-[#D4C5AA] hover:bg-[#EFE6D2] text-[#263A1F]'
          }`}
        >
          {isUrgent ? (
            <HeartPulse className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          ) : canClaimDailyStar ? (
            <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          ) : hasRewardWaiting ? (
            <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          ) : (
            <PhaseIcon
              phase={activeShift}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                allShiftsDone
                  ? 'text-[#2D5A27]'
                  : activeShift === 'night'
                  ? 'text-[#312E81]'
                  : activeShift === 'afternoon'
                  ? 'text-[#B45309]'
                  : 'text-[#2D5A27]'
              }`}
            />
          )}
          <span className="font-[var(--font-mono)] tabular-nums">
            {canClaimDailyStar ? (
              <>
                <span className="sm:hidden">Star!</span>
                <span className="hidden sm:inline">Daily Star!</span>
              </>
            ) : hasRewardWaiting ? (
              <>
                <span className="sm:hidden">+{totalRewardsWaiting}</span>
                <span className="hidden sm:inline">Chores (+{totalRewardsWaiting})</span>
              </>
            ) : allShiftsDone ? (
              <>
                <span className="sm:hidden">{totalCompletedCount}/{totalCount}</span>
                <span className="hidden sm:inline">Done {totalCompletedCount}/{totalCount}</span>
              </>
            ) : (
              <>
                <span className="sm:hidden">{activeShiftDoneCount}/{activeShiftTotalCount}</span>
                <span className="hidden sm:inline">Chores {activeShiftDoneCount}/{activeShiftTotalCount}</span>
              </>
            )}
          </span>
        </button>

        {expanded && (
          <div
            className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#1A2416]/45 backdrop-blur-[2px] p-3 sm:p-5"
            onClick={() => setExpanded(false)}
          >
            <div
              className="w-full max-w-xl max-h-[88dvh] rounded-2xl bg-[#FBF7EE] border-2 border-[#D4C5AA] shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-4 py-3 bg-[#F4ECDC] border-b border-[#DFD2B8] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isUrgent
                        ? 'bg-[#DC2626] text-white'
                        : canClaimDailyStar
                        ? 'bg-[#D97706] text-white'
                        : selectedPhase === 'night'
                        ? 'bg-[#312E81] text-white'
                        : selectedPhase === 'afternoon'
                        ? 'bg-[#B45309] text-white'
                        : 'bg-[#2D5A27] text-white'
                    }`}
                  >
                    {isUrgent ? (
                      <HeartPulse className="w-4 h-4" />
                    ) : canClaimDailyStar ? (
                      <Award className="w-4 h-4" />
                    ) : (
                      <PhaseIcon phase={selectedPhase} className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-[#263A1F] truncate">
                      {state.season} Day {state.day} Farm Chores
                    </h2>
                    <p className="text-[11px] font-semibold text-[#5C4B3A] font-[var(--font-mono)] tabular-nums">
                      {totalCompletedCount}/{totalCount} chores · Currently {dayPhaseInfo.label} ({dayPhaseInfo.nextPhaseLabel} in {dayPhaseInfo.nextPhaseShortCountdown})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('click');
                    setExpanded(false);
                  }}
                  aria-label="Close Farm Chores"
                  className="min-w-[36px] min-h-[36px] rounded-xl border border-[#D4C5AA] bg-white hover:bg-[#F4ECDC] text-[#3A3022] inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Morning / Afternoon / Night Shift Tabs */}
              <div className="px-3 sm:px-4 pt-3 pb-2 bg-[#F7F1E3] border-b border-[#E7DCC7] shrink-0">
                <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Daily chore shifts">
                  {PHASE_ORDER.map((phase) => {
                    const stepsForPhase = shiftTodos[phase];
                    const doneCnt = stepsForPhase.filter((s) => s.done).length;
                    const totCnt = stepsForPhase.length;
                    const isSelected = selectedPhase === phase;
                    const isUnlocked = unlockedMap[phase];
                    const isPhaseComplete = phaseDoneMap[phase];
                    const hasBonusReady = canClaimPhaseBonusMap[phase];
                    const meta = PHASE_META[phase];

                    return (
                      <button
                        key={phase}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => {
                          farmAudio.playSfx('click');
                          setManualPhase(phase);
                        }}
                        className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                          isSelected
                            ? meta.activeTabClass
                            : !isUnlocked
                            ? 'bg-[#EFE8D8]/80 border-[#DDD0B6] text-[#7A6B58] hover:bg-[#EBE1CC]'
                            : hasBonusReady
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E] hover:bg-[#FDE68A]'
                            : isPhaseComplete
                            ? 'bg-[#ECF8E9] border-[#B7DFB0] text-[#2D5A27] hover:bg-[#E1F4DC]'
                            : 'bg-white border-[#DFD2B8] text-[#3A3022] hover:bg-[#FAF4E8]'
                        }`}
                      >
                        <div className="flex items-center gap-1 whitespace-nowrap">
                          {!isUnlocked ? (
                            <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                          ) : hasBonusReady ? (
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                          ) : isPhaseComplete ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <PhaseIcon phase={phase} className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{meta.label}</span>
                        </div>
                        <span
                          className={`text-[10px] font-[var(--font-mono)] tabular-nums ${
                            isSelected ? 'text-white/90' : 'opacity-80'
                          }`}
                        >
                          {hasBonusReady ? '+$15 Bonus!' : `${doneCnt}/${totCnt}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Highlight Banner for Selected Shift / Daily Star */}
              <div
                className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${
                  canClaimDailyStar
                    ? 'bg-[#FFFBEB] border-[#FDE68A]'
                    : selectedCanClaimBonus
                    ? 'bg-[#FFFBEB] border-[#FDE68A]'
                    : !selectedUnlocked
                    ? 'bg-[#F4EFE4] border-[#E2D6BF]'
                    : isUrgent && selectedPhase === 'morning'
                    ? 'bg-[#FEF2F2] border-[#FECACA]'
                    : allShiftsDone
                    ? 'bg-[#ECF8E9] border-[#B7DFB0]'
                    : 'bg-[#FAF4E8] border-[#E7DCC7]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-bold text-[#263A1F]">
                    {canClaimDailyStar
                      ? 'All Morning, Afternoon & Night Chores Complete!'
                      : selectedCanClaimBonus
                      ? `${PHASE_META[selectedPhase].label} Chores Complete!`
                      : !selectedUnlocked
                      ? `${PHASE_META[selectedPhase].label} Chores Unlock Soon`
                      : allShiftsDone
                      ? 'Daily Star Farmer Award Won!'
                      : selectedDone
                      ? `${PHASE_META[selectedPhase].label} Shift Finished!`
                      : `${PHASE_META[selectedPhase].label} · ${PHASE_META[selectedPhase].subtitle}`}
                  </div>
                  <p className="text-[11px] font-medium text-[#5C4B3A] mt-0.5">
                    {canClaimDailyStar
                      ? 'Claim your Daily Star Award (+$45 & +40 XP) for finishing all 3 farm shifts today!'
                      : selectedCanClaimBonus
                      ? `Claim your ${PHASE_META[selectedPhase].label} Shift Bonus (+$15 & +15 XP)!`
                      : !selectedUnlocked
                      ? selectedPhase === 'afternoon'
                        ? `Finish Morning Chores to start Afternoon early, or wait for Afternoon in ${dayPhaseInfo.nextPhaseShortCountdown}!`
                        : `Finish Afternoon Chores to start Night early, or wait for twilight!`
                      : allShiftsDone && dailyStarClaimed
                      ? `Sunrise arrives in ${nextDayCountdown ?? '4h'} with a Patient Farmer Bonus! Cozy break idea: ${cozyBreakIdea}`
                      : selectedDone
                      ? selectedPhase === 'morning'
                        ? 'Great work! Switch to Afternoon Chores to keep your farm day rolling.'
                        : selectedPhase === 'afternoon'
                        ? 'Awesome afternoon! Switch to Night Chores to tuck in animals and check tomorrow’s sky.'
                        : 'Finish any earlier chores to unlock your +$45 Daily Star Award!'
                      : nextStep
                      ? `Next step to finish the day: ${nextStep.title}.`
                      : 'Complete each chore to claim coin awards and unlock the +$15 Shift Bonus.'}
                  </p>
                </div>

                {canClaimDailyStar ? (
                  <button
                    type="button"
                    onClick={onClaimDailyStar}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Claim Daily Star (+$45)</span>
                  </button>
                ) : selectedCanClaimBonus && onClaimPhaseBonus ? (
                  <button
                    type="button"
                    onClick={() => onClaimPhaseBonus(selectedPhase)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Claim Shift Bonus (+$15)</span>
                  </button>
                ) : !selectedUnlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setManualPhase(activeShift);
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <span>Go to {PHASE_META[activeShift].label}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ) : allShiftsDone && dailyStarClaimed ? (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setExpanded(false);
                      onExecuteAction({ type: 'openRodeo' });
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Horse Rodeo</span>
                  </button>
                ) : selectedDone && selectedPhase !== 'night' ? (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setManualPhase(selectedPhase === 'morning' ? 'afternoon' : 'night');
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <span>Next: {selectedPhase === 'morning' ? 'Afternoon' : 'Night'}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ) : nextStep ? (
                  <button
                    type="button"
                    onClick={() => handleRunStep(nextStep)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <span>{nextStep.buttonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ) : null}
              </div>

              {allShiftsDone && dailyStarClaimed && (
                <div className="px-4 py-2.5 bg-[#F1F9EF] border-b border-[#C6DFBF] flex items-center gap-2.5 shrink-0">
                  <div className="w-7 h-7 rounded-lg bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-semibold text-[#263A1F] leading-snug">
                    <span className="font-bold text-[#2D5A27]">Cozy Off-Screen Idea: </span>
                    {cozyBreakIdea}
                  </p>
                </div>
              )}

              {/* Scrollable Task Checklist for Selected Shift */}
              <div className="p-3 sm:p-4 overflow-y-auto space-y-2">
                {selectedSteps.map((step) => {
                  const isClaimed = claimedTodoIds.has(step.id);
                  const canClaim = selectedUnlocked && step.done && !isClaimed;

                  return (
                    <div
                      key={step.id}
                      className={`min-h-[54px] px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-colors ${
                        !selectedUnlocked
                          ? 'border-[#E2D6BF] bg-[#F7F2E7] text-[#6B5B4A] opacity-85'
                          : canClaim
                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#78350F]'
                          : step.done
                          ? 'border-[#BBD9B4] bg-[#F1F8EF] text-[#2D5A27]'
                          : step.urgent
                          ? 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#DFD2B8] bg-white text-[#2B241A]'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={!selectedUnlocked}
                        onClick={() => handleRunStep(step)}
                        className={`flex-1 min-w-0 text-left flex items-start gap-2.5 ${
                          selectedUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                        }`}
                      >
                        {!selectedUnlocked ? (
                          <Lock className="w-4 h-4 mt-0.5 shrink-0 text-[#9B8B76]" />
                        ) : (
                          <CheckCircle2
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              step.done
                                ? 'text-[#15803D]'
                                : step.urgent
                                ? 'text-[#DC2626]'
                                : 'text-[#C9B38A]'
                            }`}
                          />
                        )}
                        <div className="min-w-0">
                          <div
                            className={`text-xs sm:text-sm font-bold ${
                              step.done && isClaimed ? 'line-through opacity-80' : ''
                            }`}
                          >
                            {step.title}
                          </div>
                          <div className="text-[11px] font-medium text-[#5C4B3A]">{step.detail}</div>
                          <div className="text-[10px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums mt-0.5">
                            {isClaimed
                              ? 'Award Claimed'
                              : `Award: +$${step.rewardCoins} · +${step.rewardXp} XP`}
                          </div>
                        </div>
                      </button>

                      {!selectedUnlocked ? (
                        <span className="text-[11px] font-bold text-[#8A7965] shrink-0">Locked</span>
                      ) : canClaim ? (
                        <button
                          type="button"
                          onClick={() => onClaimTodoReward(step.id, step.rewardCoins, step.rewardXp)}
                          className="min-h-[34px] px-3 py-1 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Claim +${step.rewardCoins}</span>
                        </button>
                      ) : !step.done ? (
                        <button
                          type="button"
                          onClick={() => handleRunStep(step)}
                          aria-label={step.buttonLabel}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                            step.inlineAction
                              ? 'bg-[#312E81] hover:bg-[#1E1B4B] text-white'
                              : 'bg-[#F4ECDC] hover:bg-[#E7DAC0] text-[#2D5A27]'
                          }`}
                        >
                          <span>{step.inlineAction ? step.buttonLabel : 'Go'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#15803D] shrink-0">Done</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Banner variant
  if (minimized) {
    return (
      <div className="shrink-0 z-10 bg-[#F2E9D6] border-b border-[#DFD2B8] px-3 py-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#4A3D2C] truncate">
          <ClipboardCheck className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
          <span className="truncate">
            Day {state.day} {PHASE_META[activeShift].label} ({totalCompletedCount}/{totalCount}) ·{' '}
            {nextStep ? nextStep.title : 'All daily chores done!'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            farmAudio.playSfx('click');
            setMinimized(false);
          }}
          className="min-h-[28px] px-2.5 py-0.5 rounded-lg border border-[#C9B798] bg-white text-[11px] font-bold text-[#263A1F] hover:bg-[#FAF4E8] cursor-pointer whitespace-nowrap shrink-0"
        >
          Show Chores
        </button>
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 z-10 border-b transition-colors ${
        nextStep?.urgent
          ? 'bg-[#FEF3C7] border-[#F59E0B]/60'
          : totalRewardsWaiting > 0
          ? 'bg-[#FEF9E7] border-[#EAB308]/60'
          : allShiftsDone
          ? 'bg-[#ECF8E9] border-[#B7DFB0]'
          : 'bg-[#F4ECDC] border-[#DFD2B8]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              nextStep?.urgent
                ? 'bg-[#DC2626] text-white'
                : canClaimDailyStar
                ? 'bg-[#D97706] text-white'
                : activeShift === 'night'
                ? 'bg-[#312E81] text-white'
                : activeShift === 'afternoon'
                ? 'bg-[#B45309] text-white'
                : 'bg-[#2D5A27] text-white'
            }`}
          >
            {nextStep?.urgent ? (
              <HeartPulse className="w-4 h-4" />
            ) : canClaimDailyStar ? (
              <Award className="w-4 h-4" />
            ) : (
              <PhaseIcon phase={activeShift} className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs sm:text-sm font-bold text-[#263A1F] truncate">
                {canClaimDailyStar
                  ? `All Day ${state.day} Chores Complete! Claim Daily Star (+$45)!`
                  : allShiftsDone
                  ? `All Day ${state.day} Chores Complete & Daily Star Won!`
                  : `${PHASE_META[activeShift].label}: ${nextStep ? nextStep.title : 'Claim Shift Bonus!'}`}
              </span>
              <span className="hidden md:inline text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums shrink-0">
                · {totalCompletedCount}/{totalCount} done
              </span>
            </div>
            <p className="hidden sm:block text-[11px] font-medium text-[#5C4B3A] truncate">
              {canClaimDailyStar
                ? 'You finished Morning, Afternoon, and Night chores! Claim your Daily Star Award!'
                : allShiftsDone
                ? `Next sunrise in ${nextDayCountdown ?? '4h'} (Patient Farmer Bonus waiting!) · Play Horse Rodeo or visit Co-Farmers!`
                : nextStep
                ? `${nextStep.detail} (Reward: +$${nextStep.rewardCoins})`
                : 'Claim your shift completion bonus (+$15)!'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canClaimDailyStar ? (
            <button
              type="button"
              onClick={onClaimDailyStar}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>Claim Daily Star (+$45)</span>
            </button>
          ) : claimablePhaseBonuses.length > 0 && onClaimPhaseBonus ? (
            <button
              type="button"
              onClick={() => onClaimPhaseBonus(claimablePhaseBonuses[0])}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Claim {PHASE_META[claimablePhaseBonuses[0]].label} (+$15)</span>
            </button>
          ) : unclaimedDoneSteps.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                const first = unclaimedDoneSteps[0];
                onClaimTodoReward(first.id, first.rewardCoins, first.rewardXp);
              }}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span>Claim +${unclaimedDoneSteps[0].rewardCoins}</span>
            </button>
          ) : allShiftsDone ? (
            <div className="flex items-center gap-1.5">
              {nextDayCountdown && (
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold font-[var(--font-mono)] tabular-nums text-[#2D5A27]">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{nextDayCountdown}</span>
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onExecuteAction({ type: 'openRodeo' });
                }}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>Horse Rodeo</span>
              </button>
            </div>
          ) : nextStep ? (
            <button
              type="button"
              onClick={() => handleRunStep(nextStep)}
              className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap ${
                nextStep.urgent
                  ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                  : nextStep.action.type === 'openMarket' && activeTab === 'market'
                  ? 'bg-[#D97706] hover:bg-[#B45309]'
                  : 'bg-[#2D5A27] hover:bg-[#23481E]'
              }`}
            >
              <span>{nextStep.buttonLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleOpenModal}
            aria-expanded={expanded}
            aria-label={expanded ? 'Hide farm chores' : 'Show farm chores'}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-[#C9B798] bg-white/90 hover:bg-white text-[11px] font-bold text-[#3A3022] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap font-[var(--font-mono)] tabular-nums"
          >
            <span className="hidden sm:inline">{PHASE_META[activeShift].label}</span>
            <span>
              {totalCompletedCount}/{totalCount}
            </span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[#DFD2B8] bg-[#FBF7EE] px-3 sm:px-4 py-3">
          <div className="max-w-7xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {PHASE_ORDER.map((phase) => (
                  <button
                    key={phase}
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setManualPhase(phase);
                    }}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                      selectedPhase === phase
                        ? PHASE_META[phase].activeTabClass
                        : 'bg-white border-[#DFD2B8] text-[#3A3022]'
                    }`}
                  >
                    <PhaseIcon phase={phase} className="w-3.5 h-3.5" />
                    <span>{PHASE_META[phase].label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  setExpanded(false);
                  setMinimized(true);
                }}
                className="text-[11px] font-bold text-[#6B5B4A] hover:text-[#263A1F] cursor-pointer"
              >
                Minimize
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {selectedSteps.map((step) => {
                const isClaimed = claimedTodoIds.has(step.id);
                const canClaim = selectedUnlocked && step.done && !isClaimed;

                return (
                  <div
                    key={step.id}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      !selectedUnlocked
                        ? 'border-[#E2D6BF] bg-[#F7F2E7] text-[#6B5B4A] opacity-80'
                        : canClaim
                        ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#78350F]'
                        : step.done
                        ? 'border-[#BBD9B4] bg-[#F1F8EF] text-[#2D5A27]'
                        : step.urgent
                        ? 'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#DFD2B8] bg-white text-[#2B241A]'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!selectedUnlocked}
                      onClick={() => handleRunStep(step)}
                      className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                    >
                      {!selectedUnlocked ? (
                        <Lock className="w-4 h-4 shrink-0 text-[#9B8B76]" />
                      ) : (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            step.done ? 'text-[#15803D]' : step.urgent ? 'text-[#DC2626]' : 'text-[#C9B38A]'
                          }`}
                        />
                      )}
                      <div className="min-w-0">
                        <div className={`text-xs font-bold truncate ${step.done && isClaimed ? 'line-through opacity-80' : ''}`}>
                          {step.title}
                        </div>
                        <div className="text-[10px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                          {isClaimed ? 'Award Claimed' : `Award: +$${step.rewardCoins} · +${step.rewardXp} XP`}
                        </div>
                      </div>
                    </button>

                    {!selectedUnlocked ? (
                      <span className="text-[10px] font-bold text-[#8A7965] shrink-0">Locked</span>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => onClaimTodoReward(step.id, step.rewardCoins, step.rewardXp)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-[11px] font-bold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Gift className="w-3 h-3" />
                        <span>Claim +${step.rewardCoins}</span>
                      </button>
                    ) : !step.done ? (
                      <button
                        type="button"
                        onClick={() => handleRunStep(step)}
                        aria-label={step.buttonLabel}
                        className="min-h-[30px] px-2 py-1 rounded-lg bg-[#F4ECDC] hover:bg-[#E7DAC0] text-[11px] font-bold text-[#2D5A27] inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                      >
                        <span>{step.inlineAction ? step.buttonLabel : 'Go'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-[#15803D] shrink-0">Done</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
