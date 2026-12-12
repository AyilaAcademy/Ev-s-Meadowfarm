import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { computeSupplyDemandPrice, getDemandLabel, getSupplyLabel } from '../game/engine';
import { ProductIcon } from './FarmIcons';

interface SupplyDemandModalProps {
  onClose: () => void;
}

interface QuizQuestion {
  id: string;
  productId: 'pumpkins' | 'tomatoes' | 'strawberries';
  seasonLabel: string;
  story: string;
  supplyLevel: number;
  demandLevel: number;
  correct: 'up' | 'down';
  winFeedback: string;
  tryAgainFeedback: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'autumn-pumpkins',
    productId: 'pumpkins',
    seasonLabel: 'Autumn Festival',
    story:
      'Almost every family in town wants a Pumpkin for pie and porch carving (Demand 5/5), and only 2 farmers brought pumpkins today (Supply 1/5). What happens to the price?',
    supplyLevel: 1,
    demandLevel: 5,
    correct: 'up',
    winFeedback:
      'Spot on! When lots of shoppers want something and shelves are almost empty, shoppers gladly pay MORE!',
    tryAgainFeedback:
      'Good try! Since only a few pumpkins are on the shelf and lots of shoppers want them, the price goes UP!',
  },
  {
    id: 'summer-tomatoes',
    productId: 'tomatoes',
    seasonLabel: 'Sunny Summer Harvest',
    story:
      'Ten farms all harvested giant baskets of Tomatoes on the exact same morning (Supply 5/5), and only a few shoppers came by (Demand 2/5). What happens to the price?',
    supplyLevel: 5,
    demandLevel: 2,
    correct: 'down',
    winFeedback:
      'You nailed it! When shelves are overflowing with extra Supply and fewer shoppers come, prices drop — smart farmers save extras in their barn!',
    tryAgainFeedback:
      'Think about those overflowing shelves! When there is way more Supply than shoppers, the market lowers the price to sell them.',
  },
  {
    id: 'winter-berries',
    productId: 'strawberries',
    seasonLabel: 'Snowy Winter Morning',
    story:
      'Snow covered the fields, so Strawberries are super rare (Supply 1/5), while bakers want fresh berries for birthday cakes (Demand 4/5). What happens to the price?',
    supplyLevel: 1,
    demandLevel: 4,
    correct: 'up',
    winFeedback:
      'Awesome thinking! Rare out-of-season fruit has tiny Supply and high Demand, so Greenhouse farmers earn top dollar!',
    tryAgainFeedback:
      'Look at how rare those winter berries are! Low Supply + busy shoppers means the price goes UP!',
  },
];

