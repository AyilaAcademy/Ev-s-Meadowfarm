import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Heart,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Utensils,
  Volume2,
} from 'lucide-react';
import { farmAudio, FarmSfxType } from '../game/audio';
import { ANIMAL_ORDER, ANIMAL_SPECS, CROPS } from '../game/data';
import {
  CareHutTreatment,
  getAllIllAnimals,
  getAnimalDisplayName,
  getAnimalHealths,
  getFarmAverageAnimalHealth,
  getFarmWorkerProfile,
  getIllIndices,
  getWorkerStaffingOverview,
  hasHiredWorker,
  HEALTH_RECOVER_THRESHOLD,
} from '../game/engine';
import { AnimalType, FarmState } from '../game/types';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { AnimalIcon, FarmhouseIcon } from './FarmIcons';

interface AnimalCareHutScreenProps {
  state: FarmState;
  onTreatAnimal: (
    animalType: AnimalType,
    animalIndex: number,
    treatment: CareHutTreatment
  ) => void;
  onVisitHabitat: (animalType: AnimalType, animalIndex?: number) => void;
  onRunFarmVet?: () => void;
  onOpenCrew?: () => void;
  onGoToFields?: () => void;
  onClose: () => void;
}

const SOUND_BY_SPECIES: Record<AnimalType, FarmSfxType> = {
  chickens: 'chicken',
  ducks: 'duck',
  cows: 'cow',
  goats: 'goat',
  sheep: 'sheep',
  horses: 'horse',
  bulls: 'bull',
  pigs: 'pig',
  sheepdog: 'dog',
  owls: 'owl',
};

function getHealthBand(hp: number, isIll: boolean) {
  if (isIll || hp <= 40) {
    return {
      label: 'Resting in Care Hut',
      barClass: 'bg-[#DC2626]',
      textClass: 'text-[#B91C1C]',
      borderClass: 'border-[#FCA5A5]',
    };
  }
  if (hp < 75) {
    return {
      label: 'Needs Food & Water',
      barClass: 'bg-[#D97706]',
      textClass: 'text-[#B45309]',
      borderClass: 'border-[#FCD34D]',
    };
  }
  return {
    label: 'Healthy & Strong',
    barClass: 'bg-[#16A34A]',
    textClass: 'text-[#15803D]',
    borderClass: 'border-[#BBF7D0]',
  };
}

