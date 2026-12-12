import React, { useState } from 'react';
import { ArrowUpCircle, Check, Heart, Lock, Play, Sparkles, Users, X } from 'lucide-react';
import { FARM_WORKERS, FARMHAND_TIERS } from '../game/data';
import {
  getFarmAssistant,
  getHiredWorkerCount,
  getUnlockedPenCount,
  hasHiredWorker,
} from '../game/engine';
import { CustomFarmerAvatar, FarmState, FarmWorkerId } from '../game/types';
import { CustomFarmerBuilder, CustomFarmerPortrait, sanitizeCustomFarmer } from './CustomFarmerAvatar';
import { FarmhandIcon, FarmWorkerIcon } from './FarmIcons';

interface BarnAssistantModalProps {
  state: FarmState;
  initialTab?: 'assistant' | 'workers';
  onHireOrUpgrade: (name: string, avatar: CustomFarmerAvatar) => void;
  onSaveLook: (name: string, avatar: CustomFarmerAvatar) => void;
  onHireWorker?: (workerId: FarmWorkerId) => void;
  onRunWorker?: (workerId: FarmWorkerId) => void;
  onClose: () => void;
}

export const BarnAssistantModal: React.FC<BarnAssistantModalProps> = ({
  state,
  initialTab = 'assistant',
  onHireOrUpgrade,
  onSaveLook,
  onHireWorker,
  onRunWorker,
  onClose,
}) => {
  const current = getFarmAssistant(state);
  const unlockedPens = getUnlockedPenCount(state);
  const totalCrewHired = getHiredWorkerCount(state);

  const [tab, setTab] = useState<'assistant' | 'workers'>(initialTab);
  const [name, setName] = useState(current.name);
  const [avatar, setAvatar] = useState<CustomFarmerAvatar>(sanitizeCustomFarmer(current.avatar));

  const tier1 = FARMHAND_TIERS[0];
  const tier2 = FARMHAND_TIERS[1];
  const nextSpec = current.tier === 0 ? tier1 : current.tier === 1 ? tier2 : null;

  const nextLevelMet = nextSpec ? state.level >= nextSpec.unlockLevel : true;
  const nextPensMet = nextSpec ? unlockedPens >= nextSpec.minUnlockedPens : true;
  const nextAffordable = nextSpec ? state.coins >= nextSpec.cost : false;
  const canPurchaseNext = Boolean(nextSpec && nextLevelMet && nextPensMet && nextAffordable);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-5 overflow-y-auto overscroll-contain touch-pan-y"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Farm Crew and Barn Assistants"
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            {current.tier > 0 ? (
              <div className="w-11 h-13 rounded-xl bg-[#EBF6E7] border-2 border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                <CustomFarmerPortrait farmer={avatar} className="w-11 h-13" showBackdrop={false} />
              </div>
            ) : (
              <FarmhandIcon className="w-11 h-11 shrink-0" />
            )}
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] truncate">
                Farm Crew &amp; Barn Assistants
              </h2>
              <p className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                {totalCrewHired}/7 Hired · Level {state.level} · Coins ${state.coins}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Segmented Tab Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE0CB] border border-[#D5C6AA]">
              <button
                type="button"
                onClick={() => setTab('assistant')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'assistant'
                    ? 'bg-white text-[#263A1F] shadow-xs'
                    : 'text-[#5C4B3A] hover:text-[#263A1F]'
                }`}
              >
                Barn Assistant
              </button>
              <button
                type="button"
                onClick={() => setTab('workers')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'workers'
                    ? 'bg-white text-[#263A1F] shadow-xs'
                    : 'text-[#5C4B3A] hover:text-[#263A1F]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Farm Workers ({FARM_WORKERS.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Farm Crew"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        {tab === 'assistant' ? (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-4">
              {/* Wholesome No-Machinery Note & Available Coins */}
              <div className="rounded-2xl border border-[#C8DCBE] bg-[#EDF7EA] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Heart className="w-4 h-4 text-[#2D5A27] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#263A1F] leading-relaxed">
                    No noisy machines for caring for animals or milking cows! Hire a helpful Barn Assistant and design their look — while cow milking, sheep shearing, and egg gathering stay hands-on with you.
                  </p>
                </div>
                <div className="shrink-0 sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-[#C8DCBE]">
                  <div className="text-[11px] font-semibold text-[#4A3D2C]">Your Coins</div>
                  <div className="font-[var(--font-mono)] text-base font-bold text-[#2D5A27] tabular-nums">
                    ${state.coins}
                  </div>
                </div>
              </div>

              {/* 2-Stage Assistant Tiers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FARMHAND_TIERS.map((spec) => {
                  const owned = current.tier >= spec.tier;
                  const isNext = nextSpec?.tier === spec.tier;
                  return (
                    <div
                      key={spec.tier}
                      className={`rounded-2xl border p-3.5 space-y-1.5 ${
                        owned
                          ? 'border-[#8CB883] bg-[#EDF7EA]'
                          : isNext
                          ? 'border-[#D97706]/55 bg-[#FFFBEB]'
                          : 'border-[#E5D9C3] bg-white opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold font-[var(--font-mono)] tabular-nums">
                        <span className="text-[#7C5A34]">Stage {spec.tier}</span>
                        {owned ? (
                          <span className="inline-flex items-center gap-1 text-[#2D5A27]">
                            <Check className="w-3.5 h-3.5" />
                            <span>Hired</span>
                          </span>
                        ) : (
                          <span className="text-[#92400E]">${spec.cost}</span>
                        )}
                      </div>
                      <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                        {spec.name}
                      </h3>
                      <p className="text-xs text-[#4A3D2C] leading-relaxed">{spec.summary}</p>
                      <div className="pt-1 text-[11px] font-bold text-[#2D5A27] font-[var(--font-mono)] tabular-nums">
                        Lv {spec.unlockLevel} · {spec.minUnlockedPens}+ Pens (have {unlockedPens})
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Assistant Name & Custom Avatar Builder */}
              <div className="rounded-2xl border border-[#DFD2B8] bg-white p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="block">
                      <span className="text-xs font-bold text-[#5C4B3A]">
                        Assistant Name
                      </span>
                      <input
                        type="text"
                        maxLength={18}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Sunny Helper"
                        className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] px-3 py-2 text-sm font-bold text-[#2B241A] select-text"
                      />
                    </label>
                  </div>
                  <div className="text-xs font-semibold text-[#6B5B4A]">
                    Pick their overalls, hat, cowboy boots &amp; hair!
                  </div>
                </div>

                <CustomFarmerBuilder value={avatar} onChange={setAvatar} />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="shrink-0 border-t border-[#E5D9C3] bg-[#F4ECDC] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setTab('workers')}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] text-xs font-bold text-[#263A1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#2D5A27]" />
                <span>See Other 6 Farm Workers</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {current.tier > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveLook(name, sanitizeCustomFarmer(avatar));
                      onClose();
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2D5A27]/40 bg-white hover:bg-[#EDF7EA] text-xs sm:text-sm font-bold text-[#263A1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-[#2D5A27]" />
                    <span>Save Assistant Look</span>
                  </button>
                )}

                {nextSpec && (
                  <button
                    type="button"
                    disabled={!canPurchaseNext}
                    onClick={() => {
                      onHireOrUpgrade(name, sanitizeCustomFarmer(avatar));
                      onClose();
                    }}
                    className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap tabular-nums ${
                      canPurchaseNext
                        ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer'
                        : 'bg-[#E5D9C3] text-[#6B5B4A] cursor-not-allowed'
                    }`}
                  >
                    {!nextLevelMet ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Reach Level {nextSpec.unlockLevel}</span>
                      </>
                    ) : !nextPensMet ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>
                          Unlock {nextSpec.minUnlockedPens} Pens ({unlockedPens}/{nextSpec.minUnlockedPens})
                        </span>
                      </>
                    ) : !nextAffordable ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Need ${nextSpec.cost} to {current.tier === 0 ? 'Hire' : 'Upgrade'}</span>
                      </>
                    ) : current.tier === 0 ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Hire {name.trim() || 'Assistant'} · ${nextSpec.cost}</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpCircle className="w-4 h-4 shrink-0" />
                        <span>Upgrade to Head Farmhand · ${nextSpec.cost}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-3.5">
              <p className="text-xs sm:text-sm text-[#4A3D2C] leading-relaxed">
                Hire specialist workers to help run your fields, irrigation, tractor prep, sheep &amp; horse care, Cozy Care Hut checkups, and Farmers Market deliveries.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FARM_WORKERS.map((worker) => {
                  const hired = hasHiredWorker(state, worker.id);
                  const levelMet = state.level >= worker.unlockLevel;
                  const affordable = state.coins >= worker.cost;
                  const canHire = !hired && levelMet && affordable;

                  return (
                    <article
                      key={worker.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                        hired
                          ? 'border-[#8CB883] bg-[#EDF7EA]'
                          : 'border-[#DFD2B8] bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <FarmWorkerIcon workerId={worker.id} className="w-12 h-12 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                            {worker.roleLabel} · Lv {worker.unlockLevel} ·{' '}
                            {hired ? 'Hired on Farm' : `$${worker.cost}`}
                          </div>
                          <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F] leading-snug mt-0.5">
                            {worker.title}
                          </h3>
                          <p className="text-xs text-[#4A3D2C] leading-relaxed mt-1">
                            {worker.summary}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#E6DAC2]/70 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#2D5A27] truncate">
                          {worker.benefitLabel}
                        </span>

                        {hired ? (
                          onRunWorker ? (
                            <button
                              type="button"
                              onClick={() => onRunWorker(worker.id)}
                              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Play className="w-3.5 h-3.5 shrink-0" />
                              <span>{worker.actionLabel}</span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2D5A27] shrink-0">
                              <Check className="w-4 h-4" />
                              <span>Active</span>
                            </span>
                          )
                        ) : !levelMet ? (
                          <div className="min-h-[40px] px-3 py-2 rounded-xl bg-[#EFE7D6] text-[#6B5B4A] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span>Level {worker.unlockLevel}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canHire || !onHireWorker}
                            onClick={() => onHireWorker?.(worker.id)}
                            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                              canHire
                                ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer'
                                : 'bg-[#EFE7D6] text-[#6B5B4A] cursor-not-allowed'
                            }`}
                          >
                            {!affordable ? (
                              <>
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>Need ${worker.cost}</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>Hire · ${worker.cost}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 border-t border-[#E5D9C3] bg-[#F4ECDC] px-4 sm:px-6 py-3 flex items-center justify-between gap-2.5">
              <span className="text-xs font-semibold text-[#5C4B3A]">
                Hired workers also add 1-tap helper buttons right inside your Fields, Care Hut, Pens &amp; Market!
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
