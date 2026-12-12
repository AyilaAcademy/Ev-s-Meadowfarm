import React, { useState } from 'react';
import { HeartPulse, Lock, Pencil, Plus, Store, X } from 'lucide-react';
import { ANIMAL_SPECS } from '../game/data';
import {
  getAllIllAnimals,
  getBarnyardAutoCareNeeds,
  getFarmAssistant,
  getHiredWorkerCount,
  getWorkerStaffingOverview,
} from '../game/engine';
import { AnimalProductId, AnimalType, CanvasEffectEvent, FarmDayPhase, FarmState } from '../game/types';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { FarmCanvas } from './FarmCanvas';
import { FarmGateQuickStrip } from './FarmGateQuickStrip';
import { AnimalIcon, FarmhandIcon, ProductIcon } from './FarmIcons';
import { BarnWallRibbonRack } from './SeasonalCountyFairSection';
import animalPondDucksImg from '../assets/images/animal_pond_ducks_1796076268401.jpg';
import animalBarnOwlsImg from '../assets/images/animal_barn_owls_1796076269618.jpg';
import animalRodeoBullsImg from '../assets/images/animal_rodeo_bulls_1796201025845.jpg';

const ANIMAL_ARTWORK: Record<AnimalType, { src: string; alt: string }> = {
  chickens: {
    src: '/src/assets/images/animal_laying_hens_1795220287837.jpg',
    alt: 'Laying hens pecking grain outside a wooden coop',
  },
  cows: {
    src: '/src/assets/images/animal_dairy_cows_1795220287873.jpg',
    alt: 'Holstein and Jersey dairy cows grazing peacefully in a sunlit pasture',
  },
  goats: {
    src: '/src/assets/images/animal_dairy_goats_1795401460093.jpg',
    alt: 'Friendly white and tan dairy goats grazing near a rustic wooden pasture fence',
  },
  sheep: {
    src: '/src/assets/images/animal_pasture_sheep_1795220289714.jpg',
    alt: 'Woolly Merino sheep grazing across a green meadow',
  },
  horses: {
    src: '/src/assets/images/animal_meadow_horses_1795401459019.jpg',
    alt: 'Gentle chestnut and dappled farm horses standing beside a rustic wooden fence in a sunlit pasture',
  },
  pigs: {
    src: '/src/assets/images/animal_barn_pigs_1795568451432.jpg',
    alt: 'Friendly pink heritage barn pigs resting happily in golden straw inside a sunlit wooden pen',
  },
  sheepdog: {
    src: '/assets/aistudio/sheepdog_03aa0f33.jpg',
    alt: 'Friendly black-and-white Border Collie sheepdog watching over the farm',
  },
  ducks: {
    src: animalPondDucksImg,
    alt: 'Friendly white Pekin and Mallard farm ducks swimming in a wooden-fenced meadow pond',
  },
  owls: {
    src: animalBarnOwlsImg,
    alt: 'Gentle heart-faced Barn Owl perched calmly on a sunlit wooden barn rafter beam',
  },
  bulls: {
    src: animalRodeoBullsImg,
    alt: 'Strong friendly brown and black rodeo bulls standing in a sunlit timber and steel corral with hay bales',
  },
};

const ANIMAL_PRODUCT_IDS: AnimalProductId[] = ['eggs', 'duckEggs', 'milk', 'goatMilk', 'wool', 'horseRides'];

interface AnimalsModalProps {
  state: FarmState;
  focusedAnimal: AnimalType | null;
  effectsQueue?: CanvasEffectEvent[];
  onConsumeEffects?: () => void;
  onSelectAnimal?: (animal: AnimalType) => void;
  onAction: (
    animalType: AnimalType,
    action: 'feed' | 'water' | 'brush' | 'collect' | 'buy' | 'sell'
  ) => void;
  onOpenHabitat?: (animal: AnimalType, initialIndex?: number) => void;
  onOpenCareHut?: () => void;
  onOpenMarket?: () => void;
  nowMs?: number;
  onAutoCareAllBarnyard?: () => void;
  onOpenAssistant?: () => void;
  shiftPhase?: FarmDayPhase;
  onOpenFarmBasket?: () => void;
  onOpenFair?: () => void;
  onClose?: () => void;
  asScreen?: boolean;
  bottomBanner?: React.ReactNode;
}

