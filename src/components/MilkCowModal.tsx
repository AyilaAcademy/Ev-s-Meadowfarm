import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, CheckCircle2, Sparkles, Store, X } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { COW_NAMES } from '../game/data';
import { ProductIcon } from './FarmIcons';

interface MilkCowModalProps {
  cowIndex: number;
  totalCows: number;
  unmilkedIndices: number[];
  isRichBonus: boolean;
  onCompleteMilk: (cowIndex: number) => void;
  onSwitchCow: (nextCowIndex: number) => void;
  onGoToMarket?: () => void;
  onClose: () => void;
}

const TOTAL_PULLS = 4;

export const MilkCowModal: React.FC<MilkCowModalProps> = ({
  cowIndex,
  totalCows,
  unmilkedIndices,
  isRichBonus,
  onCompleteMilk,
  onSwitchCow,
  onGoToMarket,
  onClose,
}) => {
  const [pulls, setPulls] = useState<number>(0);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const [streaming, setStreaming] = useState<boolean>(false);
  const [completed, setCompleted] = useState<boolean>(false);

  const dragStartYRef = useRef<number | null>(null);
  const pulledThisGestureRef = useRef<boolean>(false);
  const streamTimerRef = useRef<number | null>(null);

  const cowName = COW_NAMES[cowIndex] || `Cow #${cowIndex + 1}`;
  const isJersey = cowIndex % 2 === 1;
  const fillPct = Math.min(100, Math.round((pulls / TOTAL_PULLS) * 100));

  // Reset local interactive state when switching to the next cow
  useEffect(() => {
    setPulls(0);
    setDragOffset(0);
    setStreaming(false);
    setCompleted(false);
    dragStartYRef.current = null;
    pulledThisGestureRef.current = false;
  }, [cowIndex]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) {
        window.clearTimeout(streamTimerRef.current);
      }
    };
  }, []);

  const triggerMilkPull = () => {
    if (completed) return;
    farmAudio.playSfx('milk');
    setStreaming(true);
    if (streamTimerRef.current) {
      window.clearTimeout(streamTimerRef.current);
    }
    streamTimerRef.current = window.setTimeout(() => setStreaming(false), 380);

    setPulls((prev) => {
      const next = Math.min(TOTAL_PULLS, prev + 1);
      if (next >= TOTAL_PULLS && prev < TOTAL_PULLS) {
        setCompleted(true);
        onCompleteMilk(cowIndex);
      }
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (completed) return;
    dragStartYRef.current = e.clientY;
    pulledThisGestureRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (completed || dragStartYRef.current === null || pulledThisGestureRef.current) return;
    const dy = e.clientY - dragStartYRef.current;
    if (dy > 0) {
      setDragOffset(Math.min(48, dy));
      if (dy >= 34) {
        pulledThisGestureRef.current = true;
        setDragOffset(0);
        triggerMilkPull();
      }
    }
  };

  const handlePointerUp = () => {
    dragStartYRef.current = null;
    pulledThisGestureRef.current = false;
    setDragOffset(0);
  };

  const remainingOtherCows = unmilkedIndices.filter((idx) => idx !== cowIndex);
  const nextCowIndex = remainingOtherCows.length > 0 ? remainingOtherCows[0] : null;
  const nextCowName = nextCowIndex !== null ? COW_NAMES[nextCowIndex] || `Cow #${nextCowIndex + 1}` : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Milk ${cowName}`}
    >
      <div className="w-full max-w-md max-h-[92dvh] flex flex-col rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] text-[#2B241A] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
              <ProductIcon id="milk" className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] truncate">
                Milk {cowName}
              </h2>
              <p className="text-[11px] font-semibold text-[#6B5B4A]">
                Cow #{cowIndex + 1} of {totalCows} · Daily Hand Milking
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Milking Parlor"
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 space-y-4">
          {/* Instruction banner */}
          <div className="rounded-xl border border-[#DFD2B8] bg-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#263A1F]">
              {completed
                ? `${cowName}'s milk pail is full!`
                : `Swipe down gently ${TOTAL_PULLS - pulls} more ${
                    TOTAL_PULLS - pulls === 1 ? 'time' : 'times'
                  } to fill the pail!`}
            </span>
            <span className="font-[var(--font-mono)] font-bold text-[#0284C7] tabular-nums shrink-0">
              {fillPct}%
            </span>
          </div>

          {/* Interactive Wooden Milking Parlor Stage (touch-none inside so downward swipes feel silky smooth) */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative rounded-2xl border-2 border-[#C9B38A] bg-gradient-to-b from-[#E6F3FB] via-[#F5EBD5] to-[#D9C198] p-4 select-none touch-none cursor-grab active:cursor-grabbing overflow-hidden"
          >
            {/* Friendly Illustrated Cow + Milking Station SVG */}
            <svg
              viewBox="0 0 300 230"
              className="w-full max-w-[290px] mx-auto block"
              aria-hidden="true"
            >
              {/* Wooden barn wall planks */}
              <rect x="8" y="8" width="284" height="128" rx="12" fill="#EFE3CC" stroke="#C8B28D" strokeWidth="2" />
              <line x1="8" y1="44" x2="292" y2="44" stroke="#DECBA9" strokeWidth="1.5" />
              <line x1="8" y1="84" x2="292" y2="84" stroke="#DECBA9" strokeWidth="1.5" />

              {/* Cow legs */}
              <rect x="74" y="106" width="14" height="58" rx="6" fill={isJersey ? '#B57B3E' : '#EAE6DD'} stroke="#475569" strokeWidth="2" />
              <rect x="208" y="106" width="14" height="58" rx="6" fill={isJersey ? '#B57B3E' : '#EAE6DD'} stroke="#475569" strokeWidth="2" />
              <rect x="72" y="158" width="18" height="8" rx="3" fill="#292524" />
              <rect x="206" y="158" width="18" height="8" rx="3" fill="#292524" />

              {/* Cow body */}
              <ellipse
                cx="150"
                cy="78"
                rx="84"
                ry="44"
                fill={isJersey ? '#C88E4F' : '#FAF8F3'}
                stroke={isJersey ? '#6B421C' : '#334155'}
                strokeWidth="2.5"
              />
              {/* Holstein spots */}
              {!isJersey && (
                <g fill="#1E293B">
                  <ellipse cx="115" cy="68" rx="22" ry="15" transform="rotate(-12 115 68)" />
                  <ellipse cx="182" cy="76" rx="18" ry="13" transform="rotate(14 182 76)" />
                </g>
              )}

              {/* Cute cow head peeking happily on left */}
              <g transform="translate(46, 52)">
                <ellipse cx="0" cy="0" rx="26" ry="20" fill={isJersey ? '#C88E4F' : '#FAF8F3'} stroke={isJersey ? '#6B421C' : '#334155'} strokeWidth="2.2" />
                <ellipse cx="-20" cy="-12" rx="10" ry="5" transform="rotate(-25 -20 -12)" fill={isJersey ? '#945F2B' : '#1E293B'} />
                <ellipse cx="18" cy="-12" rx="10" ry="5" transform="rotate(25 18 -12)" fill={isJersey ? '#945F2B' : '#1E293B'} />
                <ellipse cx="0" cy="10" rx="18" ry="11" fill={isJersey ? '#875428' : '#F8C7D4'} />
                <circle cx="-8" cy="-4" r="2.6" fill="#1C1917" />
                <circle cx="8" cy="-4" r="2.6" fill="#1C1917" />
                <circle cx="-6" cy="10" r="1.8" fill="#4A2E1B" />
                <circle cx="6" cy="10" r="1.8" fill="#4A2E1B" />
                {completed && (
                  <path d="M-6 16 Q0 21 6 16" stroke="#4A2E1B" strokeWidth="2" fill="none" strokeLinecap="round" />
                )}
              </g>

              {/* Soft pink udder — gently moves down slightly while swiping */}
              <g transform={`translate(150, ${118 + dragOffset * 0.18})`}>
                <ellipse cx="0" cy="0" rx="26" ry="14" fill="#F9C5D1" stroke="#D98BA0" strokeWidth="2" />
                <rect x="-12" y="9" width="7" height={14 + dragOffset * 0.14} rx="3.5" fill="#F4A9BC" stroke="#D98BA0" strokeWidth="1.5" />
                <rect x="5" y="9" width="7" height={14 + dragOffset * 0.14} rx="3.5" fill="#F4A9BC" stroke="#D98BA0" strokeWidth="1.5" />
              </g>

              {/* Animated creamy milk stream when pulling! */}
              {(streaming || dragOffset > 12) && !completed && (
                <g>
                  <line x1="142" y1="138" x2="144" y2="176" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="158" y1="138" x2="156" y2="176" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                  <circle cx="139" cy="166" r="3" fill="#FFFFFF" />
                  <circle cx="162" cy="164" r="2.8" fill="#FFFFFF" />
                </g>
              )}

              {/* Shiny Stainless Steel Milk Pail */}
              <g transform="translate(114, 152)">
                {/* Pail handle */}
                <path d="M4 12 Q36 -14 68 12" fill="none" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
                {/* Pail interior dark background */}
                <path d="M6 12 L66 12 L59 68 L13 68 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.4" strokeLinejoin="round" />

                {/* Creamy rising milk level inside pail */}
                <clipPath id="pailClip">
                  <path d="M8 14 L64 14 L57 66 L15 66 Z" />
                </clipPath>
                <g clipPath="url(#pailClip)">
                  <rect
                    x="4"
                    y={66 - (fillPct / 100) * 50}
                    width="64"
                    height={(fillPct / 100) * 52 + 4}
                    fill="#FFFFFF"
                    style={{ transition: 'y 220ms ease-out, height 220ms ease-out' }}
                  />
                  {/* Creamy milk foam bubbles on top */}
                  {fillPct > 0 && (
                    <ellipse
                      cx="36"
                      cy={66 - (fillPct / 100) * 50}
                      rx="28"
                      ry="4.5"
                      fill="#EFF6FF"
                      style={{ transition: 'cy 220ms ease-out' }}
                    />
                  )}
                </g>

                {/* Pail rim & highlight */}
                <ellipse cx="36" cy="12" rx="30" ry="6" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
                {fillPct >= 95 && (
                  <ellipse cx="36" cy="12" rx="26" ry="4" fill="#FFFFFF" />
                )}
              </g>
            </svg>

            {/* Swipe Prompt Pill or Completion Celebration */}
            {!completed ? (
              <div className="mt-2 flex flex-col items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 border border-[#C9B38A] px-3.5 py-1.5 text-xs font-bold text-[#0369A1] shadow-xs">
                  <ArrowDown className="w-4 h-4 animate-bounce" />
                  <span>Swipe Down Here ({pulls}/{TOTAL_PULLS})</span>
                </div>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={triggerMilkPull}
                  className="min-h-[38px] rounded-xl bg-[#0284C7] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#0369A1] active:scale-[0.98] transition-all cursor-pointer shadow-xs"
                >
                  Or Tap to Milk Pull (+25%)
                </button>
              </div>
            ) : (
              <div className="mt-2 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9] p-3 text-center space-y-1">
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#15803D]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    Fresh Cow Milk Collected! (+{isRichBonus ? 2 : 1}{' '}
                    {isRichBonus ? 'Jugs — Happy Cow Bonus!' : 'Jug'})
                  </span>
                </div>
                <p className="text-xs text-[#365332]">
                  {cowName}&apos;s fresh milk is now in your barn ready to sell at the Market!
                </p>
              </div>
            )}
          </div>

          {/* Kid-Friendly Farm Fact */}
          <div className="rounded-xl border border-[#E5D9C3] bg-[#FAF5EA] p-3 text-xs text-[#4A3D2C] leading-relaxed">
            <span className="font-bold text-[#2D5A27]">Real Farm Fact: </span>
            Dairy farmers milk each cow gently every day! Feeding hay and keeping water troughs full helps cows make extra creamy milk.
          </div>

          {/* Bottom Actions once completed */}
          {completed && (
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {nextCowIndex !== null && nextCowName ? (
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('cow');
                    onSwitchCow(nextCowIndex);
                  }}
                  className="w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Next Cow: Milk {nextCowName}</span>
                </button>
              ) : (
                <>
                  {onGoToMarket && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToMarket();
                      }}
                      className="flex-1 min-h-[44px] rounded-xl bg-[#2D5A27] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#23481E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Store className="w-4 h-4" />
                      <span>Sell Milk at Market</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
                  >
                    Back to Barnyard
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
