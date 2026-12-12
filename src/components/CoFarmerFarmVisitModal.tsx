import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Eye,
  Gift,
  Heart,
  Lock,
  Sprout,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { ANIMAL_ORDER, ANIMAL_SPECS, MACHINERY_LIST } from '../game/data';
import { CO_FARMER_GIFT_META, hydrateReadOnlyVisitedFarmState } from '../game/coFarmers';
import { CoFarmerFarmShowcase, CoFarmerGiftType } from '../game/types';
import { CanvasViewMode, FarmCanvas } from './FarmCanvas';
import { FarmerAvatarBadge } from './FarmIcons';
import { WeatherIcon } from './FarmModals';

interface CoFarmerFarmVisitModalProps {
  showcase: CoFarmerFarmShowcase;
  alreadyGiftedToday?: boolean;
  canLeaveGift?: boolean;
  onLeaveGiftBox?: (giftType: CoFarmerGiftType) => Promise<{ ok: boolean; message: string }>;
  onClose: () => void;
  onOpenTrade: (coFarmerFarmKey: string) => void;
}

const NOOP = () => {};
const GIFT_TYPE_ORDER: CoFarmerGiftType[] = ['heirloom_seeds', 'animal_treats', 'knitted_scarf'];

export const CoFarmerFarmVisitModal: React.FC<CoFarmerFarmVisitModalProps> = ({
  showcase,
  alreadyGiftedToday = false,
  canLeaveGift = false,
  onLeaveGiftBox,
  onClose,
  onOpenTrade,
}) => {
  const [viewMode, setViewMode] = useState<CanvasViewMode>('fields');
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [giftBusy, setGiftBusy] = useState(false);
  const [giftSentLocal, setGiftSentLocal] = useState(false);
  const [giftFeedback, setGiftFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const giftedToday = alreadyGiftedToday || giftSentLocal;

  const visitedState = useMemo(
    () => hydrateReadOnlyVisitedFarmState(showcase),
    [showcase]
  );

  const unlockedMachines = useMemo(
    () => MACHINERY_LIST.filter((m) => visitedState.machinery[m.id]),
    [visitedState]
  );

  const ownedAnimalsSummary = useMemo(
    () =>
      ANIMAL_ORDER.map((type) => ({
        type,
        name: ANIMAL_SPECS[type].name,
        count: visitedState.animals[type]?.unlocked ? visitedState.animals[type].count : 0,
      })).filter((a) => a.count > 0),
    [visitedState]
  );

  const plantedCount = useMemo(
    () => visitedState.plots.filter((p) => p.stage === 'planted' && !p.withered).length,
    [visitedState]
  );

  const handleSendGift = async (giftType: CoFarmerGiftType) => {
    if (!onLeaveGiftBox || giftBusy || giftedToday) return;
    setGiftBusy(true);
    setGiftFeedback(null);
    try {
      const result = await onLeaveGiftBox(giftType);
      setGiftFeedback(result);
      if (result.ok) {
        farmAudio.playSfx('ribbon');
        setGiftSentLocal(true);
        setShowGiftPicker(false);
      } else {
        farmAudio.playSfx('click');
      }
    } finally {
      setGiftBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FBF7EE] text-[#2B241A]">
      {/* Top Visitor Banner Header */}
      <header className="shrink-0 border-b border-[#D5C6AA] bg-[#F4ECDC] px-3 sm:px-5 py-2.5 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9B798] bg-white text-xs font-bold text-[#2B241A] hover:bg-[#EFE6D4] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Farm</span>
            </button>
            <FarmerAvatarBadge avatarId={showcase.avatarId} className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] truncate">
                  {showcase.farmName}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6EFE4] border border-[#BFD6BA] text-[11px] font-bold text-[#2D5A27] shrink-0">
                  <Eye className="w-3 h-3" />
                  <span>View Only</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold text-[#5C4B3A]">
                <span>Co-Farmer: {showcase.farmerName}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <WeatherIcon weather={visitedState.weather} className="w-3.5 h-3.5" />
                  {showcase.dayLabel}
                </span>
                <span>·</span>
                <span>Lv.{showcase.level}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[#B45309]">
                  <Trophy className="w-3 h-3" />
                  {showcase.score.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switch between Host Fields and Host Animals */}
            <div className="inline-flex rounded-xl border border-[#D5C6AA] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('fields')}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'fields'
                    ? 'bg-[#2D5A27] text-white'
                    : 'text-[#5C4B3A] hover:bg-[#F4ECDC]'
                }`}
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>Fields ({plantedCount}/{visitedState.plots.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('animals')}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'animals'
                    ? 'bg-[#2D5A27] text-white'
                    : 'text-[#5C4B3A] hover:bg-[#F4ECDC]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Animals ({showcase.animalsOwned})</span>
              </button>
            </div>

            {canLeaveGift && onLeaveGiftBox && (
              <button
                type="button"
                disabled={giftedToday}
                onClick={() => {
                  farmAudio.playSfx('click');
                  setGiftFeedback(null);
                  setShowGiftPicker(true);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors ${
                  giftedToday
                    ? 'bg-[#E6EFE4] border border-[#BFD6BA] text-[#2D5A27] cursor-default'
                    : 'bg-[#BE185D] hover:bg-[#9D174D] text-white cursor-pointer'
                }`}
              >
                {giftedToday ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Gift Left Today</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-3.5 h-3.5 shrink-0" />
                    <span>Leave Gift Box at Gate</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenTrade(showcase.farmKey)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Trade</span>
            </button>
          </div>
        </div>
      </header>

      {/* Subtle Read-Only Notice Strip */}
      <div className="shrink-0 bg-[#EFE6D4] border-b border-[#DFD2B8] px-4 py-1.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#574938]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#2D5A27]" />
            <span>
              You are visiting {showcase.farmerName}&apos;s farm in look-only mode — stroll around, admire their crops and animals, or leave one free daily gift box at their gate!
            </span>
          </span>
          {unlockedMachines.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[#4A3D2C]">
              <Wrench className="w-3 h-3 text-[#8C6E52]" />
              <span>{unlockedMachines.map((m) => m.shortName).join(' · ')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Confirmation Banner right after leaving a Gift Box */}
      {giftFeedback && (
        <div
          className={`shrink-0 px-4 py-2 border-b text-xs font-bold ${
            giftFeedback.ok
              ? 'bg-[#ECF8E9] border-[#BBD9B4] text-[#1E4E24]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <span>{giftFeedback.message}</span>
            <button
              type="button"
              onClick={() => setGiftFeedback(null)}
              className="text-xs underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Live Read-Only Canvas */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll bg-[#7BB369]/20">
        <FarmCanvas
          state={visitedState}
          viewMode={viewMode}
          effectsQueue={[]}
          onConsumeEffects={NOOP}
          onPlotClick={NOOP}
          readOnly
        />

        {/* Read-only Farm Highlights Footer inside scroll area */}
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="rounded-2xl border border-[#DFD2B8] bg-[#FAF5EA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div className="font-bold text-[#263A1F] mb-1.5">Barnyard Roll Call</div>
              {ownedAnimalsSummary.length === 0 ? (
                <p className="text-[#6B5B4A]">No barnyard animals unlocked yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {ownedAnimalsSummary.map((item) => (
                    <span
                      key={item.type}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#E5D9C3] font-semibold text-[#4A3D2C]"
                    >
                      {item.name}: {item.count}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="font-bold text-[#263A1F] mb-1.5">Farm Machinery</div>
              {unlockedMachines.length === 0 ? (
                <p className="text-[#6B5B4A]">Hand-tended farm — no machinery unlocked yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {unlockedMachines.map((m) => (
                    <span
                      key={m.id}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#E5D9C3] font-semibold text-[#2D5A27]"
                    >
                      {m.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Free Daily Gift Box Picker Overlay */}
      {showGiftPicker && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-[#2B241A]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Leave a Free Gift Box for ${showcase.farmerName}`}
          onClick={() => !giftBusy && setShowGiftPicker(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] p-4 sm:p-5 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#BE185D] text-white flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F] leading-tight">
                    Leave a Gift Box at {showcase.farmerName}&apos;s Gate
                  </h3>
                  <p className="text-xs text-[#5C4B3A]">
                    1 free daily gift box! It will wait on their porch with your name tag.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={giftBusy}
                onClick={() => setShowGiftPicker(false)}
                aria-label="Close Gift Box Picker"
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {GIFT_TYPE_ORDER.map((giftType) => {
                const meta = CO_FARMER_GIFT_META[giftType];
                return (
                  <button
                    key={giftType}
                    type="button"
                    disabled={giftBusy}
                    onClick={() => void handleSendGift(giftType)}
                    className="w-full min-h-[68px] rounded-xl border-2 border-[#DFD2B8] bg-white hover:border-[#BE185D] hover:bg-[#FDF2F8] px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-3xl leading-none shrink-0" role="img" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#263A1F]">{meta.name}</div>
                      <div className="text-xs text-[#574938] leading-snug">{meta.description}</div>
                      <div className="text-[11px] font-bold text-[#BE185D] mt-0.5">
                        Free Gift · {meta.rewardSummary}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