export const AnimalsModal: React.FC<AnimalsModalProps> = ({
  state,
  effectsQueue = [],
  onConsumeEffects = () => {},
  onSelectAnimal,
  onAction,
  onOpenHabitat,
  onOpenCareHut,
  onOpenMarket,
  nowMs = Date.now(),
  onAutoCareAllBarnyard,
  onOpenAssistant,
  shiftPhase = 'morning',
  onOpenFarmBasket,
  onOpenFair,
  onClose,
  asScreen = false,
  bottomBanner,
}) => {
  const [lockedPenModal, setLockedPenModal] = useState<AnimalType | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const illCount = getAllIllAnimals(state).length;
  const totalAnimalGoods = ANIMAL_PRODUCT_IDS.reduce((sum, id) => sum + (state.barn[id] || 0), 0);
  const assistant = getFarmAssistant(state);
  const totalCrewHired = getHiredWorkerCount(state);
  const totalCrewNeeded = 1 + getWorkerStaffingOverview(state).totalNeededSpecialists;
  const barnyardNeeds =
    assistant.tier >= 2 ? getBarnyardAutoCareNeeds(state, nowMs) : null;
  const lockedSpec = lockedPenModal ? ANIMAL_SPECS[lockedPenModal] : null;
  const lockedArt = lockedPenModal ? ANIMAL_ARTWORK[lockedPenModal] : null;

  const body = (
    <div
      className={
        asScreen
          ? 'relative w-full h-full flex flex-col bg-[#72A753] text-[#2B241A] overflow-hidden'
          : 'relative w-full max-w-4xl h-[82dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#72A753] shadow-2xl text-[#2B241A] overflow-hidden'
      }
    >
      {/* Smoothly Scrollable Barnyard Screen — Farm Gate quick strip + Pastures fill the top */}
      <div className="flex-1 min-h-0 w-full overflow-y-auto overscroll-contain touch-pan-y farm-scroll flex flex-col">
        {onOpenFarmBasket && onOpenFair && (
          <FarmGateQuickStrip
            state={state}
            shiftPhase={shiftPhase}
            onOpenFarmBasket={onOpenFarmBasket}
            onOpenFair={onOpenFair}
          />
        )}

        {/* Spacious Animated Barnyard Pastures right under the quick strip — single column scrollable on phone */}
        <div className="w-full shrink-0 relative">
          <FarmCanvas
            state={state}
            viewMode="animals"
            effectsQueue={effectsQueue}
            onConsumeEffects={onConsumeEffects}
            onPlotClick={() => {}}
            onAnimalPenClick={(animal) => {
              if (state.animals[animal].unlocked && onOpenHabitat) {
                onOpenHabitat(animal);
              } else {
                onSelectAnimal?.(animal);
                setLockedPenModal(animal);
              }
            }}
          />
        </div>

        {/* Moved to Bottom: Barnyard & Animal Pastures Banner (Wheat, Hay, Care Hut, Sell Goods) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 border-t border-[#D8C5A0] bg-[#FBF7EE]">
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] leading-tight truncate">
              Barnyard &amp; Animal Pastures
            </h2>
            <p className="text-[11px] font-medium text-[#6B5B4A] truncate">
              Tap any animal pen above to feed, breed baby animals, milk, shear &amp; collect eggs!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-semibold text-[#4A3D2C] shrink-0">
            <span className="inline-flex items-center gap-1 font-[var(--font-mono)] tabular-nums">
              <ProductIcon id="wheat" className="w-4 h-4" />
              <span>{state.barn.wheat}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-[var(--font-mono)] tabular-nums">
              <ProductIcon id="hay" className="w-4 h-4" />
              <span>{state.barn.hay}</span>
            </span>

            {assistant.tier >= 2 && barnyardNeeds && onAutoCareAllBarnyard && (
              <button
                type="button"
                disabled={barnyardNeeds.totalPending === 0}
                onClick={onAutoCareAllBarnyard}
                title={`${assistant.name}: feed, water & brush all unlocked pens (milking, shearing & egg gathering stay hands-on!)`}
                className={`min-h-[36px] rounded-xl pl-1.5 pr-3 py-1 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors ${
                  barnyardNeeds.totalPending > 0
                    ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer'
                    : 'border border-[#BBD9B4] bg-[#ECF8E9] text-[#1E4E24] cursor-default'
                }`}
              >
                <div className="w-6 h-7 rounded-md bg-[#EBF6E7] border border-white/70 flex items-center justify-center shrink-0 overflow-hidden">
                  <CustomFarmerPortrait farmer={assistant.avatar} className="w-6 h-7" showBackdrop={false} />
                </div>
                <span>
                  {barnyardNeeds.totalPending > 0
                    ? `${assistant.name}: Care Barnyard (${barnyardNeeds.pensNeedingCare} ${barnyardNeeds.pensNeedingCare === 1 ? 'Pen' : 'Pens'})`
                    : `${assistant.name}: All Cared ✓`}
                </span>
              </button>
            )}

            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                title={
                  assistant.tier === 0
                    ? 'Hire a Barn Assistant & design their avatar (no machines!)'
                    : assistant.tier === 1
                    ? `Customize ${assistant.name} or upgrade to Head Farmhand`
                    : `Customize ${assistant.name}'s outfit & avatar`
                }
                className={`min-h-[36px] rounded-xl border pl-1.5 pr-2.5 py-1 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs ${
                  assistant.tier === 0
                    ? 'border-[#D97706]/60 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E]'
                    : 'border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] text-[#263A1F]'
                }`}
              >
                {assistant.tier > 0 ? (
                  <>
                    <div className="w-6 h-7 rounded-md bg-[#EBF6E7] border border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden">
                      <CustomFarmerPortrait farmer={assistant.avatar} className="w-6 h-7" showBackdrop={false} />
                    </div>
                    <span>
                      {assistant.name} · Crew ({totalCrewHired}/{totalCrewNeeded})
                    </span>
                    <Pencil className="w-3 h-3 text-[#7C5A34] shrink-0" />
                  </>
                ) : (
                  <>
                    <FarmhandIcon className="w-6 h-6 shrink-0" />
                    <span>
                      {totalCrewHired > 0
                        ? `Farm Crew (${totalCrewHired}/${totalCrewNeeded})`
                        : `Hire Crew (${totalCrewNeeded})`}
                    </span>
                  </>
                )}
              </button>
            )}

            {onOpenCareHut && (
              <button
                type="button"
                onClick={onOpenCareHut}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs ${
                  illCount > 0
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                    : 'border border-[#BBD9B4] bg-[#ECF8E9] text-[#1E4E24] hover:bg-[#DFF1DA]'
                }`}
              >
                <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                <span>{illCount > 0 ? `Care Hut (${illCount} Ill!)` : 'Care Hut'}</span>
              </button>
            )}

            {totalAnimalGoods > 0 && onOpenMarket && (
              <button
                type="button"
                onClick={onOpenMarket}
                className="min-h-[34px] rounded-xl bg-[#2D5A27] px-3 py-1 text-xs font-bold text-white hover:bg-[#23481E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Sell Goods ({totalAnimalGoods})</span>
              </button>
            )}

            {!asScreen && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Barnyard"
                className="min-h-[34px] min-w-[34px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Barn Wall Ribbon Display — proudly hangs earned County Fair ribbons on the Barn Wall */}
        {(state.seasonalFairEntries?.length ?? 0) > 0 && (
          <div className="shrink-0 bg-[#F4ECDC] border-t border-[#D8C5A0] px-3 sm:px-5 py-3">
            <div className="max-w-5xl mx-auto">
              <BarnWallRibbonRack entries={state.seasonalFairEntries ?? []} compact />
            </div>
          </div>
        )}

        {/* Moved to Bottom: Daily To-Do / Tutorial Banner */}
        {bottomBanner && <div className="shrink-0">{bottomBanner}</div>}
      </div>

      {/* Compact Unlock Popup When Clicking a Locked Pasture Pen */}
      {lockedPenModal && lockedSpec && lockedArt && !state.animals[lockedPenModal].unlocked && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#2B241A]/55 p-4"
          onClick={() => setLockedPenModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Unlock ${lockedSpec.name}`}
        >
          <div
            className="w-full max-w-md rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-14 rounded-xl overflow-hidden border border-[#DFD2B8] bg-[#F4ECDC] shrink-0 flex items-center justify-center">
                  {!failedImages[lockedPenModal] ? (
                    <img
                      src={lockedArt.src}
                      alt={lockedArt.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [lockedPenModal]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <AnimalIcon type={lockedPenModal} className="w-9 h-9" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-[#263A1F] truncate">
                    {lockedSpec.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#8C6E52]">
                    Unlocks at Farm Level {lockedSpec.unlockLevel} · ${lockedSpec.unlockCost}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLockedPenModal(null)}
                aria-label="Close"
                className="min-h-[34px] min-w-[34px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#574938]">{lockedSpec.farmFact}</p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLockedPenModal(null)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D5C6AA] bg-white text-xs font-bold text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                disabled={state.level < lockedSpec.unlockLevel || state.coins < lockedSpec.unlockCost}
                onClick={() => {
                  const target = lockedPenModal;
                  onAction(target, 'buy');
                  setLockedPenModal(null);
                  if (state.level >= lockedSpec.unlockLevel && state.coins >= lockedSpec.unlockCost) {
                    onOpenHabitat?.(target);
                  }
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {state.level < lockedSpec.unlockLevel ? (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Level {lockedSpec.unlockLevel} Required</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Build Pasture (${lockedSpec.unlockCost})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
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
