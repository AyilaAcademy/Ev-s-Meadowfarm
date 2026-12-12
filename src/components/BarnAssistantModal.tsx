import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Check,
  Heart,
  Lock,
  Palette,
  Play,
  Sparkles,
  Store,
  Tractor,
  Users,
  X,
} from 'lucide-react';
import { FARM_WORKER_MAP, FARM_WORKERS, FARMHAND_TIERS } from '../game/data';
import {
  getDefaultWorkerProfileForSlot,
  getFarmAssistant,
  getFarmWorkerProfile,
  getHiredWorkerCount,
  getUnlockedPenCount,
  getWorkerStaffingOverview,
} from '../game/engine';
import { CustomFarmerAvatar, FarmState, FarmWorkerId } from '../game/types';
import {
  CustomFarmerBuilder,
  CustomFarmerPortrait,
  GEAR_OPTIONS,
  OUTFIT_STYLE_OPTIONS,
  sanitizeCustomFarmer,
} from './CustomFarmerAvatar';
import { FarmhandIcon } from './FarmIcons';

interface BarnAssistantModalProps {
  state: FarmState;
  initialTab?: 'assistant' | 'workers';
  onHireOrUpgrade: (name: string, avatar: CustomFarmerAvatar) => void;
  onSaveLook: (name: string, avatar: CustomFarmerAvatar) => void;
  onSaveWorkerProfile?: (
    workerId: FarmWorkerId,
    name: string,
    avatar: CustomFarmerAvatar,
    slotIndex?: number
  ) => void;
  onHireWorker?: (
    workerId: FarmWorkerId,
    customProfile?: { name?: string; avatar?: CustomFarmerAvatar },
    slotIndex?: number
  ) => void;
  onRunWorker?: (workerId: FarmWorkerId) => void;
  onClose: () => void;
}

