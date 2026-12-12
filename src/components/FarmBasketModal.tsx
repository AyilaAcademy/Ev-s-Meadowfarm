import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, ShoppingBasket, Sparkles, X } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { FarmDayPhase, FarmState, ProductId } from '../game/types';

export interface FarmBasketItemOption {
  id: string;
  label: string;
  emoji: string;
  productId?: ProductId;
  sourceLabel: string;
}

export const FARM_BASKET_OPTIONS: FarmBasketItemOption[] = [
  { id: 'milk', label: 'Milk', emoji: '🥛', productId: 'milk', sourceLabel: 'Dairy Barn' },
  { id: 'goatMilk', label: 'Goat Milk', emoji: '🐐', productId: 'goatMilk', sourceLabel: 'Goat Barn' },
  { id: 'eggs', label: 'Eggs', emoji: '🥚', productId: 'eggs', sourceLabel: 'Hen House' },
  { id: 'wheat', label: 'Wheat Berries', emoji: '🌾', productId: 'wheat', sourceLabel: 'Grain Field' },
  { id: 'strawberries', label: 'Strawberries', emoji: '🍓', productId: 'strawberries', sourceLabel: 'Berry Patch' },
  { id: 'apples', label: 'Apples', emoji: '🍎', sourceLabel: 'Farm Gate Orchard' },
  { id: 'duckEggs', label: 'Duck Eggs', emoji: '🦆', productId: 'duckEggs', sourceLabel: 'Duck Pond' },
  { id: 'carrots', label: 'Carrots', emoji: '🥕', productId: 'carrots', sourceLabel: 'Root Field' },
  { id: 'corn', label: 'Sweet Corn', emoji: '🌽', productId: 'corn', sourceLabel: 'Summer Field' },
  { id: 'tomatoes', label: 'Tomatoes', emoji: '🍅', productId: 'tomatoes', sourceLabel: 'Garden Row' },
  { id: 'pumpkins', label: 'Pumpkins', emoji: '🎃', productId: 'pumpkins', sourceLabel: 'Harvest Patch' },
  { id: 'peas', label: 'Sweet Peas', emoji: '🫛', productId: 'peas', sourceLabel: 'Spring Trellis' },
  { id: 'lettuce', label: 'Crisp Lettuce', emoji: '🥬', productId: 'lettuce', sourceLabel: 'Leafy Row' },
  { id: 'wool', label: 'Merino Wool', emoji: '🧶', productId: 'wool', sourceLabel: 'Shearing Barn' },
];

export const SHIFT_EMOJI_META: Record<
  FarmDayPhase,
  { emoji: string; label: string; toneClass: string }
> = {
  morning: {
    emoji: '☀️',
    label: 'Morning Shift',
    toneClass: 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]',
  },
  afternoon: {
    emoji: '🌤️',
    label: 'Afternoon Shift',
    toneClass: 'bg-[#FFEDD5] border-[#EA580C] text-[#9A3412]',
  },
  night: {
    emoji: '🌙',
    label: 'Night Shift',
    toneClass: 'bg-[#E0E7FF] border-[#4F46E5] text-[#312E81]',
  },
};

