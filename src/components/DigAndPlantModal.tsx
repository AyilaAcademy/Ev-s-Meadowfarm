import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Hand, Shovel, Sparkles, Sprout, X } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { CropSpec } from '../game/types';
import { ProductIcon } from './FarmIcons';

interface DigAndPlantModalProps {
  crop: CropSpec;
  plotNumber: number;
  onComplete: () => void;
  onCancel: () => void;
}

type HoleStage = 'untouched' | 'dug' | 'seeded' | 'covered';

interface DirtBurst {
  id: number;
  holeIdx: number;
}

const HOLE_LABELS = ['Left Spot', 'Middle Spot', 'Right Spot'];

export const DigAndPlantModal: React.FC<DigAndPlantModalProps> = ({
  crop,
  plotNumber,
  onComplete,
  onCancel,
}) => {
  const [holes, setHoles] = useState<HoleStage[]>(['untouched', 'untouched', 'untouched']);
  const [bursts, setBursts] = useState<DirtBurst[]>([]);
  const [completed, setCompleted] = useState(false);
  const pointerDownRef = useRef(false);
  const burstSeqRef = useRef(1);
  const completeTimerRef = useRef<number | null>(null);

  const dugCount = holes.filter((h) => h !== 'untouched').length;
  const seededCount = holes.filter((h) => h === 'seeded' || h === 'covered').length;
  const coveredCount = holes.filter((h) => h === 'covered').length;

  const currentPhase: 1 | 2 | 3 | 4 =
    dugCount < 3 ? 1 : seededCount < 3 ? 2 : coveredCount < 3 ? 3 : 4;

  useEffect(() => {
    const onPointerUp = () => {
      pointerDownRef.current = false;
    };
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      if (completeTimerRef.current) {
        window.clearTimeout(completeTimerRef.current);
      }
    };
  }, []);

  const triggerBurst = useCallback((holeIdx: number) => {
    const id = burstSeqRef.current++;
    setBursts((prev) => [...prev, { id, holeIdx }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 520);
  }, []);

  const interactHole = useCallback(
    (index: number) => {
      if (completed) return;
      setHoles((prev) => {
        const next = [...prev];
        const stage = next[index];

        // Phase 1: Dig all 3 holes first
        const allDug = prev.every((h) => h !== 'untouched');
        const allSeeded = prev.every((h) => h === 'seeded' || h === 'covered');

        if (!allDug) {
          if (stage !== 'untouched') return prev;
          next[index] = 'dug';
          farmAudio.playSfx('till');
          triggerBurst(index);
          return next;
        }

        // Phase 2: Drop seeds into each dug hole
        if (!allSeeded) {
          if (stage !== 'dug') return prev;
          next[index] = 'seeded';
          farmAudio.playSfx('plant');
          triggerBurst(index);
          return next;
        }

        // Phase 3: Pat soft soil blanket back over each seed
        if (stage !== 'seeded') return prev;
        next[index] = 'covered';
        farmAudio.playSfx('till');
        triggerBurst(index);

        if (next.every((h) => h === 'covered')) {
          setCompleted(true);
          farmAudio.playSfx('harvest');
          completeTimerRef.current = window.setTimeout(() => {
            onComplete();
          }, 620);
        }
        return next;
      });
    },
    [completed, onComplete, triggerBurst]
  );

  // Allow touch or mouse dragging directly across the soil bed to dig, drop seeds, or cover!
  const hitTestHoleAt = useCallback(
    (clientX: number, clientY: number) => {
      const el = document.elementFromPoint(clientX, clientY);
      const spotEl = el?.closest('[data-hole-index]') as HTMLElement | null;
      if (spotEl) {
        const idx = Number(spotEl.dataset.holeIndex);
        if (Number.isInteger(idx)) {
          interactHole(idx);
        }
      }
    },
    [interactHole]
  );

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    hitTestHoleAt(touch.clientX, touch.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    hitTestHoleAt(e.clientX, e.clientY);
  };

  const phaseMeta = {
    1: {
      badge: 'Step 1 of 3 · Dig the Soil',
      title: 'Dig 3 Cozy Holes in the Soft Soil!',
      instruction: 'Tap or swipe across each dashed circle to scoop out a planting hole.',
      why: 'Digging a hole at the right depth keeps baby seeds snug, moist, and hidden from hungry birds.',
      icon: Shovel,
    },
    2: {
      badge: 'Step 2 of 3 · Drop the Seeds',
      title: `Drop Your ${crop.name} Seeds In!`,
      instruction: `Tap or swipe each dug hole to tuck a ${crop.name.toLowerCase()} seed inside.`,
      why: 'Spacing seeds apart gives every plant its own room for roots and sunlight so they grow big and strong.',
      icon: Sprout,
    },
    3: {
      badge: 'Step 3 of 3 · Cover & Pat Gently',
      title: 'Tuck the Soil Blanket Back Over!',
      instruction: 'Tap or swipe each seeded hole to gently cover the seeds with warm soil.',
      why: 'A soft blanket of soil keeps seeds warm and damp so they can wake up and sprout once you water them!',
      icon: Hand,
    },
    4: {
      badge: 'All Planted!',
      title: `${crop.name} Are Safely Tucked In!`,
      instruction: 'Great digging! Next, grab your Watering Can to give your seeds a drink.',
      why: crop.farmFact,
      icon: Sparkles,
    },
  }[currentPhase];

  const PhaseIcon = phaseMeta.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5">
      <div className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#DFD2B8] flex items-center justify-center shrink-0">
              <ProductIcon id={crop.id} className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#8C5A2B]">
                Plot #{plotNumber + 1} · {phaseMeta.badge}
              </div>
              <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] truncate">
                Plant {crop.name} (${crop.seedCost})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel planting"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-4">
          {/* 3-Step Visual Progress Track */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
            {[
              { step: 1, label: '1. Dig Holes', done: dugCount === 3 },
              { step: 2, label: '2. Drop Seeds', done: seededCount === 3 },
              { step: 3, label: '3. Cover Soil', done: coveredCount === 3 },
            ].map((s) => {
              const active = currentPhase === s.step;
              return (
                <div
                  key={s.step}
                  className={`rounded-xl px-2 py-1.5 border flex items-center justify-center gap-1 transition-colors ${
                    s.done
                      ? 'border-[#2D5A27] bg-[#E7F3E4] text-[#263A1F]'
                      : active
                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                      : 'border-[#E5D9C3] bg-white text-[#8C7B68]'
                  }`}
                >
                  {s.done && <Check className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />}
                  <span className="truncate">{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* Instruction Banner */}
          <div className="rounded-xl border border-[#E2D6BE] bg-white px-4 py-3 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EEF6EC] text-[#2D5A27] flex items-center justify-center shrink-0 mt-0.5">
              <PhaseIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                {phaseMeta.title}
              </div>
              <p className="text-xs sm:text-sm text-[#4A3D2C] mt-0.5 leading-snug">
                {phaseMeta.instruction}
              </p>
            </div>
          </div>

          {/* Interactive Wooden-Framed Soil Bed */}
          <div
            onPointerDown={() => {
              pointerDownRef.current = true;
            }}
            onPointerMove={handlePointerMove}
            onTouchMove={handleTouchMove}
            className="relative rounded-2xl border-4 border-[#9C7346] bg-gradient-to-b from-[#8A5F36] via-[#7A512B] to-[#6B4423] p-4 sm:p-5 shadow-inner select-none touch-none"
          >
            {/* Subtle horizontal tilled furrow lines */}
            <div
              className="pointer-events-none absolute inset-3 rounded-xl opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(180deg, rgba(45, 25, 10, 0.45) 0px, rgba(45, 25, 10, 0.45) 4px, transparent 4px, transparent 20px)',
              }}
            />

            <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-5 py-3">
              {holes.map((stage, idx) => {
                const isNextAction =
                  (currentPhase === 1 && stage === 'untouched') ||
                  (currentPhase === 2 && stage === 'dug') ||
                  (currentPhase === 3 && stage === 'seeded');
                const hasBurst = bursts.some((b) => b.holeIdx === idx);

                return (
                  <button
                    key={idx}
                    type="button"
                    data-hole-index={idx}
                    onPointerDown={() => {
                      pointerDownRef.current = true;
                      interactHole(idx);
                    }}
                    onPointerEnter={() => {
                      if (pointerDownRef.current) {
                        interactHole(idx);
                      }
                    }}
                    aria-label={`${HOLE_LABELS[idx]}: ${stage}`}
                    className={`relative flex flex-col items-center justify-center rounded-2xl p-2 sm:p-3 min-h-[126px] sm:min-h-[144px] transition-transform active:scale-95 cursor-pointer ${
                      isNextAction
                        ? 'ring-2 ring-[#FDE047] bg-[#5C3A1E]/35 hover:bg-[#5C3A1E]/50'
                        : 'bg-transparent'
                    }`}
                  >
                    {/* Visual Soil Spot State */}
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                      {stage === 'untouched' && (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-[#FDE047] bg-[#8E6238]/80 flex flex-col items-center justify-center text-[#FEF3C7] shadow-sm">
                          <Shovel className="w-6 h-6 animate-bounce" />
                          <span className="text-[10px] font-bold mt-0.5">Dig!</span>
                        </div>
                      )}

                      {stage === 'dug' && (
                        <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#3E2411] border-4 border-[#9C7044] shadow-inner flex flex-col items-center justify-center">
                          {/* Loose dirt rim pebbles */}
                          <span className="absolute -top-2 left-3 w-2.5 h-2 rounded-full bg-[#A87A4C]" />
                          <span className="absolute -bottom-1.5 right-3 w-3 h-2 rounded-full bg-[#A87A4C]" />
                          <span className="absolute top-3 -right-2 w-2 h-2 rounded-full bg-[#8D6035]" />
                          {currentPhase === 2 ? (
                            <span className="text-[11px] font-bold text-[#FDE047]">Drop Seed</span>
                          ) : (
                            <span className="text-[10px] font-semibold text-[#D6B892]">Hole Ready</span>
                          )}
                        </div>
                      )}

                      {stage === 'seeded' && (
                        <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#3E2411] border-4 border-[#9C7044] shadow-inner flex flex-col items-center justify-center">
                          {/* Cute tucked-in seeds */}
                          <div className="flex items-center gap-1">
                            <span
                              className="w-3.5 h-4 rounded-full border border-[#FFF8E7]/70 shadow-sm"
                              style={{ backgroundColor: crop.accentColor }}
                            />
                            <span
                              className="w-3.5 h-4 rounded-full border border-[#FFF8E7]/70 shadow-sm translate-y-1"
                              style={{ backgroundColor: crop.color }}
                            />
                          </div>
                          {currentPhase === 3 && (
                            <span className="text-[10px] font-bold text-[#FDE047] mt-1">Cover!</span>
                          )}
                        </div>
                      )}

                      {stage === 'covered' && (
                        <div className="relative w-20 h-16 sm:w-22 sm:h-18 rounded-full bg-gradient-to-b from-[#7E542E] to-[#57361A] border-2 border-[#A67C52] shadow-md flex flex-col items-center justify-center">
                          <Sprout className="w-6 h-6 text-[#A3E635]" />
                          <span className="text-[10px] font-bold text-[#ECFCCB]">Tucked In!</span>
                        </div>
                      )}

                      {/* Dirt Crumb Splash Feedback */}
                      {hasBurst && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <span className="w-3 h-3 rounded-full bg-[#C69764] -translate-x-7 -translate-y-6 animate-ping" />
                          <span className="w-2.5 h-2.5 rounded-full bg-[#A87846] translate-x-7 -translate-y-5 animate-ping" />
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E3C193] translate-y-7 animate-ping" />
                        </div>
                      )}
                    </div>

                    <span className="mt-1.5 text-[11px] font-bold text-[#FBF7EE] drop-shadow-xs">
                      {stage === 'untouched'
                        ? 'Tap to Dig'
                        : stage === 'dug'
                        ? currentPhase === 2
                          ? 'Tap to Drop Seed'
                          : 'Dug!'
                        : stage === 'seeded'
                        ? currentPhase === 3
                          ? 'Tap to Cover'
                          : 'Seeded!'
                        : 'Planted!'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kid-friendly Why It Matters box */}
          <div className="rounded-xl border border-[#BBD9B4] bg-[#F1F8EF] px-4 py-3 text-xs sm:text-sm text-[#2E462A] leading-relaxed">
            <span className="font-bold text-[#263A1F]">Why Farmers Do This: </span>
            {phaseMeta.why}
          </div>
        </div>
      </div>
    </div>
  );
};
