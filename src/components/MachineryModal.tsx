import React from 'react';
import { ArrowUpCircle, Check, Lock, Pencil, Tractor, Wrench, X } from 'lucide-react';
import { FARM_WORKERS, FARMHAND_TIERS, MACHINERY_LIST } from '../game/data';
import {
  getFarmAssistant,
  getFarmFieldCount,
  getHiredWorkerCount,
  getMachineryEffectiveCost,
  getMachineryTier,
  getRankTitle,
  getUnlockedPenCount,
  getXpProgress,
  hasHiredWorker,
} from '../game/engine';
import { FarmState, MachineryId } from '../game/types';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { FarmhandIcon } from './FarmIcons';

interface MachineryModalProps {
  state: FarmState;
  onBuy: (machineId: MachineryId) => void;
  onOpenAssistant?: () => void;
  onClose?: () => void;
  asScreen?: boolean;
}

export const MachineryModal: React.FC<MachineryModalProps> = ({
  state,
  onBuy,
  onOpenAssistant,
  onClose,
  asScreen = false,
}) => {
  const assistant = getFarmAssistant(state);
  const unlockedPens = getUnlockedPenCount(state);
  const totalCrewHired = getHiredWorkerCount(state);
  const totalCrewSlots = 1 + FARM_WORKERS.length;
  const hasMechanicDiscount = hasHiredWorker(state, 'equipment_operator');
  const nextAssistantSpec = assistant.tier === 0 ? FARMHAND_TIERS[0] : assistant.tier === 1 ? FARMHAND_TIERS[1] : null;
  const xpProg = getXpProgress(state.xp, state.level);
  const currentFields = getFarmFieldCount(state);
  const ownedCount = Object.values(state.machinery).filter(Boolean).length;
  const fieldUpgradesCount = MACHINERY_LIST.filter(
    (m) => m.fieldUpgrade && getMachineryTier(state, m.id) >= 2
  ).length;

  const body = (
    <div
      className={
        asScreen
          ? 'w-full h-full flex flex-col bg-[#FBF7EE] text-[#2B241A] overflow-hidden'
          : 'w-full max-w-3xl max-h-[88dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden'
      }
    >
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
            <Tractor className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] truncate">
              Machinery Barn &amp; Farm Upgrades
            </h2>
            <p className="text-xs font-medium text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
              Level {state.level} · {getRankTitle(state.level)} · {currentFields} Fields ({state.plots.length} Plots) · {ownedCount}/{MACHINERY_LIST.length} Owned
              {fieldUpgradesCount > 0 ? ` · ${fieldUpgradesCount} Whole-Field` : ''}
            </p>
          </div>
        </div>
        {!asScreen && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Machinery Barn"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Content: XP Progress Notification + Gradual Machinery Progression */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5">
        <div className="max-w-5xl mx-auto space-y-3.5">
          {/* XP & Farm Growth Strip */}
          <div className="rounded-2xl border border-[#E5D9C3] bg-[#FAF5EA] px-4 py-3 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4A3D2C]">
                  <span>Progress to Level {state.level + 1}</span>
                  <span className="font-[var(--font-mono)] tabular-nums">
                    {xpProg.current} / {xpProg.needed} XP
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full rounded-full bg-[#E5D9C3] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2D5A27] transition-all duration-300"
                    style={{ width: `${xpProg.pct}%` }}
                  />
                </div>
              </div>
              <div className="flex sm:block items-center justify-between sm:text-right shrink-0">
                <div className="text-[11px] font-semibold text-[#6B5B4A]">Available Coins</div>
                <div className="font-[var(--font-mono)] text-base font-bold text-[#2D5A27] tabular-nums">
                  ${state.coins}
                </div>
              </div>
            </div>
            <p className="text-xs text-[#574938] leading-relaxed pt-2 border-t border-[#EAE0CB]">
              Machinery is completely optional — small farms work great by hand! As you expand your fields, unlock{' '}
              <strong className="text-[#263A1F]">Stage 1 (1 Row at a time)</strong> first, then upgrade gradually to{' '}
              <strong className="text-[#263A1F]">Stage 2 (Whole Field in 1 click)</strong> when your farm grows bigger.
            </p>
          </div>

          {/* Farm Crew & Barn Assistant Hiring Card */}
          {onOpenAssistant && (
            <div
              className={`rounded-2xl border p-4 transition-colors ${
                totalCrewHired > 0
                  ? 'border-[#8CB883] bg-[#EDF7EA]'
                  : 'border-[#D97706]/45 bg-[#FFFBEB]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  {assistant.tier > 0 ? (
                    <div className="w-12 h-14 rounded-xl bg-[#EBF6E7] border-2 border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                      <CustomFarmerPortrait farmer={assistant.avatar} className="w-12 h-14" showBackdrop={false} />
                    </div>
                  ) : (
                    <FarmhandIcon className="w-12 h-12 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                        Farm Crew &amp; Barn Assistants
                      </h3>
                      <span className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                        · {totalCrewHired}/{totalCrewSlots} Workers Hired
                        {hasMechanicDiscount ? ' · 15% Mechanic Discount Active' : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#3A3022] leading-relaxed">
                      Hire your custom Barn Assistant plus Field Hands, Irrigation Techs, Equipment Operators (15% off machinery!), Shearer &amp; Farrier, Farm Vet, and Market Helper.
                      {assistant.tier === 0 && nextAssistantSpec
                        ? ` Barn Assistant unlocks at Lv ${nextAssistantSpec.unlockLevel} with ${nextAssistantSpec.minUnlockedPens} Pens (have ${unlockedPens}).`
                        : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className={`shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
                    totalCrewHired === 0
                      ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
                      : 'bg-white hover:bg-[#EFE6D4] border border-[#2D5A27]/40 text-[#263A1F]'
                  }`}
                >
                  {totalCrewHired === 0 ? (
                    <>
                      <ArrowUpCircle className="w-4 h-4 shrink-0" />
                      <span>Hire Farm Crew</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-4 h-4 text-[#2D5A27] shrink-0" />
                      <span>Manage Farm Crew</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Machinery Cards */}
          {MACHINERY_LIST.map((m) => {
            const tier = getMachineryTier(state, m.id);
            const hasFieldUpgrade = Boolean(m.fieldUpgrade);
            const isMaxed = hasFieldUpgrade ? tier >= 2 : tier >= 1;
            const stage1Unlocked = state.level >= m.unlockLevel;
            const stage1Cost = getMachineryEffectiveCost(state, m.cost);
            const stage1Affordable = state.coins >= stage1Cost;

            const upgrade = m.fieldUpgrade;
            const stage2FieldsMet = upgrade ? currentFields >= upgrade.minFields : true;
            const stage2LevelMet = upgrade ? state.level >= upgrade.unlockLevel : true;
            const stage2Unlocked = tier >= 1 && stage2FieldsMet && stage2LevelMet;
            const stage2Cost = upgrade ? getMachineryEffectiveCost(state, upgrade.cost) : 0;
            const stage2Affordable = upgrade ? state.coins >= stage2Cost : false;

            const activeSummary =
              tier >= 2 && upgrade ? upgrade.summary : m.summary;
            const activeBenefit =
              tier >= 2 && upgrade ? upgrade.benefitLabel : m.benefitLabel;
            const stageStatusText =
              tier === 0
                ? `Level ${m.unlockLevel} · Starter Equipment`
                : tier === 1 && upgrade
                ? `Stage 1 Owned (Row) · Upgrade unlocks at ${upgrade.minFields} Fields & Lv ${upgrade.unlockLevel}`
                : tier >= 2
                ? 'Stage 2 Active · Whole-Field Upgraded'
                : 'Active on Farm';

            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isMaxed
                    ? 'border-[#8CB883] bg-[#EDF7EA]'
                    : tier >= 1
                    ? 'border-[#C8DCBE] bg-[#F6FAF4]'
                    : 'border-[#DFD2B8] bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                        {tier >= 2 && upgrade ? upgrade.name : m.name}
                      </h3>
                      <span className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                        · {stageStatusText}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#3A3022] leading-relaxed">{activeSummary}</p>
                    <p className="mt-1.5 text-xs font-semibold text-[#2D5A27]">{activeBenefit}</p>

                    {/* Gradual 2-Stage Roadmap for Field Machinery */}
                    {upgrade && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#E8DEC8] grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-0.5 font-bold ${
                              tier >= 1 ? 'text-[#2D5A27]' : 'text-[#8C6E52]'
                            }`}
                          >
                            {tier >= 1 ? '✓' : '1.'}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-[#263A1F]">
                              Stage 1 · Row Machine (4 plots)
                            </div>
                            <div className="text-[11px] text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                              Lv {m.unlockLevel} · ${stage1Cost}
                              {tier >= 1 ? ' · Owned' : ''}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-0.5 font-bold ${
                              tier >= 2 ? 'text-[#2D5A27]' : 'text-[#8C6E52]'
                            }`}
                          >
                            {tier >= 2 ? '✓' : '2.'}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-[#263A1F]">
                              Stage 2 · {upgrade.name} (16 plots)
                            </div>
                            <div className="text-[11px] text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                              Lv {upgrade.unlockLevel} · {upgrade.minFields}+ Fields (have {currentFields}) · ${stage2Cost}
                              {tier >= 2 ? ' · Upgraded' : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="mt-2 pt-2 border-t border-[#EFE6D4] text-xs text-[#6B5B4A]">
                      Real Farming Note: {m.realFarmFact}
                    </p>
                  </div>

                  <div className="shrink-0 sm:self-center">
                    {isMaxed ? (
                      <div className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold whitespace-nowrap">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{hasFieldUpgrade ? 'Whole Field Active' : 'Active on Farm'}</span>
                      </div>
                    ) : tier === 0 ? (
                      !stage1Unlocked ? (
                        <div className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#EFE7D6] text-[#6B5B4A] text-xs font-bold whitespace-nowrap">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>Reach Level {m.unlockLevel}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!stage1Affordable}
                          onClick={() => onBuy(m.id)}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                        >
                          <Wrench className="w-4 h-4 shrink-0" />
                          <span>
                            {hasFieldUpgrade ? `Buy Row · $${stage1Cost}` : `Buy for $${stage1Cost}`}
                          </span>
                        </button>
                      )
                    ) : upgrade && !stage2Unlocked ? (
                      <div className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#EFE7D6] text-[#6B5B4A] text-xs font-bold whitespace-nowrap tabular-nums">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {!stage2FieldsMet
                            ? `Grow to ${upgrade.minFields} Fields (${currentFields}/${upgrade.minFields})`
                            : `Reach Level ${upgrade.unlockLevel}`}
                        </span>
                      </div>
                    ) : upgrade ? (
                      <button
                        type="button"
                        disabled={!stage2Affordable}
                        onClick={() => onBuy(m.id)}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold hover:bg-[#23481E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        <ArrowUpCircle className="w-4 h-4 shrink-0" />
                        <span>Upgrade Field · ${stage2Cost}</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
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