export const AnimalCareHutScreen: React.FC<AnimalCareHutScreenProps> = ({
  state,
  onTreatAnimal,
  onVisitHabitat,
  onRunFarmVet,
  onOpenCrew,
  onGoToFields,
  onClose,
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);

  const illAnimals = useMemo(() => getAllIllAnimals(state), [state]);
  const avgHealth = useMemo(() => getFarmAverageAnimalHealth(state), [state]);
  const hasFarmVet = hasHiredWorker(state, 'farm_vet');

  const rosterBySpecies = useMemo(() => {
    return ANIMAL_ORDER.map((type) => {
      const pen = state.animals[type];
      if (!pen.unlocked || pen.count <= 0) return null;
      const healths = getAnimalHealths(pen);
      const illSet = new Set(getIllIndices(pen));
      const animals = Array.from({ length: pen.count }, (_, idx) => ({
        index: idx,
        name: getAnimalDisplayName(type, idx),
        health: healths[idx] ?? 90,
        isIll: illSet.has(idx),
      }));
      return {
        type,
        spec: ANIMAL_SPECS[type],
        animals,
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [state.animals]);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#2D1E13] text-[#2B241A] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Cozy Animal Care Hut"
    >
      {/* Sunlit Wooden Animal Care Hut Backdrop */}
      {!backdropFailed && (
        <img
          src="/src/assets/images/animal_vet_care_hut_1795570591529.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(36, 23, 13, 0.45) 0%, rgba(36, 23, 13, 0.56) 55%, rgba(28, 17, 9, 0.72) 100%)',
        }}
      />

      {/* Care Hut Top Header Bar */}
      <header className="relative z-10 shrink-0 border-b border-[#C8AE82]/90 bg-[#FBF7EE]/96 backdrop-blur-xs px-3 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {onGoToFields && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onGoToFields();
                }}
                title="Back to Fields & Farmhouse"
                aria-label="Back to Fields"
                className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl border-2 border-[#2D5A27]/45 bg-[#ECF8E9] text-xs sm:text-sm font-bold text-[#1E4E24] hover:bg-[#DFF1DA] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
              >
                <FarmhouseIcon className="w-6 h-6 shrink-0" />
                <span>Fields</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                onClose();
              }}
              className="min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl border border-[#D5C6AA] bg-white text-xs sm:text-sm font-bold text-[#2B241A] hover:bg-[#EFE6D4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#2D5A27]" />
              <span>Back to Farm</span>
            </button>

            <div className="min-w-0">
              <h1 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight truncate">
                Cozy Animal Care Hut
              </h1>
              <div className="text-xs font-semibold text-[#6B5B4A] truncate font-[var(--font-mono)] tabular-nums">
                Farm Avg Health: {avgHealth}% · {illAnimals.length === 0 ? 'All Animals Healthy!' : `${illAnimals.length} Resting Inside`} · Healed: {state.stats.animalsHealed ?? 0}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            {(() => {
              const vetProfile = getFarmWorkerProfile(state, 'farm_vet');
              const vetStaff = getWorkerStaffingOverview(state).roles.farm_vet;
              return hasFarmVet && onRunFarmVet ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onRunFarmVet();
                    }}
                    title={`${vetProfile.name}: Give resting animals +32% HP and wellness checkups (${vetStaff.hired}/${vetStaff.needed} Vets staffed)`}
                    className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <div className="w-6 h-7 rounded-md bg-[#F4ECDC] overflow-hidden shrink-0">
                      <CustomFarmerPortrait farmer={vetProfile.avatar} className="w-6 h-7" showBackdrop={false} />
                    </div>
                    <span>
                      {illAnimals.length > 0
                        ? `${vetProfile.name}: Checkup (${illAnimals.length})`
                        : `${vetProfile.name}: Wellness Check`}
                      {vetStaff.needed > 1 ? ` · ${vetStaff.hired}/${vetStaff.needed}` : ''}
                    </span>
                  </button>
                  {vetStaff.missing > 0 && onOpenCrew && (
                    <button
                      type="button"
                      onClick={() => {
                        farmAudio.playSfx('click');
                        onOpenCrew();
                      }}
                      title="Your herd grew! Hire another Farm Vet in Farm Crew"
                      className="min-h-[40px] px-2.5 py-1 rounded-xl border border-[#D97706]/60 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs font-bold text-[#92400E] cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      +1 Vet Needed
                    </button>
                  )}
                </div>
              ) : (
                onOpenCrew && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onOpenCrew();
                    }}
                    title="Hire a Farm Veterinarian in Farm Crew for 1-tap animal checkups"
                    className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl border border-[#D97706]/60 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs sm:text-sm font-bold text-[#92400E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <div className="w-6 h-7 rounded-md bg-[#F4ECDC] overflow-hidden shrink-0">
                      <CustomFarmerPortrait farmer={vetProfile.avatar} className="w-6 h-7" showBackdrop={false} />
                    </div>
                    <span>Hire Farm Vet ({vetStaff.needed} needed)</span>
                  </button>
                )
              );
            })()}
            <div className="flex items-center gap-3 text-xs font-bold text-[#4A3D2C] font-[var(--font-mono)] tabular-nums">
              <span>Coins: ${state.coins}</span>
              <span aria-hidden="true">·</span>
              <span>Wheat: {state.barn.wheat}</span>
              <span aria-hidden="true">·</span>
              <span>Hay: {state.barn.hay}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Scrollable Care Hut Area */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll">
        <div className="max-w-6xl mx-auto p-3.5 sm:p-5 space-y-5">
          {/* Section 1: Cozy Straw Recovery Beds for Ill Animals */}
          <section aria-label="Animals Resting in the Care Hut">
            {illAnimals.length > 0 ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[#F59E0B]/60 bg-[#FFFBEB]/96 p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                      <HeartPulse className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#78350F]">
                        {illAnimals.length} {illAnimals.length === 1 ? 'Animal Needs' : 'Animals Need'} Your Gentle Care
                      </h2>
                      <p className="text-xs sm:text-sm text-[#574938] leading-relaxed">
                        When animals miss food, water, or care, their health drops and they come to this cozy Care Hut to rest. Nurse each friend up to <strong>{HEALTH_RECOVER_THRESHOLD}% HP</strong> so they can hop happily back to their pasture!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {illAnimals.map((entry) => {
                    const spec = ANIMAL_SPECS[entry.animalType];
                    const hasHomegrown = (state.barn[spec.feedCrop] || 0) >= 1;
                    const hpLeft = Math.max(0, HEALTH_RECOVER_THRESHOLD - entry.health);

                    return (
                      <article
                        key={`${entry.animalType}-${entry.animalIndex}`}
                        className="rounded-2xl border-2 border-[#C89B63] bg-[#FBF7EE]/96 p-4 shadow-lg space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-14 rounded-2xl border border-[#DFD2B8] bg-[#FFF4E0] flex items-center justify-center shrink-0">
                              <AnimalIcon type={entry.animalType} className="w-10 h-10" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#263A1F] truncate">
                                {entry.name}
                              </h3>
                              <p className="text-xs font-semibold text-[#8C5A2B]">
                                {entry.speciesSingular} · Resting under a warm quilt
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              farmAudio.playSfx(
                                SOUND_BY_SPECIES[entry.animalType],
                                0.92 + (entry.animalIndex % 4) * 0.05
                              )
                            }
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#D97706]/45 text-xs font-bold text-[#78350F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Volume2 className="w-4 h-4 text-[#B45309]" />
                            <span>Hear</span>
                          </button>
                        </div>

                        {/* Individual Health Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-bold font-[var(--font-mono)] tabular-nums">
                            <span className="text-[#B91C1C]">
                              Health: {entry.health}/100 HP · Needs +{hpLeft}% to recover
                            </span>
                            <span className="text-[#6B5B4A]">Goal: {HEALTH_RECOVER_THRESHOLD}%</span>
                          </div>
                          <div className="relative h-3.5 w-full rounded-full bg-[#E7DEC9] overflow-hidden border border-[#D3C4A8]">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${
                                entry.health >= 60 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
                              }`}
                              style={{ width: `${Math.max(6, entry.health)}%` }}
                            />
                            {/* Recovery target marker line at 75% */}
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-[#15803D]"
                              style={{ left: `${HEALTH_RECOVER_THRESHOLD}%` }}
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        {/* 4 Gentle Nursing Actions */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => onTreatAnimal(entry.animalType, entry.animalIndex, 'broth')}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Utensils className="w-4 h-4 shrink-0" />
                            <span>
                              Warm Broth +22 HP ({hasHomegrown ? `1 ${CROPS[spec.feedCrop].name}` : '$4'})
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onTreatAnimal(entry.animalType, entry.animalIndex, 'water')}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Droplets className="w-4 h-4 shrink-0" />
                            <span>Herbal Water +18 HP (Free)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onTreatAnimal(entry.animalType, entry.animalIndex, 'medicine')}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Sparkles className="w-4 h-4 shrink-0" />
                            <span>Quilt &amp; Tonic +32 HP ($6)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onTreatAnimal(entry.animalType, entry.animalIndex, 'hug')}
                            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#C9B798] bg-white hover:bg-[#F5ECD9] text-[#2B241A] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Heart className="w-4 h-4 text-[#DC2626] shrink-0" />
                            <span>Gentle Hug +14 HP (Free)</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-[#86EFAC] bg-[#F2FBF0]/96 p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#14532D]">
                      Every Animal on Your Farm is Healthy &amp; Strong!
                    </h2>
                    <p className="text-xs sm:text-sm text-[#2F4F32] mt-1 leading-relaxed">
                      Zero animals need the Care Hut right now! Keep feeding, watering, and caring for your barnyard friends every day so their health stays green — healthy farms win <strong>1st Prize Blue Ribbons</strong> at the County Fair!
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-bold font-[var(--font-mono)] text-[#15803D] tabular-nums">
                    {avgHealth}% HP
                  </div>
                  <div className="text-xs font-semibold text-[#3F6212]">Farm Health Average</div>
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Full Barnyard Health Checkup Roster */}
          <section
            aria-label="Barnyard Health Checkup"
            className="rounded-2xl border border-[#C9B38A] bg-[#FBF7EE]/95 p-4 sm:p-5 shadow-lg space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                  Barnyard Health Checkup Board
                </h2>
                <p className="text-xs text-[#574938]">
                  Check every animal&apos;s individual health bar. If anyone dips below 75%, visit their barn to feed and water them before they become ill!
                </p>
              </div>
              <div className="text-xs font-semibold text-[#574938] flex items-center gap-3">
                <span className="text-[#15803D] font-bold">75–100% Healthy</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#B45309] font-bold">41–74% Low</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#B91C1C] font-bold">≤40% Care Hut</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {rosterBySpecies.map(({ type, spec, animals }) => (
                <div
                  key={type}
                  className="rounded-xl border border-[#DFD2B8] bg-white p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <AnimalIcon type={type} className="w-7 h-7 shrink-0" />
                      <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] truncate">
                        {spec.name} ({animals.length})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        farmAudio.playSfx('click');
                        onClose();
                        onVisitHabitat(type);
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#C9B798] bg-[#FBF7EE] hover:bg-[#EFE6D4] text-[11px] font-bold text-[#263A1F] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Visit Barn</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {animals.map((a) => {
                      const band = getHealthBand(a.health, a.isIll);
                      return (
                        <div key={a.index} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#2B241A] truncate">{a.name}</span>
                            <span
                              className={`font-[var(--font-mono)] font-bold tabular-nums text-[11px] inline-flex items-center gap-1 shrink-0 ${band.textClass}`}
                            >
                              {!a.isIll && a.health >= 75 && <CheckCircle2 className="w-3 h-3" />}
                              <span>
                                {a.health}% · {band.label}
                              </span>
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#EFE7D6] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${band.barClass}`}
                              style={{ width: `${Math.max(5, a.health)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