export const BarnAssistantModal: React.FC<BarnAssistantModalProps> = ({
  state,
  initialTab = 'assistant',
  onHireOrUpgrade,
  onSaveLook,
  onSaveWorkerProfile,
  onHireWorker,
  onRunWorker,
  onClose,
}) => {
  const current = getFarmAssistant(state);
  const unlockedPens = getUnlockedPenCount(state);
  const totalCrewHired = getHiredWorkerCount(state);
  const staffing = useMemo(() => getWorkerStaffingOverview(state), [state]);
  const totalCrewNeeded = 1 + staffing.totalNeededSpecialists;

  const [tab, setTab] = useState<'assistant' | 'workers'>(initialTab);
  const [name, setName] = useState(current.name);
  const [avatar, setAvatar] = useState<CustomFarmerAvatar>(sanitizeCustomFarmer(current.avatar));

  // Worker Creator Studio state (supports multiple worker slots per role based on farm size)
  const [editingWorkerId, setEditingWorkerId] = useState<FarmWorkerId | null>(null);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number>(0);
  const [workerDraftName, setWorkerDraftName] = useState('');
  const [workerDraftAvatar, setWorkerDraftAvatar] = useState<CustomFarmerAvatar>(() =>
    sanitizeCustomFarmer(getDefaultWorkerProfileForSlot('field_hand', 0).avatar)
  );

  const tier1 = FARMHAND_TIERS[0];
  const tier2 = FARMHAND_TIERS[1];
  const nextSpec = current.tier === 0 ? tier1 : current.tier === 1 ? tier2 : null;

  const nextLevelMet = nextSpec ? state.level >= nextSpec.unlockLevel : true;
  const nextPensMet = nextSpec ? unlockedPens >= nextSpec.minUnlockedPens : true;
  const nextAffordable = nextSpec ? state.coins >= nextSpec.cost : false;
  const canPurchaseNext = Boolean(nextSpec && nextLevelMet && nextPensMet && nextAffordable);

  const openWorkerCreator = (workerId: FarmWorkerId, slotIndex: number = 0) => {
    const profile = getFarmWorkerProfile(state, workerId, slotIndex);
    setEditingWorkerId(workerId);
    setEditingSlotIndex(slotIndex);
    setWorkerDraftName(profile.name);
    setWorkerDraftAvatar(sanitizeCustomFarmer(profile.avatar));
  };

  const editingSpec = editingWorkerId ? FARM_WORKER_MAP[editingWorkerId] : null;
  const editingRole = editingWorkerId ? staffing.roles[editingWorkerId] : null;
  const editingSlotHired = Boolean(editingRole && editingSlotIndex < editingRole.hired);
  const editingCanAddSlot = Boolean(
    editingRole && !editingSlotHired && editingRole.hired < editingRole.needed
  );
  const editingNextCost = editingRole ? editingRole.nextHireCost : editingSpec?.cost ?? 0;
  const editingLevelMet = editingSpec ? state.level >= editingSpec.unlockLevel : false;
  const editingAffordable = state.coins >= editingNextCost;
  const canHireEditing = Boolean(editingSpec && editingCanAddSlot && editingLevelMet && editingAffordable);

  const fieldsNeededCount =
    staffing.roles.field_hand.needed +
    staffing.roles.irrigation_tech.needed +
    staffing.roles.equipment_operator.needed;
  const fieldsHiredCount =
    staffing.roles.field_hand.hired +
    staffing.roles.irrigation_tech.hired +
    staffing.roles.equipment_operator.hired;

  const barnsNeededCount =
    staffing.roles.farm_vet.needed + staffing.roles.shearer_farrier.needed;
  const barnsHiredCount =
    staffing.roles.farm_vet.hired + staffing.roles.shearer_farrier.hired;

  const marketNeededCount = staffing.roles.market_helper.needed;
  const marketHiredCount = staffing.roles.market_helper.hired;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-5 overflow-y-auto overscroll-contain touch-pan-y"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Farm Crew and Barn Assistants"
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            {tab === 'workers' && editingWorkerId ? (
              <div className="w-11 h-13 rounded-xl bg-[#EBF6E7] border-2 border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                <CustomFarmerPortrait farmer={workerDraftAvatar} className="w-11 h-13" showBackdrop={false} />
              </div>
            ) : current.tier > 0 || tab === 'assistant' ? (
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
                {totalCrewHired}/{totalCrewNeeded} Staffed · {staffing.fieldCount} Fields ·{' '}
                {staffing.totalAnimals} Animals · ${state.coins}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Segmented Tab Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE0CB] border border-[#D5C6AA]">
              <button
                type="button"
                onClick={() => {
                  setTab('assistant');
                  setEditingWorkerId(null);
                }}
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
                <span>
                  Manage Workers ({staffing.totalHiredSpecialists}/{staffing.totalNeededSpecialists})
                </span>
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
                    Pick their uniform, overalls, hat, gear &amp; boots!
                  </div>
                </div>

                <CustomFarmerBuilder
                  value={avatar}
                  onChange={setAvatar}
                  title="Your Barn Assistant"
                  subtitle="Dress them in farm uniforms, overalls, cool hats, boots & farm gear!"
                />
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
                <span>
                  Manage Workers ({staffing.totalHiredSpecialists}/{staffing.totalNeededSpecialists})
                </span>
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
        ) : editingWorkerId && editingSpec && editingRole ? (
          /* Worker Creator Studio View */
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#DFD2B8] bg-[#F4ECDC] px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setEditingWorkerId(null)}
                    className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#FAF4E8] text-xs font-bold text-[#263A1F] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All Workers</span>
                  </button>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#263A1F] font-[var(--font-display)] truncate">
                      {editingSpec.title} · Worker #{editingSlotIndex + 1} of {editingRole.needed} Needed
                    </div>
                    <div className="text-[11px] font-semibold text-[#5C4B3A] truncate">
                      {editingRole.zoneLabel} · {editingRole.sizeSummary}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-bold font-[var(--font-mono)] px-2.5 py-1 rounded-lg bg-white border border-[#D5C6AA] text-[#2D5A27] shrink-0">
                  {editingSlotHired
                    ? `Slot #${editingSlotIndex + 1} Hired`
                    : `Slot #${editingSlotIndex + 1} · Lv ${editingSpec.unlockLevel} · $${editingNextCost}`}
                </span>
              </div>

              {editingRole.roster.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#5C4B3A] mr-1">
                    Switch Worker Slot:
                  </span>
                  {editingRole.roster.map((slotProfile, idx) => {
                    const isSlotActive = idx === editingSlotIndex;
                    const isSlotHired = idx < editingRole.hired;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => openWorkerCreator(editingWorkerId, idx)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isSlotActive
                            ? 'bg-[#2D5A27] text-white'
                            : 'bg-white border border-[#D5C6AA] text-[#263A1F] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <span>
                          #{idx + 1} {slotProfile.name}
                        </span>
                        <span className="text-[10px] opacity-80">
                          ({isSlotHired ? 'Hired' : 'Open'})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="rounded-2xl border border-[#DFD2B8] bg-white p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="block">
                      <span className="text-xs font-bold text-[#5C4B3A]">
                        Worker #{editingSlotIndex + 1} Name
                      </span>
                      <input
                        type="text"
                        maxLength={22}
                        value={workerDraftName}
                        onChange={(e) => setWorkerDraftName(e.target.value)}
                        placeholder={getDefaultWorkerProfileForSlot(editingWorkerId, editingSlotIndex).name}
                        className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] px-3 py-2 text-sm font-bold text-[#2B241A] select-text"
                      />
                    </label>
                  </div>
                  <div className="text-xs font-semibold text-[#6B5B4A]">
                    Pick uniforms, hard hats, wrenches, guitars, baskets &amp; boots!
                  </div>
                </div>

                <CustomFarmerBuilder
                  value={workerDraftAvatar}
                  onChange={setWorkerDraftAvatar}
                  title={`${workerDraftName.trim() || getDefaultWorkerProfileForSlot(editingWorkerId, editingSlotIndex).name} · ${editingSpec.roleLabel}`}
                  subtitle="Tap Uniforms, Hat, Farm Gear & Boots to style this worker slot."
                  extraPresets={[
                    {
                      id: `signature_${editingWorkerId}_${editingSlotIndex}`,
                      label: `Signature Look #${editingSlotIndex + 1}`,
                      patch: getDefaultWorkerProfileForSlot(editingWorkerId, editingSlotIndex).avatar,
                    },
                  ]}
                />
              </div>
            </div>

            <div className="shrink-0 border-t border-[#E5D9C3] bg-[#F4ECDC] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setEditingWorkerId(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] text-xs font-bold text-[#4A3D2C] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const cleanAvatar = sanitizeCustomFarmer(workerDraftAvatar);
                    onSaveWorkerProfile?.(editingWorkerId, workerDraftName, cleanAvatar, editingSlotIndex);
                    setEditingWorkerId(null);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#2D5A27]/45 bg-white hover:bg-[#EDF7EA] text-xs sm:text-sm font-bold text-[#263A1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#2D5A27]" />
                  <span>Save Worker Look</span>
                </button>

                {editingCanAddSlot && (
                  <button
                    type="button"
                    disabled={!canHireEditing || !onHireWorker}
                    onClick={() => {
                      const cleanAvatar = sanitizeCustomFarmer(workerDraftAvatar);
                      onHireWorker?.(
                        editingWorkerId,
                        {
                          name: workerDraftName,
                          avatar: cleanAvatar,
                        },
                        editingSlotIndex
                      );
                      setEditingWorkerId(null);
                    }}
                    className={`min-h-[42px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums transition-colors ${
                      canHireEditing
                        ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer shadow-sm'
                        : 'bg-[#E5D9C3] text-[#6B5B4A] cursor-not-allowed'
                    }`}
                  >
                    {!editingLevelMet ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Reach Level {editingSpec.unlockLevel}</span>
                      </>
                    ) : !editingAffordable ? (
                      <>
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>Need ${editingNextCost}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>
                          Create &amp; Hire #{editingRole.hired + 1} · ${editingNextCost}
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Manage & Create Workers Roster (Size-Based Staffing Map) */
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-3.5">
              {/* Farm Size -> Where Workers Are Needed */}
              <div
                className={`rounded-2xl border p-3.5 space-y-3 ${
                  staffing.totalMissingSpecialists > 0
                    ? 'border-[#F59E0B]/55 bg-[#FFFBEB]'
                    : 'border-[#8CB883] bg-[#EDF7EA]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#263A1F] font-[var(--font-display)]">
                      Staffing Needed for Your Farm Size ({staffing.totalHiredSpecialists}/
                      {staffing.totalNeededSpecialists} Specialists)
                    </div>
                    <p className="text-[11px] font-semibold text-[#5C4B3A] font-[var(--font-mono)] tabular-nums">
                      {staffing.fieldCount} Fields ({staffing.plotCount} plots) · {staffing.unlockedPens} Unlocked Pens · {staffing.totalAnimals} Animals
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                      staffing.totalMissingSpecialists > 0
                        ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/50'
                        : 'bg-white text-[#2D5A27] border border-[#8CB883]'
                    }`}
                  >
                    {staffing.totalMissingSpecialists > 0
                      ? `Need +${staffing.totalMissingSpecialists} Workers`
                      : 'All Areas Staffed'}
                  </span>
                </div>

                {/* 3 Farm Zone Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[#DFD2B8] bg-white/90 px-3 py-2">
                    <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#263A1F]">
                      <span className="inline-flex items-center gap-1">
                        <Tractor className="w-3.5 h-3.5 text-[#2D5A27]" />
                        <span>Crop Fields</span>
                      </span>
                      <span
                        className={`font-[var(--font-mono)] tabular-nums ${
                          fieldsHiredCount >= fieldsNeededCount ? 'text-[#2D5A27]' : 'text-[#B45309]'
                        }`}
                      >
                        {fieldsHiredCount}/{fieldsNeededCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C4B3A] mt-0.5">
                      {staffing.fieldCount} Fields · Harvest, Water &amp; Till crews
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#DFD2B8] bg-white/90 px-3 py-2">
                    <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#263A1F]">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                        <span>Barns &amp; Care Hut</span>
                      </span>
                      <span
                        className={`font-[var(--font-mono)] tabular-nums ${
                          barnsHiredCount >= barnsNeededCount ? 'text-[#2D5A27]' : 'text-[#B45309]'
                        }`}
                      >
                        {barnsHiredCount}/{barnsNeededCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C4B3A] mt-0.5">
                      {staffing.totalAnimals} Animals · Vets &amp; Farrier prep
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#DFD2B8] bg-white/90 px-3 py-2">
                    <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#263A1F]">
                      <span className="inline-flex items-center gap-1">
                        <Store className="w-3.5 h-3.5 text-[#B45309]" />
                        <span>Market &amp; Wagons</span>
                      </span>
                      <span
                        className={`font-[var(--font-mono)] tabular-nums ${
                          marketHiredCount >= marketNeededCount ? 'text-[#2D5A27]' : 'text-[#B45309]'
                        }`}
                      >
                        {marketHiredCount}/{marketNeededCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C4B3A] mt-0.5">
                      {staffing.fieldCount + staffing.unlockedPens} Farm Areas · Sale bonus &amp; hauling
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FARM_WORKERS.map((worker) => {
                  const role = staffing.roles[worker.id];
                  const hiredCount = role.hired;
                  const neededCount = role.needed;
                  const missingCount = role.missing;
                  const isFullyStaffed = missingCount === 0;
                  const levelMet = state.level >= worker.unlockLevel;
                  const nextCost = role.nextHireCost;
                  const affordable = state.coins >= nextCost;
                  const canHireNext = !isFullyStaffed && levelMet && affordable;
                  const leadProfile = role.roster[0] ?? getFarmWorkerProfile(state, worker.id, 0);
                  const cleanAvatar = sanitizeCustomFarmer(leadProfile.avatar);
                  const outfitLabel =
                    OUTFIT_STYLE_OPTIONS.find((o) => o.id === cleanAvatar.outfitStyle)?.label || 'Uniform';
                  const gearLabel =
                    GEAR_OPTIONS.find((g) => g.id === (cleanAvatar.gear || 'none'))?.label || 'Hands Free';
                  const nextEditSlot = !isFullyStaffed ? hiredCount : 0;

                  return (
                    <article
                      key={worker.id}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                        isFullyStaffed
                          ? 'border-[#8CB883] bg-[#EDF7EA]'
                          : hiredCount > 0
                          ? 'border-[#D97706]/55 bg-[#FFFDF5]'
                          : 'border-[#DFD2B8] bg-white'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => openWorkerCreator(worker.id, nextEditSlot)}
                            title={`Customize ${worker.title} avatars & farm gear`}
                            className="w-16 h-20 rounded-xl bg-[#F4ECDC] border border-[#D5C6AA] hover:border-[#2D5A27] flex items-center justify-center shrink-0 overflow-hidden cursor-pointer shadow-xs transition-colors"
                          >
                            <CustomFarmerPortrait
                              farmer={cleanAvatar}
                              className="w-16 h-20"
                              showBackdrop={false}
                            />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                              <span>
                                {role.zoneLabel} · Lv {worker.unlockLevel}
                              </span>
                              <span
                                className={`font-bold ${
                                  isFullyStaffed ? 'text-[#2D5A27]' : 'text-[#B45309]'
                                }`}
                              >
                                {hiredCount}/{neededCount} {isFullyStaffed ? 'Staffed' : `Need +${missingCount}`}
                              </span>
                            </div>
                            <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F] leading-snug mt-0.5 truncate">
                              {worker.title}
                            </h3>
                            <div className="text-[11px] font-bold text-[#7C5A34] truncate">
                              {role.sizeSummary}
                            </div>
                            <p className="text-xs text-[#4A3D2C] leading-snug mt-1 line-clamp-2">
                              {worker.summary}
                            </p>
                            <div className="mt-1 text-[10px] font-bold text-[#2D5A27] truncate">
                              Lead: {leadProfile.name} · {outfitLabel}
                              {cleanAvatar.gear && cleanAvatar.gear !== 'none' ? ` · ${gearLabel}` : ''}
                            </div>
                          </div>
                        </div>

                        {/* Individual Worker Slots for this Area */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {role.roster.map((slotProf, idx) => {
                            const isSlotHired = idx < hiredCount;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => openWorkerCreator(worker.id, idx)}
                                title={`Customize #${idx + 1} ${slotProf.name}`}
                                className={`rounded-xl border px-2 py-1 inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer transition-colors ${
                                  isSlotHired
                                    ? 'border-[#8CB883] bg-white text-[#263A1F] hover:bg-[#F3FAF1]'
                                    : 'border-dashed border-[#D97706]/65 bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                                }`}
                              >
                                <div className="w-5 h-6 rounded-md bg-[#F4ECDC] overflow-hidden shrink-0">
                                  <CustomFarmerPortrait
                                    farmer={sanitizeCustomFarmer(slotProf.avatar)}
                                    className="w-5 h-6"
                                    showBackdrop={false}
                                  />
                                </div>
                                <span className="truncate max-w-[92px]">
                                  #{idx + 1} {slotProf.name}
                                </span>
                                <span className="text-[10px] font-[var(--font-mono)] opacity-75">
                                  {isSlotHired ? '✓' : 'Need'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#E6DAC2]/70 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openWorkerCreator(worker.id, nextEditSlot)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#FAF4E8] text-xs font-bold text-[#263A1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Palette className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                          <span>Create / Gear</span>
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {hiredCount > 0 && onRunWorker && (
                            <button
                              type="button"
                              onClick={() => onRunWorker(worker.id)}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Play className="w-3.5 h-3.5 shrink-0" />
                              <span>{worker.actionLabel}</span>
                            </button>
                          )}

                          {!isFullyStaffed ? (
                            !levelMet ? (
                              <div className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EFE7D6] text-[#6B5B4A] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>Level {worker.unlockLevel}</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={!canHireNext || !onHireWorker}
                                onClick={() => onHireWorker?.(worker.id, undefined, hiredCount)}
                                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                                  canHireNext
                                    ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer'
                                    : 'bg-[#EFE7D6] text-[#6B5B4A] cursor-not-allowed'
                                }`}
                              >
                                {!affordable ? (
                                  <>
                                    <Lock className="w-3.5 h-3.5 shrink-0" />
                                    <span>Need ${nextCost}</span>
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      Hire #{hiredCount + 1} · ${nextCost}
                                    </span>
                                  </>
                                )}
                              </button>
                            )
                          ) : !onRunWorker ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2D5A27] shrink-0">
                              <Check className="w-4 h-4" />
                              <span>
                                Staffed ({hiredCount}/{neededCount})
                              </span>
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 border-t border-[#E5D9C3] bg-[#F4ECDC] px-4 sm:px-6 py-3 flex items-center justify-between gap-2.5">
              <span className="text-xs font-semibold text-[#5C4B3A]">
                Tap any worker slot (#1, #2...) to customize their uniform &amp; gear, or expand your farm to unlock more crew!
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