export const SupplyDemandModal: React.FC<SupplyDemandModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'lab' | 'quiz'>('lab');
  const [supply, setSupply] = useState<number>(2);
  const [demand, setDemand] = useState<number>(4);

  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<'up' | 'down' | null>(null);
  const [score, setScore] = useState<number>(0);
  const [quizDone, setQuizDone] = useState<boolean>(false);

  const basePrice = 20;
  const pricing = computeSupplyDemandPrice(basePrice, supply, demand);
  const diff = pricing.price - basePrice;

  const setLevels = (nextSupply: number, nextDemand: number) => {
    farmAudio.playSfx('click');
    setSupply(Math.max(1, Math.min(5, nextSupply)));
    setDemand(Math.max(1, Math.min(5, nextDemand)));
  };

  let ruleHeadline = 'Balanced Market — Fair Normal Price!';
  let ruleBody =
    'The number of baskets on the shelf matches the shoppers waiting in line, so the price stays right around the normal $20.';
  if (demand > supply) {
    ruleHeadline = 'High Demand + Lower Supply = Price Goes UP!';
    ruleBody =
      'More shoppers want strawberries than there are baskets on the shelf. That makes each basket extra valuable — a great day to sell!';
  } else if (supply - demand >= 2) {
    ruleHeadline = 'Overflowing Supply + Fewer Shoppers = Price Goes DOWN!';
    ruleBody =
      'The shelves are packed with extra baskets and only a few shoppers are buying. Smart farmers wait and store crops in their barn for a busier day!';
  } else if (supply > demand) {
    ruleHeadline = 'A Little Extra Supply = Slightly Lower Price';
    ruleBody =
      'There are slightly more baskets on the shelf than shoppers in line, so the price dips a bit below normal.';
  }

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  const handleAnswerQuiz = (choice: 'up' | 'down') => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(choice);
    if (choice === currentQuestion.correct) {
      setScore((prev) => prev + 1);
      farmAudio.playSfx('coin');
    } else {
      farmAudio.playSfx('click');
    }
  };

  const handleNextQuestion = () => {
    farmAudio.playSfx('click');
    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setQuizDone(true);
      farmAudio.playSfx('levelUp');
    }
  };

  const handleResetQuiz = () => {
    farmAudio.playSfx('click');
    setQuizIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizDone(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Learn Supply and Demand"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] text-[#2B241A] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] truncate">
                Learn Supply &amp; Demand
              </h2>
              <p className="text-xs font-medium text-[#6B5B4A]">
                See how shelves and shoppers change farm market prices!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Supply and Demand Lab"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="shrink-0 grid grid-cols-2 gap-2 px-4 sm:px-6 py-2.5 bg-[#FAF5EA] border-b border-[#E8DEC8]">
          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('click');
              setTab('lab');
            }}
            className={`min-h-[42px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'lab'
                ? 'bg-[#2D5A27] text-white shadow-xs'
                : 'bg-white border border-[#D5C6AA] text-[#4A3D2C] hover:bg-[#EFE6D4]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>1. Try the Farm Stand</span>
          </button>
          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('click');
              setTab('quiz');
            }}
            className={`min-h-[42px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'quiz'
                ? 'bg-[#D97706] text-white shadow-xs'
                : 'bg-white border border-[#D5C6AA] text-[#4A3D2C] hover:bg-[#EFE6D4]'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>2. Smart Seller Quiz</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-6">
          {tab === 'lab' ? (
            <div className="space-y-4">
              {/* Two Big Kid Definitions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DFD2B8] bg-white p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#92400E]">
                    <Package className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>SUPPLY = What&apos;s on the Shelves</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C4B3A] leading-relaxed">
                    How many baskets of food farmers brought to the market today. Selling lots fills the shelves!
                  </p>
                </div>
                <div className="rounded-xl border border-[#DFD2B8] bg-white p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1E4E24]">
                    <Users className="w-4 h-4 text-[#2D5A27] shrink-0" />
                    <span>DEMAND = Shoppers Who Want It</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C4B3A] leading-relaxed">
                    How many hungry neighbors and bakers are waiting in line to buy that food today!
                  </p>
                </div>
              </div>

              {/* Interactive Strawberry Stand Playground */}
              <div className="rounded-2xl border-2 border-[#DFD2B8] bg-[#F7F1E3] p-4 space-y-4">
                {/* Live Price Sign */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D5C6AA] bg-white px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FDF2F2] border border-[#F5D0D0] flex items-center justify-center shrink-0">
                      <ProductIcon id="strawberries" className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-[#75624E]">
                        Farm Stand Price · Normal $20
                      </div>
                      <div className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                        Fresh Strawberries
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`font-[var(--font-mono)] text-2xl font-extrabold tabular-nums inline-flex items-center gap-1 ${
                        pricing.trend === 'high'
                          ? 'text-[#15803D]'
                          : pricing.trend === 'low'
                          ? 'text-[#B45309]'
                          : 'text-[#2B241A]'
                      }`}
                    >
                      {pricing.trend === 'high' ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : pricing.trend === 'low' ? (
                        <ArrowDownRight className="w-5 h-5" />
                      ) : (
                        <ArrowRight className="w-5 h-5" />
                      )}
                      <span>${pricing.price}</span>
                    </div>
                    <div
                      className={`text-xs font-bold font-[var(--font-mono)] tabular-nums ${
                        diff > 0
                          ? 'text-[#15803D]'
                          : diff < 0
                          ? 'text-[#B45309]'
                          : 'text-[#6B5B4A]'
                      }`}
                    >
                      {diff > 0
                        ? `+$${diff} Extra per basket!`
                        : diff < 0
                        ? `-$${Math.abs(diff)} Below normal`
                        : 'Normal price'}
                    </div>
                  </div>
                </div>

                {/* Controls: Supply vs Demand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Supply Control */}
                  <div className="rounded-xl border border-[#DFD2B8] bg-white p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#92400E] inline-flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-[#D97706]" />
                        <span>Shelf Supply</span>
                      </span>
                      <span className="text-xs font-bold font-[var(--font-mono)] text-[#78350F] tabular-nums">
                        {supply}/5 · {getSupplyLabel(supply)}
                      </span>
                    </div>

                    {/* Visual Wooden Shelf with Baskets */}
                    <div className="h-12 rounded-lg bg-[#F5ECD9] border-b-4 border-[#9C7041] px-2 flex items-center justify-center gap-1.5 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                            i < supply
                              ? 'bg-white border border-[#E2CFA8] shadow-xs scale-100 opacity-100'
                              : 'border border-dashed border-[#D6C6A7] opacity-30 scale-90'
                          }`}
                        >
                          <ProductIcon id="strawberries" className="w-6 h-6" />
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setLevels(supply - 1, demand)}
                        disabled={supply <= 1}
                        aria-label="Decrease Supply"
                        className="min-h-[42px] min-w-[44px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="flex-1 flex items-center justify-center gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setLevels(lvl, demand)}
                            aria-label={`Set supply to ${lvl}`}
                            className={`h-8 flex-1 rounded-lg text-xs font-bold font-[var(--font-mono)] transition-colors cursor-pointer ${
                              lvl <= supply
                                ? 'bg-[#D97706] text-white'
                                : 'bg-[#EFE6D4] text-[#75624E] hover:bg-[#E5D7BC]'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setLevels(supply + 1, demand)}
                        disabled={supply >= 5}
                        aria-label="Increase Supply"
                        className="min-h-[42px] min-w-[44px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Demand Control */}
                  <div className="rounded-xl border border-[#DFD2B8] bg-white p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#1E4E24] inline-flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#2D5A27]" />
                        <span>Shopper Demand</span>
                      </span>
                      <span className="text-xs font-bold font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
                        {demand}/5 · {getDemandLabel(demand)}
                      </span>
                    </div>

                    {/* Visual Line of Shoppers */}
                    <div className="h-12 rounded-lg bg-[#EDF6EB] border-b-4 border-[#6B9F5E] px-2 flex items-center justify-center gap-1.5 mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            i < demand
                              ? 'bg-[#2D5A27] text-white shadow-xs scale-100 opacity-100'
                              : 'bg-[#DCEAD8] text-[#8EA988] opacity-35 scale-90'
                          }`}
                        >
                          <Users className="w-4 h-4" />
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setLevels(supply, demand - 1)}
                        disabled={demand <= 1}
                        aria-label="Decrease Demand"
                        className="min-h-[42px] min-w-[44px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="flex-1 flex items-center justify-center gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setLevels(supply, lvl)}
                            aria-label={`Set demand to ${lvl}`}
                            className={`h-8 flex-1 rounded-lg text-xs font-bold font-[var(--font-mono)] transition-colors cursor-pointer ${
                              lvl <= demand
                                ? 'bg-[#2D5A27] text-white'
                                : 'bg-[#E5EFE2] text-[#5B7556] hover:bg-[#D5E6D1]'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setLevels(supply, demand + 1)}
                        disabled={demand >= 5}
                        aria-label="Increase Demand"
                        className="min-h-[42px] min-w-[44px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Explanation Box */}
                <div
                  className={`rounded-xl border p-3.5 ${
                    pricing.trend === 'high'
                      ? 'border-[#B7DFB0] bg-[#ECF8E9]'
                      : pricing.trend === 'low'
                      ? 'border-[#F2CE97] bg-[#FEF6E7]'
                      : 'border-[#DFD2B8] bg-white'
                  }`}
                >
                  <div
                    className={`text-sm font-bold ${
                      pricing.trend === 'high'
                        ? 'text-[#15803D]'
                        : pricing.trend === 'low'
                        ? 'text-[#B45309]'
                        : 'text-[#263A1F]'
                    }`}
                  >
                    {ruleHeadline}
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#4A3D2C] leading-relaxed">
                    {ruleBody}
                  </p>
                </div>

                {/* 1-Tap Quick Examples */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#6B5B4A]">Try an example:</span>
                  <button
                    type="button"
                    onClick={() => setLevels(1, 5)}
                    className="min-h-[36px] rounded-xl border border-[#B7DFB0] bg-white px-3 py-1.5 text-xs font-bold text-[#15803D] hover:bg-[#ECF8E9] cursor-pointer"
                  >
                    Rare Berry Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setLevels(3, 3)}
                    className="min-h-[36px] rounded-xl border border-[#D5C6AA] bg-white px-3 py-1.5 text-xs font-bold text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
                  >
                    Balanced Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setLevels(5, 1)}
                    className="min-h-[36px] rounded-xl border border-[#F2CE97] bg-white px-3 py-1.5 text-xs font-bold text-[#B45309] hover:bg-[#FEF6E7] cursor-pointer"
                  >
                    Overflowing Surplus
                  </button>
                </div>
              </div>
            </div>
          ) : quizDone ? (
            <div className="rounded-2xl border-2 border-[#B7DFB0] bg-[#ECF8E9] p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#2D5A27] text-white flex items-center justify-center mx-auto shadow-sm">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
                  Smart Market Star! ({score}/{QUIZ_QUESTIONS.length})
                </h3>
                <p className="mt-1.5 text-sm text-[#3F533B] max-w-md mx-auto leading-relaxed">
                  You know the secret of real farmers: watch <strong>Supply</strong> (what&apos;s on shelves) and{' '}
                  <strong>Demand</strong> (who wants to buy). Sell when Demand is high, and store in your barn when shelves are full!
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="min-h-[44px] rounded-xl border border-[#2D5A27] bg-white px-4 py-2 text-sm font-bold text-[#2D5A27] hover:bg-[#F3FAF1] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Quiz Again</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-xl bg-[#2D5A27] px-5 py-2 text-sm font-bold text-white hover:bg-[#23481E] cursor-pointer"
                >
                  Back to Market
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#6B5B4A]">
                <span>
                  Question {quizIndex + 1} of {QUIZ_QUESTIONS.length} · {currentQuestion.seasonLabel}
                </span>
                <span className="font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
                  Score: {score}/{QUIZ_QUESTIONS.length}
                </span>
              </div>

              <div className="rounded-2xl border border-[#DFD2B8] bg-white p-4 sm:p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#F6EFE0] flex items-center justify-center shrink-0">
                    <ProductIcon id={currentQuestion.productId} className="w-9 h-9" />
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#2B241A] leading-relaxed">
                    {currentQuestion.story}
                  </p>
                </div>

                {/* Clue Meters */}
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF5EA] border border-[#E8DEC8] p-3 text-xs">
                  <div>
                    <div className="font-bold text-[#92400E] mb-1">
                      Supply (Shelves): {currentQuestion.supplyLevel}/5
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`h-2 flex-1 rounded-full ${
                            n <= currentQuestion.supplyLevel ? 'bg-[#D97706]' : 'bg-[#E5D9C3]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-[#1E4E24] mb-1">
                      Demand (Shoppers): {currentQuestion.demandLevel}/5
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`h-2 flex-1 rounded-full ${
                            n <= currentQuestion.demandLevel ? 'bg-[#2D5A27]' : 'bg-[#DCE8D8]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Choice Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleAnswerQuiz('up')}
                    disabled={selectedAnswer !== null}
                    className={`min-h-[52px] rounded-xl border-2 px-4 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      selectedAnswer === 'up'
                        ? currentQuestion.correct === 'up'
                          ? 'border-[#15803D] bg-[#ECF8E9] text-[#15803D]'
                          : 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                        : 'border-[#B7DFB0] bg-white text-[#15803D] hover:bg-[#ECF8E9] disabled:opacity-60'
                    }`}
                  >
                    <ArrowUpRight className="w-5 h-5" />
                    <span>Price Goes UP!</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAnswerQuiz('down')}
                    disabled={selectedAnswer !== null}
                    className={`min-h-[52px] rounded-xl border-2 px-4 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      selectedAnswer === 'down'
                        ? currentQuestion.correct === 'down'
                          ? 'border-[#15803D] bg-[#ECF8E9] text-[#15803D]'
                          : 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                        : 'border-[#F2CE97] bg-white text-[#B45309] hover:bg-[#FEF6E7] disabled:opacity-60'
                    }`}
                  >
                    <ArrowDownRight className="w-5 h-5" />
                    <span>Price Goes DOWN!</span>
                  </button>
                </div>

                {/* Instant Explanation */}
                {selectedAnswer !== null && (
                  <div
                    className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      selectedAnswer === currentQuestion.correct
                        ? 'border-[#B7DFB0] bg-[#ECF8E9] text-[#1E4E24]'
                        : 'border-[#F2CE97] bg-[#FEF6E7] text-[#78350F]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm font-medium leading-relaxed">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>
                        {selectedAnswer === currentQuestion.correct
                          ? currentQuestion.winFeedback
                          : currentQuestion.tryAgainFeedback}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="shrink-0 min-h-[40px] rounded-xl bg-[#2D5A27] px-4 py-2 text-xs font-bold text-white hover:bg-[#23481E] cursor-pointer whitespace-nowrap"
                    >
                      {quizIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Scenario' : 'See My Score'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
