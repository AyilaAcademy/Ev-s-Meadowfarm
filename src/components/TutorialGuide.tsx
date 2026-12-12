import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, X } from 'lucide-react';
import { TUTORIAL_STEPS } from '../game/data';

interface TutorialGuideProps {
  step: number;
  active: boolean;
  onDismiss: () => void;
}

export const TutorialGuide: React.FC<TutorialGuideProps> = ({ step, active, onDismiss }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [imgError, setImgError] = useState(false);

  if (!active || step >= TUTORIAL_STEPS.length) return null;

  const current = TUTORIAL_STEPS[step];

  return (
    <div className="pointer-events-auto w-full max-w-4xl mx-auto max-h-[26dvh] overflow-y-auto overscroll-contain touch-pan-y farm-scroll rounded-2xl border border-[#C9B38A] bg-[#FBF7EE] shadow-sm text-[#2B241A]">
      <div className="flex items-start gap-3 p-2.5 sm:p-3">
        {/* Farmer Clara storybook portrait */}
        <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#C9B38A] bg-[#EFE3C8] shrink-0 flex items-center justify-center">
          {!imgError ? (
            <img
              src="/src/assets/images/farmer_clara_portrait_1795213033669.jpg"
              alt="Farmer Clara"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-[var(--font-display)] text-lg font-bold text-[#2D5A27]">FC</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[#8C5A2B]">
              Farmer Clara&apos;s Guide · Step {step + 1} of {TUTORIAL_STEPS.length}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? 'Expand guide' : 'Minimize guide'}
                className="p-1 rounded-lg text-[#6B5B4A] hover:bg-[#EFE7D6] cursor-pointer"
              >
                {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close tutorial"
                title="Hide Tutorial"
                className="p-1 rounded-lg text-[#6B5B4A] hover:bg-[#EFE7D6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] leading-snug">
            {current.title}
          </h3>

          {!collapsed && (
            <>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#46392A]">
                {current.message}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#2D5A27]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{current.targetHint}</span>
              </div>
              <p className="mt-1.5 text-xs text-[#6E5C49] border-t border-[#E6DAC2] pt-1.5">
                Farm Fact: {current.tipFact}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