interface FarmBasketModalProps {
  state: FarmState;
  currentShift: FarmDayPhase;
  onClose: () => void;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea copy for iframe/sandboxed tablets
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const FarmBasketModal: React.FC<FarmBasketModalProps> = ({
  state,
  currentShift,
  onClose,
}) => {
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const shiftMeta = SHIFT_EMOJI_META[currentShift];

  // Prioritize items currently harvested/gathered in the Barn first, keeping core K. K.'s Café picks easy to find
  const sortedOptions = useMemo(() => {
    const coreIds = new Set(['milk', 'goatMilk', 'eggs', 'wheat', 'strawberries', 'apples']);
    return [...FARM_BASKET_OPTIONS].sort((a, b) => {
      const aQty = a.productId ? state.barn[a.productId] || 0 : 1;
      const bQty = b.productId ? state.barn[b.productId] || 0 : 1;
      const aHas = aQty > 0 ? 1 : 0;
      const bHas = bQty > 0 ? 1 : 0;
      if (aHas !== bHas) return bHas - aHas;
      const aCore = coreIds.has(a.id) ? 1 : 0;
      const bCore = coreIds.has(b.id) ? 1 : 0;
      if (aCore !== bCore) return bCore - aCore;
      return bQty - aQty;
    });
  }, [state.barn]);

  const pickedOptions = useMemo(
    () =>
      pickedIds
        .map((id) => FARM_BASKET_OPTIONS.find((opt) => opt.id === id))
        .filter((opt): opt is FarmBasketItemOption => Boolean(opt)),
    [pickedIds]
  );

  const isBasketReady = pickedOptions.length === 3;
  const basketCode = isBasketReady
    ? `${pickedOptions[0].emoji}${pickedOptions[1].emoji}${pickedOptions[2].emoji}${shiftMeta.emoji}`
    : '';

  const handleAddOption = (optionId: string) => {
    setCopied(false);
    if (pickedIds.length >= 3) {
      farmAudio.playSfx('click');
      setPickedIds((prev) => [...prev.slice(1), optionId]);
      return;
    }
    farmAudio.playSfx('harvest');
    setPickedIds((prev) => [...prev, optionId]);
  };

  const handleRemoveSlot = (slotIndex: number) => {
    farmAudio.playSfx('click');
    setCopied(false);
    setPickedIds((prev) => prev.filter((_, idx) => idx !== slotIndex));
  };

  const handleQuickFill = () => {
    farmAudio.playSfx('harvest');
    setCopied(false);
    const inBarn = sortedOptions.filter((opt) =>
      opt.productId ? (state.barn[opt.productId] || 0) > 0 : true
    );
    const source = inBarn.length >= 3 ? inBarn : sortedOptions;
    setPickedIds(source.slice(0, 3).map((o) => o.id));
  };

  const handleCopyCode = async () => {
    if (!basketCode) return;
    const ok = await copyTextWithFallback(basketCode);
    if (ok) {
      farmAudio.playSfx('coin');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pack Farm Basket for K. K.'s Café"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl border-2 border-[#B8925A] bg-[#FBF7EE] text-[#2B241A] shadow-2xl overflow-hidden">
        {/* Crate Header */}
        <header className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[#DFD2B8] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#9A5B25] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShoppingBasket className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight truncate">
                Pack Farm Basket for K. K.&apos;s Café
              </h2>
              <p className="text-xs font-medium text-[#5C4B3A] truncate">
                Pick 3 fresh farm items — your {shiftMeta.label} emoji joins automatically!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('click');
              onClose();
            }}
            aria-label="Close Farm Basket"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] flex items-center justify-center text-[#4A3D2C] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Basket Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-4">
          {/* 4-Emoji High-Contrast Basket Code Display */}
          <section
            aria-label="4-Emoji Farm Basket Code"
            className="rounded-2xl border-2 border-[#C7A16B] bg-[#FFFDF8] p-4 space-y-3 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7C5A34]">
                Your 4-Emoji Café Basket Code
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#ECF8E9] border border-[#BBD9B4] text-[11px] font-bold text-[#1E4E24] hover:bg-[#DFF1DA] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Quick Pick 3</span>
                </button>
                {pickedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setCopied(false);
                      setPickedIds([]);
                    }}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#D5C6AA] bg-white text-[11px] font-bold text-[#5C4B3A] hover:bg-[#F4ECDC] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* 4 Large High-Contrast Tiles */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3 max-w-md mx-auto">
              {[0, 1, 2].map((slotIdx) => {
                const chosen = pickedOptions[slotIdx];
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!chosen}
                    onClick={() => chosen && handleRemoveSlot(slotIdx)}
                    aria-label={chosen ? `Remove ${chosen.label}` : `Basket item slot ${slotIdx + 1}`}
                    className={`aspect-square min-h-[72px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-transform ${
                      chosen
                        ? 'border-[#2D5A27] bg-[#F3FAF1] shadow-xs cursor-pointer hover:scale-[1.03] active:scale-[0.97]'
                        : 'border-dashed border-[#C9B798] bg-[#FAF5EA] cursor-default'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl leading-none" role="img" aria-hidden="true">
                      {chosen ? chosen.emoji : '＋'}
                    </span>
                    <span className="text-[10px] font-bold text-[#4A3D2C] truncate max-w-[90%] px-1">
                      {chosen ? chosen.label : `Item ${slotIdx + 1}`}
                    </span>
                  </button>
                );
              })}

              {/* 4th Tile: Auto Farm Shift Emoji */}
              <div
                className={`aspect-square min-h-[72px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 shadow-xs ${shiftMeta.toneClass}`}
                title={`Auto-added ${shiftMeta.label}`}
              >
                <span className="text-3xl sm:text-4xl leading-none" role="img" aria-label={shiftMeta.label}>
                  {shiftMeta.emoji}
                </span>
                <span className="text-[10px] font-extrabold truncate max-w-[92%] px-1">
                  {currentShift === 'morning'
                    ? 'Morning'
                    : currentShift === 'afternoon'
                    ? 'Afternoon'
                    : 'Night'}
                </span>
              </div>
            </div>

            {/* Copy Action Row */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="text-xs font-semibold text-[#574938] text-center sm:text-left">
                {isBasketReady ? (
                  <span>
                    Ready to share! Code:{' '}
                    <span className="text-lg align-middle tracking-widest select-all font-bold">
                      {basketCode}
                    </span>
                  </span>
                ) : (
                  <span>
                    Tap {3 - pickedOptions.length} more farm{' '}
                    {3 - pickedOptions.length === 1 ? 'item' : 'items'} below to complete your basket!
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!isBasketReady}
                onClick={() => void handleCopyCode()}
                className={`min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shadow-sm ${
                  copied
                    ? 'bg-[#15803D] text-white cursor-pointer'
                    : isBasketReady
                    ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white cursor-pointer active:scale-[0.98]'
                    : 'bg-[#E8DEC8] text-[#8C7A64] cursor-not-allowed'
                }`}
              >
                {copied ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
                <span>{copied ? 'Copied for K. K.’s Café!' : 'Copy Basket Code'}</span>
              </button>
            </div>
          </section>

          {/* Selectable Harvested & Gathered Farm Items */}
          <section aria-label="Choose Farm Items" className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                Pick 3 Harvested &amp; Gathered Farm Items
              </h3>
              <span className="text-[11px] font-semibold text-[#6B5B4A]">
                Your Barn stays full — this packs a Café share code!
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sortedOptions.map((opt) => {
                const qtyInBarn = opt.productId ? state.barn[opt.productId] || 0 : null;
                const pickedCount = pickedIds.filter((id) => id === opt.id).length;
                const inStock = qtyInBarn === null || qtyInBarn > 0;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAddOption(opt.id)}
                    className={`min-h-[64px] rounded-xl border-2 px-3 py-2 flex items-center gap-2.5 text-left transition-all cursor-pointer active:scale-[0.98] ${
                      pickedCount > 0
                        ? 'border-[#2D5A27] bg-[#ECF8E9] shadow-xs'
                        : inStock
                        ? 'border-[#DFD2B8] bg-white hover:border-[#B8925A] hover:bg-[#FFFBF2]'
                        : 'border-[#E8DEC8] bg-[#F7F2E7] hover:border-[#C9B798]'
                    }`}
                  >
                    <span className="text-3xl leading-none shrink-0" role="img" aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs sm:text-sm font-bold text-[#263A1F] truncate">
                          {opt.label}
                        </span>
                        {pickedCount > 0 && (
                          <span className="text-[11px] font-extrabold font-[var(--font-mono)] text-[#2D5A27] shrink-0">
                            ×{pickedCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums truncate">
                        {qtyInBarn === null
                          ? opt.sourceLabel
                          : qtyInBarn > 0
                          ? `In Barn: ${qtyInBarn}`
                          : opt.sourceLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
