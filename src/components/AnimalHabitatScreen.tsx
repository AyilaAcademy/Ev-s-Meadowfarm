import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  Droplets,
  Hammer,
  Heart,
  HeartPulse,
  Pencil,
  Plus,
  Scissors,
  Shovel,
  Sparkles,
  Store,
  Trophy,
  Utensils,
  Volume2,
} from 'lucide-react';
import { farmAudio, FarmSfxType } from '../game/audio';
import {
  ANIMAL_SPECS,
  BULL_NAMES,
  COW_NAMES,
  CROPS,
  DUCK_NAMES,
  GOAT_NAMES,
  HORSE_NAMES,
  OWL_NAMES,
  PIG_NAMES,
  SHEEP_NAMES,
  SHEEPDOG_NAMES,
} from '../game/data';
import {
  BULL_RIDE_BUCKLES,
  BULL_RIDE_DAILY_PURSE_LIMIT,
  getAnimalHealths,
  getAnimalSellPrice,
  getBullRideDailyPursesLeft,
  getCleanMinutesRemaining,
  getFarmAssistant,
  getFarmWorkerProfile,
  getIllIndices,
  getIndividualAnimalFeedCost,
  getIndividualCareSets,
  getNextPenUpgrade,
  getPenAutoCareNeeds,
  getPenAverageHealth,
  getPenCurrentTierSpec,
  getPenMaxCount,
  getRodeoDailyPursesLeft,
  getUnbristledPigIndices,
  getUncollectedDuckIndices,
  getUngroomedHorseIndices,
  getUnmilkedCowIndices,
  getUnmilkedGoatIndices,
  getUnpatrolledOwlIndices,
  getUnplayedSheepdogIndices,
  getUnshornSheepIndices,
  getWorkerStaffingOverview,
  hasHiredWorker,
  hydrateMarketListing,
  isAnimalCleanNow,
  RODEO_BUCKLES,
  RODEO_DAILY_PURSE_LIMIT,
  STORE_HORSE_BRUSH_COST,
} from '../game/engine';
import { CraftedWoolProductId, FarmState, ProductId } from '../game/types';
import { BabyNurserySection } from './BabyNurserySection';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { AnimalIcon, FarmhouseIcon, FarmhandIcon, ProductIcon } from './FarmIcons';
import { WoolWorkshopPanel } from './WoolWorkshopPanel';
import duckPondBackdropImg from '../assets/images/duck_pond_backdrop_1796076269390.jpg';
import owlBarnLoftBackdropImg from '../assets/images/owl_barn_loft_backdrop_1796076269140.jpg';
import bullCorralBackdropImg from '../assets/images/animal_rodeo_bulls_1796201025845.jpg';

export type LivestockHabitatType =
  | 'ducks'
  | 'cows'
  | 'goats'
  | 'sheep'
  | 'horses'
  | 'bulls'
  | 'pigs'
  | 'sheepdog'
  | 'owls';

interface AnimalHabitatScreenProps {
  state: FarmState;
  nowMs: number;
  habitatType: LivestockHabitatType;
  initialAnimalIndex?: number | null;
  onCompleteCowMilk: (cowIndex: number) => void;
  onCompleteGoatMilk: (goatIndex: number) => void;
  onCompleteSheepShear: (sheepIndex: number) => void;
  onCompleteHorseGroom: (horseIndex: number) => void;
  onCompletePigBristle: (pigIndex: number) => void;
  onCraftHorseBrush: () => void;
  onBuyHorseBrush: () => void;
  onShovelHorseManure: () => void;
  onMakeManureCompostSoil: () => void;
  onCompleteSheepdogPlay: (dogIndex: number) => void;
  onCollectDuckEgg: (duckIndex: number) => void;
  onPatrolWithOwl: (owlIndex: number) => void;
  onIndividualCareAction: (animalIndex: number, action: 'feed' | 'water' | 'brush') => void;
  onCraftWoolItem?: (recipeId: CraftedWoolProductId) => void;
  onBreedAnimal: () => void;
  onCareForBaby: (babyId: string, action: 'pet' | 'feed') => void;
  onCareAction: (action: 'feed' | 'water' | 'brush' | 'buy') => void;
  onUpgradePen: () => void;
  onSwitchHabitat: (target: LivestockHabitatType) => void;
  onOpenCareHut?: () => void;
  onAutoCarePen?: () => void;
  onRunFarrierPrep?: () => void;
  onOpenAssistant?: () => void;
  onOpenRodeo?: (horseIndex?: number) => void;
  onOpenBullRiding?: (bullIndex?: number) => void;
  onGoToMarket: (productId?: ProductId) => void;
  onGoToFields?: () => void;
  onClose: () => void;
  nextStepBanner?: React.ReactNode;
}

const HABITAT_META: Record<
  LivestockHabitatType,
  {
    title: string;
    subtitle: string;
    backdropSrc: string;
    names: string[];
    actionLabel: string;
    doneLabel: string;
    sound: FarmSfxType;
    soundButtonLabel: string;
    soundPhrase: string;
  }
> = {
  cows: {
    title: 'Sunny Dairy Barn',
    subtitle: 'Place the bucket under each cow, then swipe gently to catch fresh creamy milk!',
    backdropSrc: '/src/assets/images/cow_barn_interior_1795406214162.jpg',
    names: COW_NAMES,
    actionLabel: 'Milk Cow',
    doneLabel: 'Milked Today',
    sound: 'cow',
    soundButtonLabel: 'Moo',
    soundPhrase: 'Mooooo!',
  },
  goats: {
    title: 'Cozy Goat Barn',
    subtitle: 'Place the milk pail under each goat and swipe gently to collect fresh goat milk!',
    backdropSrc: '/src/assets/images/goat_barn_interior_1795406215102.jpg',
    names: GOAT_NAMES,
    actionLabel: 'Milk Goat',
    doneLabel: 'Milked Today',
    sound: 'goat',
    soundButtonLabel: 'Bleat',
    soundPhrase: 'Meeeh! Baa!',
  },
  sheep: {
    title: 'Wool Shearing Barn',
    subtitle: 'Swipe the gentle clippers across each sheep to shave soft fluffy Merino wool!',
    backdropSrc: '/src/assets/images/sheep_shearing_barn_1795406215058.jpg',
    names: SHEEP_NAMES,
    actionLabel: 'Shear Wool',
    doneLabel: 'Freshly Shorn',
    sound: 'sheep',
    soundButtonLabel: 'Baa',
    soundPhrase: 'Baaaaa!',
  },
  horses: {
    title: 'Sunny Horse Barnyard',
    subtitle:
      'Brush each horse using Handmade Pig-Bristle Brushes, clean hooves, feed treats, and shovel horse manure for free compost soil!',
    backdropSrc: '/src/assets/images/horse_barnyard_paddock_1795406214859.jpg',
    names: HORSE_NAMES,
    actionLabel: 'Play & Groom',
    doneLabel: 'Groomed (Play Again!)',
    sound: 'horse',
    soundButtonLabel: 'Neigh',
    soundPhrase: 'Neeeigh!',
  },
  pigs: {
    title: 'Sunny Pig Barn',
    subtitle:
      'Rub the wooden brush back and forth to clean each pig, and use the separate Clippers whenever you want to trim Pig Bristles for FREE Horse Brushes!',
    backdropSrc: '/src/assets/images/pig_barn_interior_1795568449081.jpg',
    names: PIG_NAMES,
    actionLabel: 'Trim Bristles',
    doneLabel: 'Bristles Trimmed',
    sound: 'pig',
    soundButtonLabel: 'Oink',
    soundPhrase: 'Oink! Oink!',
  },
  sheepdog: {
    title: 'Meadow Sheepdog Pasture',
    subtitle:
      'Play fetch, hear happy barks, and let your loyal sheepdog herd the pasture to keep your sheep & goats calm and happy!',
    backdropSrc: '/src/assets/images/sheepdog_pasture_kennel_1795568447229.jpg',
    names: SHEEPDOG_NAMES,
    actionLabel: 'Play & Herd',
    doneLabel: 'Herded Today!',
    sound: 'dog',
    soundButtonLabel: 'Bark',
    soundPhrase: 'Woof! Woof!',
  },
  ducks: {
    title: 'Meadow Duck Pond',
    subtitle:
      'Splash with your ducks at the pond and gather rich, creamy Fresh Duck Eggs every day!',
    backdropSrc: duckPondBackdropImg,
    names: DUCK_NAMES,
    actionLabel: 'Gather Duck Eggs',
    doneLabel: 'Eggs Collected!',
    sound: 'duck',
    soundButtonLabel: 'Quack',
    soundPhrase: 'Quack! Quack!',
  },
  owls: {
    title: 'Barn Owl Loft',
    subtitle:
      'Send your watchful Barn Owls on Barn Patrol to keep mice away and boost happiness & health across every barn!',
    backdropSrc: owlBarnLoftBackdropImg,
    names: OWL_NAMES,
    actionLabel: 'Barn Patrol',
    doneLabel: 'Barns Guarded!',
    sound: 'owl',
    soundButtonLabel: 'Hoot',
    soundPhrase: 'Hoo-hooo!',
  },
  bulls: {
    title: 'Rodeo Bull Pen & Chute',
    subtitle:
      'Feed, water, and groom your strong Rodeo Bulls — then climb into the chute for the 1st-person 8-Second Bull Riding Challenge!',
    backdropSrc: bullCorralBackdropImg,
    names: BULL_NAMES,
    actionLabel: 'Enter Bull Riding',
    doneLabel: 'Cared For Today',
    sound: 'bull',
    soundButtonLabel: 'Snort',
    soundPhrase: 'Mrrr-SNORT!',
  },
};

const TOTAL_MILK_PULLS = 4;

/* Crisp 4-point vector sparkle star for gleaming clean animals */
const SparkleStar: React.FC<{
  x: number;
  y: number;
  size: number;
  fill?: string;
  stroke?: string;
  className?: string;
  delay?: string;
}> = ({ x, y, size, fill = '#FEF08A', stroke = '#F59E0B', className = 'sparkle-twinkle', delay }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path
      d={`M 0 ${-size} Q ${size * 0.2} ${-size * 0.2} ${size} 0 Q ${size * 0.2} ${size * 0.2} 0 ${size} Q ${-size * 0.2} ${size * 0.2} ${-size} 0 Q ${-size * 0.2} ${-size * 0.2} 0 ${-size} Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth="1"
      className={className}
      style={delay ? { animationDelay: delay } : undefined}
    />
  </g>
);

/* Reusable Dirty (mud/dust) vs Clean (sparkle/gleam) overlay for Barn Stations */
const AnimalCleanlinessLayer: React.FC<{
  species: 'cows' | 'goats' | 'sheep' | 'pigs' | 'sheepdog';
  isClean: boolean;
  justCleaned: boolean;
  isBellyRub?: boolean;
}> = ({ species, isClean, justCleaned, isBellyRub = false }) => {
  if (!isClean) {
    if (species === 'cows') {
      return (
        <g pointerEvents="none" aria-label="Muddy spots needing cleaning">
          {/* Mud splashes across torso, flank, shoulder, cheek & lower legs */}
          <ellipse cx="144" cy="98" rx="17" ry="10.5" fill="#6E4623" opacity="0.86" transform="rotate(-14 144 98)" />
          <ellipse cx="136" cy="93" rx="6" ry="4" fill="#4E3015" opacity="0.72" />
          <ellipse cx="218" cy="102" rx="16" ry="9.5" fill="#784E28" opacity="0.84" transform="rotate(11 218 102)" />
          <circle cx="232" cy="92" r="4.8" fill="#5C3A1C" opacity="0.82" />
          <ellipse cx="186" cy="70" rx="13" ry="7.5" fill="#855830" opacity="0.75" transform="rotate(-6 186 70)" />
          <circle cx="174" cy="112" r="5.5" fill="#6B4423" opacity="0.82" />
          {/* Muddy cow cheek smudge */}
          <ellipse cx="78" cy="64" rx="6.5" ry="4" fill="#7A4F28" opacity="0.76" transform="rotate(-12 78 64)" />
          {/* Muddy lower legs & hooves */}
          <rect x="114" y="152" width="15" height="24" rx="4" fill="#6B4423" opacity="0.82" />
          <rect x="246" y="150" width="15" height="26" rx="4" fill="#6B4423" opacity="0.82" />
          {/* Tiny dusty speckles & soft dust curls */}
          <circle cx="164" cy="84" r="2.8" fill="#5C3A1C" opacity="0.75" />
          <circle cx="204" cy="82" r="2.6" fill="#5C3A1C" opacity="0.75" />
          <circle cx="240" cy="110" r="3" fill="#6E4623" opacity="0.78" />
          <path d="M124 44 Q129 36 123 30" fill="none" stroke="#8C6239" strokeWidth="2" strokeLinecap="round" opacity="0.62" />
          <path d="M242 42 Q248 34 242 28" fill="none" stroke="#8C6239" strokeWidth="2" strokeLinecap="round" opacity="0.62" />
        </g>
      );
    }

    if (species === 'goats') {
      return (
        <g pointerEvents="none" aria-label="Muddy spots needing cleaning">
          <ellipse cx="164" cy="104" rx="14" ry="8.5" fill="#6E4623" opacity="0.84" transform="rotate(-12 164 104)" />
          <ellipse cx="212" cy="100" rx="13" ry="8" fill="#7A4F28" opacity="0.82" transform="rotate(14 212 100)" />
          <ellipse cx="192" cy="82" rx="10" ry="6" fill="#855830" opacity="0.72" />
          <circle cx="148" cy="92" r="4" fill="#5C3A1C" opacity="0.78" />
          <circle cx="226" cy="112" r="3.8" fill="#5C3A1C" opacity="0.78" />
          {/* Muddy goat legs */}
          <rect x="134" y="142" width="10" height="20" rx="3" fill="#6B4423" opacity="0.82" />
          <rect x="228" y="142" width="10" height="20" rx="3" fill="#6B4423" opacity="0.82" />
          <path d="M150 56 Q155 48 149 42" fill="none" stroke="#8C6239" strokeWidth="1.9" strokeLinecap="round" opacity="0.6" />
          <path d="M222 58 Q227 50 221 44" fill="none" stroke="#8C6239" strokeWidth="1.9" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    }

    if (species === 'sheep') {
      return (
        <g pointerEvents="none" aria-label="Dusty muddy spots needing cleaning">
          <ellipse cx="152" cy="112" rx="13" ry="8" fill="#7A5230" opacity="0.78" transform="rotate(-14 152 112)" />
          <ellipse cx="204" cy="108" rx="14" ry="8.5" fill="#6E4623" opacity="0.78" transform="rotate(10 204 108)" />
          <ellipse cx="178" cy="88" rx="11" ry="6.5" fill="#8A623C" opacity="0.72" />
          <circle cx="166" cy="126" r="4.5" fill="#5C3A1C" opacity="0.76" />
          <circle cx="216" cy="92" r="4" fill="#5C3A1C" opacity="0.72" />
          {/* Dusty straw flecks caught in wool */}
          <line x1="144" y1="94" x2="156" y2="88" stroke="#C49A45" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <line x1="196" y1="84" x2="208" y2="90" stroke="#C49A45" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <rect x="128" y="164" width="11" height="20" rx="3" fill="#6B4423" opacity="0.8" />
          <rect x="218" y="164" width="11" height="20" rx="3" fill="#6B4423" opacity="0.8" />
        </g>
      );
    }

    if (species === 'pigs') {
      return (
        <g pointerEvents="none" aria-label="Playful mud splashes needing cleaning">
          {/* Classic pig mud belly & flank splashes */}
          <ellipse cx="158" cy="126" rx="16" ry="10" fill="#6B4423" opacity="0.86" transform="rotate(-10 158 126)" />
          <ellipse cx="206" cy="120" rx="15" ry="9.5" fill="#7A4F28" opacity="0.84" transform="rotate(14 206 120)" />
          <ellipse cx="182" cy="96" rx="12" ry="7" fill="#82562E" opacity="0.78" />
          <circle cx="144" cy="110" r="4.5" fill="#5A371A" opacity="0.82" />
          <circle cx="222" cy="108" r="4" fill="#5A371A" opacity="0.8" />
          {/* Cute muddy snout smudge */}
          <ellipse cx="82" cy="118" rx="6.5" ry="4" fill="#6B4423" opacity="0.78" />
          {/* Muddy trotters */}
          <rect x="130" y="160" width="13" height="20" rx="3" fill="#6B4423" opacity="0.84" />
          <rect x="220" y="160" width="13" height="20" rx="3" fill="#6B4423" opacity="0.84" />
        </g>
      );
    }

    // Sheepdog (local coordinates around 0,0 inside dog <g>)
    return (
      <g pointerEvents="none" aria-label="Muddy paws and coat needing cleaning">
        {isBellyRub ? (
          <>
            <ellipse cx="-8" cy="4" rx="11" ry="6" fill="#6E4623" opacity="0.8" transform="rotate(-10 -8 4)" />
            <ellipse cx="14" cy="2" rx="9" ry="5" fill="#7A4F28" opacity="0.78" />
            <circle cx="-22" cy="-32" r="4.5" fill="#6B4423" opacity="0.84" />
            <circle cx="26" cy="-30" r="4.5" fill="#6B4423" opacity="0.84" />
          </>
        ) : (
          <>
            <ellipse cx="26" cy="12" rx="10" ry="6.5" fill="#6E4623" opacity="0.82" transform="rotate(-12 26 12)" />
            <ellipse cx="-10" cy="4" rx="11" ry="6.5" fill="#7A4F28" opacity="0.76" />
            <circle cx="-32" cy="36" r="5" fill="#6B4423" opacity="0.86" />
            <circle cx="31" cy="36" r="5.2" fill="#6B4423" opacity="0.86" />
            <circle cx="14" cy="20" r="3.5" fill="#5C3A1C" opacity="0.78" />
          </>
        )}
      </g>
    );
  }

  // CLEAN & SPARKLING STATE!
  const ambientStars =
    species === 'sheepdog'
      ? [
          { x: -46, y: -22, size: 9, delay: '0s', fill: '#FEF08A' },
          { x: 6, y: -32, size: 11, delay: '0.45s', fill: '#FFFFFF' },
          { x: 58, y: -24, size: 10, delay: '0.9s', fill: '#FDE047' },
          { x: 34, y: 18, size: 8, delay: '1.35s', fill: '#FFFFFF' },
        ]
      : species === 'cows'
      ? [
          { x: 114, y: 42, size: 11, delay: '0s', fill: '#FEF08A' },
          { x: 188, y: 34, size: 13, delay: '0.4s', fill: '#FFFFFF' },
          { x: 264, y: 50, size: 11, delay: '0.85s', fill: '#FDE047' },
          { x: 142, y: 106, size: 9, delay: '1.25s', fill: '#FFFFFF' },
          { x: 234, y: 104, size: 10, delay: '0.65s', fill: '#FEF08A' },
          { x: 70, y: 36, size: 9, delay: '1.5s', fill: '#FFFFFF' },
        ]
      : [
          { x: 118, y: 56, size: 10, delay: '0s', fill: '#FEF08A' },
          { x: 184, y: 48, size: 12, delay: '0.45s', fill: '#FFFFFF' },
          { x: 244, y: 66, size: 10, delay: '0.9s', fill: '#FDE047' },
          { x: 144, y: 122, size: 9, delay: '1.3s', fill: '#FFFFFF' },
          { x: 222, y: 122, size: 9, delay: '0.7s', fill: '#FEF08A' },
        ];

  const burstStars =
    species === 'sheepdog'
      ? [
          { x: -24, y: -14, size: 14, delay: '0s' },
          { x: 18, y: -20, size: 16, delay: '0.1s' },
          { x: 46, y: -6, size: 13, delay: '0.2s' },
        ]
      : [
          { x: 134, y: 78, size: 16, delay: '0s' },
          { x: 190, y: 66, size: 18, delay: '0.1s' },
          { x: 238, y: 84, size: 15, delay: '0.2s' },
          { x: 166, y: 112, size: 14, delay: '0.15s' },
        ];

  const burstBubbles =
    species === 'sheepdog'
      ? [
          { x: -12, y: -6, r: 5.5, delay: '0.05s' },
          { x: 28, y: -8, r: 4.5, delay: '0.18s' },
          { x: 4, y: 6, r: 4, delay: '0.26s' },
        ]
      : [
          { x: 150, y: 94, r: 7, delay: '0.05s' },
          { x: 206, y: 96, r: 6, delay: '0.14s' },
          { x: 178, y: 82, r: 5.5, delay: '0.22s' },
          { x: 224, y: 72, r: 5, delay: '0.12s' },
        ];

  return (
    <g pointerEvents="none" aria-label="Sparkling clean">
      {/* Subtle fresh-cleaned coat gleam */}
      {species === 'cows' && (
        <path
          d="M148 56 Q190 46 232 56"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.58"
        />
      )}
      {species === 'goats' && (
        <path
          d="M158 74 Q188 66 218 74"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.6"
        />
      )}
      {species === 'pigs' && (
        <path
          d="M148 82 Q180 73 212 82"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.6"
        />
      )}

      {/* Gentle continuous clean sparkles */}
      {ambientStars.map((st, idx) => (
        <SparkleStar
          key={`clean-star-${idx}`}
          x={st.x}
          y={st.y}
          size={st.size}
          fill={st.fill}
          delay={st.delay}
        />
      ))}

      {/* Celebratory burst of big golden sparkles + soap bubbles right when cleaned! */}
      {justCleaned && (
        <g>
          {burstStars.map((bs, idx) => (
            <SparkleStar
              key={`burst-star-${idx}`}
              x={bs.x}
              y={bs.y}
              size={bs.size}
              fill="#FDE047"
              stroke="#FFFFFF"
              className="sparkle-burst"
              delay={bs.delay}
            />
          ))}
          {burstBubbles.map((bb, idx) => (
            <circle
              key={`burst-bub-${idx}`}
              cx={bb.x}
              cy={bb.y}
              r={bb.r}
              fill="#E0F2FE"
              fillOpacity="0.88"
              stroke="#38BDF8"
              strokeWidth="1.4"
              className="sparkle-burst"
              style={{ animationDelay: bb.delay }}
            />
          ))}
        </g>
      )}
    </g>
  );
};

/* Interactive Tactile Props for Cow Barn: Cow Feed Trough, Water Bucket, and Grooming Brush */
const CowFeedPropSvg: React.FC<{
  uid: string;
  fed: boolean;
  dissipating: boolean;
  className?: string;
}> = ({ uid, fed, dissipating, className }) => {
  const showFeed = !fed || dissipating;
  const morsels: Array<{
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    fill: string;
    rot: number;
    dx: string;
    dy: string;
    delay: string;
  }> = [
    { cx: 24, cy: 31, rx: 4.5, ry: 2.3, fill: '#4ADE80', rot: -22, dx: '-14px', dy: '-14px', delay: '0s' },
    { cx: 33, cy: 26, rx: 4.8, ry: 2.5, fill: '#22C55E', rot: 14, dx: '-8px', dy: '-18px', delay: '0.04s' },
    { cx: 42, cy: 23, rx: 5.0, ry: 2.6, fill: '#86EFAC', rot: -8, dx: '0px', dy: '-20px', delay: '0.02s' },
    { cx: 51, cy: 26, rx: 4.6, ry: 2.4, fill: '#4ADE80', rot: 20, dx: '9px', dy: '-17px', delay: '0.07s' },
    { cx: 59, cy: 31, rx: 4.4, ry: 2.2, fill: '#22C55E', rot: -16, dx: '15px', dy: '-13px', delay: '0.05s' },
    { cx: 30, cy: 33, rx: 3.4, ry: 2.1, fill: '#FACC15', rot: 18, dx: '-10px', dy: '-11px', delay: '0.09s' },
    { cx: 40, cy: 30, rx: 3.8, ry: 2.2, fill: '#FDE047', rot: -12, dx: '-2px', dy: '-16px', delay: '0.06s' },
    { cx: 49, cy: 32, rx: 3.6, ry: 2.1, fill: '#F59E0B', rot: 22, dx: '8px', dy: '-12px', delay: '0.11s' },
    { cx: 36, cy: 22, rx: 3.2, ry: 1.9, fill: '#FDE047', rot: -26, dx: '-6px', dy: '-21px', delay: '0.08s' },
    { cx: 46, cy: 22, rx: 3.2, ry: 1.9, fill: '#16A34A', rot: 25, dx: '6px', dy: '-20px', delay: '0.1s' },
    { cx: 55, cy: 29, rx: 3.0, ry: 1.8, fill: '#FACC15', rot: -10, dx: '12px', dy: '-15px', delay: '0.13s' },
    { cx: 27, cy: 28, rx: 3.1, ry: 1.8, fill: '#16A34A', rot: 18, dx: '-12px', dy: '-16px', delay: '0.12s' },
  ];

  return (
    <svg
      viewBox="0 0 84 58"
      className={className || 'w-[70px] h-[48px] drop-shadow-sm overflow-visible'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cow-trough-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B86B2F" />
          <stop offset="100%" stopColor="#6E3A13" />
        </linearGradient>
        <radialGradient id={`cow-feed-mound-${uid}`} cx="50%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="52%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </radialGradient>
      </defs>

      {/* Soft barn floor shadow */}
      <ellipse cx="42" cy="51" rx="31" ry="5" fill="rgba(43, 28, 14, 0.24)" />

      {/* Sturdy wooden cow feed trough */}
      <path
        d="M11 33 L16 50 C18 52 66 52 68 50 L73 33 Z"
        fill={`url(#cow-trough-${uid})`}
        stroke="#4D260A"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Wooden plank line */}
      <path d="M14 42 L70 42" stroke="#5A2E0E" strokeWidth="1.2" opacity="0.6" />
      {/* Rim & empty dark wood interior */}
      <ellipse cx="42" cy="33" rx="31" ry="8.5" fill="#4A270D" stroke="#C88242" strokeWidth="2.1" />

      {/* Tiny leftover wisps once cow has eaten */}
      {!showFeed && (
        <g opacity="0.88">
          <path d="M31 34 L38 32" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M46 35 L53 33" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="42" cy="34" r="1.2" fill="#86EFAC" />
        </g>
      )}

      {/* Heaping clover hay & golden cow feed that dissipates when touched */}
      {showFeed && (
        <g>
          <path
            d="M16 33 Q26 14 42 14 Q58 14 68 33 Q55 39 42 39 Q29 39 16 33 Z"
            fill={`url(#cow-feed-mound-${uid})`}
            stroke="#166534"
            strokeWidth="1.2"
            className={dissipating ? 'hen-feed-mound-drain' : undefined}
          />
          {morsels.map((m, idx) => (
            <ellipse
              key={idx}
              cx={m.cx}
              cy={m.cy}
              rx={m.rx}
              ry={m.ry}
              fill={m.fill}
              stroke="#14532D"
              strokeWidth="0.6"
              transform={`rotate(${m.rot} ${m.cx} ${m.cy})`}
              className={dissipating ? 'hen-grain-dissipate' : undefined}
              style={
                dissipating
                  ? ({
                      '--dx': m.dx,
                      '--dy': m.dy,
                      animationDelay: m.delay,
                    } as React.CSSProperties)
                  : undefined
              }
            />
          ))}
        </g>
      )}
    </svg>
  );
};

const CowWaterBucketPropSvg: React.FC<{
  uid: string;
  watered: boolean;
  draining: boolean;
  className?: string;
}> = ({ uid, watered, draining, className }) => {
  const showWater = !watered || draining;
  const splashDrops = [
    { cx: 31, cy: 20, r: 3.3, dx: '-10px', delay: '0s' },
    { cx: 39, cy: 17, r: 3.9, dx: '-2px', delay: '0.06s' },
    { cx: 47, cy: 18, r: 3.4, dx: '6px', delay: '0.03s' },
    { cx: 54, cy: 21, r: 2.9, dx: '12px', delay: '0.1s' },
    { cx: 36, cy: 22, r: 2.6, dx: '-7px', delay: '0.13s' },
    { cx: 45, cy: 22, r: 2.7, dx: '4px', delay: '0.16s' },
  ];

  return (
    <svg
      viewBox="0 0 84 60"
      className={className || 'w-[70px] h-[50px] drop-shadow-sm overflow-visible'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cow-bucket-metal-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="30%" stopColor="#E2E8F0" />
          <stop offset="62%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`cow-bucket-water-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <clipPath id={`cow-bucket-clip-${uid}`}>
          <ellipse cx="42" cy="23" rx="22" ry="7.6" />
        </clipPath>
      </defs>

      {/* Soft barn floor shadow */}
      <ellipse cx="42" cy="54" rx="24" ry="4.5" fill="rgba(43, 28, 14, 0.24)" />

      {/* Wire bucket handle */}
      <path d="M19 24 C19 4 65 4 65 24" fill="none" stroke="#CBD5E1" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M19 24 C19 4 65 4 65 24" fill="none" stroke="#475569" strokeWidth="0.95" strokeLinecap="round" />
      {/* Wooden grip */}
      <rect x="34" y="6.5" width="16" height="5" rx="2.5" fill="#B45309" stroke="#78350F" strokeWidth="1" />

      {/* Galvanized tapered bucket body */}
      <path
        d="M18 23 L25 51 C27 54.5 57 54.5 59 51 L66 23 Z"
        fill={`url(#cow-bucket-metal-${uid})`}
        stroke="#334155"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M21 34 Q42 39 63 34" fill="none" stroke="#64748B" strokeWidth="1.2" opacity="0.65" />
      <path d="M23 43 Q42 47.5 61 43" fill="none" stroke="#64748B" strokeWidth="1.2" opacity="0.65" />

      {/* Bucket interior opening (dry empty metal when watered) */}
      <ellipse cx="42" cy="23" rx="24" ry="8.5" fill="#334155" stroke="#E2E8F0" strokeWidth="2.2" />
      <ellipse cx="42" cy="23.5" rx="21.2" ry="6.5" fill="#1E293B" />

      {/* Sparkling blue water inside bucket — visibly drains & dissipates when tapped */}
      {showWater && (
        <g clipPath={`url(#cow-bucket-clip-${uid})`}>
          <g className={draining ? 'hen-water-level-drain' : undefined}>
            <ellipse cx="42" cy="24" rx="22.5" ry="8" fill={`url(#cow-bucket-water-${uid})`} />
            <ellipse cx="42" cy="23.2" rx="16" ry="3.8" fill="rgba(224, 242, 254, 0.45)" />
            <path
              d="M30 22.5 Q38 20.5 46 22.2"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.88"
            />
            <circle cx="53" cy="23.5" r="1.5" fill="#FFFFFF" opacity="0.8" />
          </g>
        </g>
      )}

      {/* Tiny glistening drop on rim once emptied */}
      {!showWater && <circle cx="53" cy="27" r="1.4" fill="#7DD3FC" opacity="0.85" />}

      {/* Rising dissipating water droplets */}
      {draining && (
        <g>
          {splashDrops.map((d, idx) => (
            <circle
              key={idx}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill="#7DD3FC"
              stroke="#FFFFFF"
              strokeWidth="0.9"
              className="hen-water-dissipate"
              style={
                {
                  '--dx': d.dx,
                  animationDelay: d.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </g>
      )}

      {/* Handle rivets */}
      <circle cx="19.5" cy="24.5" r="2.1" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
      <circle cx="64.5" cy="24.5" r="2.1" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
    </svg>
  );
};

const CowBrushPropSvg: React.FC<{
  uid: string;
  clean: boolean;
  className?: string;
}> = ({ uid, clean, className }) => (
  <svg
    viewBox="0 0 84 58"
    className={className || 'w-[70px] h-[48px] drop-shadow-sm overflow-visible'}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`cow-brush-wood-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#D98A46" />
        <stop offset="55%" stopColor="#A65E24" />
        <stop offset="100%" stopColor="#6E3B12" />
      </linearGradient>
      <linearGradient id={`cow-brush-bristles-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FEF3C7" />
        <stop offset="100%" stopColor="#E6B86A" />
      </linearGradient>
    </defs>

    {/* Soft barn floor shadow */}
    <ellipse cx="42" cy="51" rx="27" ry="4.5" fill="rgba(43, 28, 14, 0.22)" />

    <g transform="rotate(-11 42 31)">
      {/* Soft golden bristles */}
      <path
        d="M17 31 L67 31 L65 45 C65 47 61 48 57 48 L27 48 C23 48 19 47 19 45 Z"
        fill={`url(#cow-brush-bristles-${uid})`}
        stroke="#9A6B2F"
        strokeWidth="1.5"
      />
      {[24, 29, 34, 39, 44, 49, 54, 59].map((x) => (
        <line key={x} x1={x} y1="32" x2={x} y2="47" stroke="#B47A32" strokeWidth="1.15" opacity="0.72" />
      ))}

      {/* Carved oak brush back */}
      <rect
        x="14"
        y="19"
        width="56"
        height="14"
        rx="7"
        fill={`url(#cow-brush-wood-${uid})`}
        stroke="#522B0D"
        strokeWidth="1.9"
      />
      <path
        d="M21 23.5 Q42 20.5 63 23.5"
        fill="none"
        stroke="rgba(255, 236, 204, 0.45)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Red-barn canvas hand strap */}
      <path d="M28 19 C31 8.5 53 8.5 56 19" fill="none" stroke="#B91C1C" strokeWidth="4.4" strokeLinecap="round" />
      <path
        d="M28 19 C31 8.5 53 8.5 56 19"
        fill="none"
        stroke="#FCA5A5"
        strokeWidth="1.1"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
    </g>

    {/* Twinkling clean stars beside brush once cow is clean */}
    {clean && (
      <g>
        <path
          d="M68 8 Q69.3 13 74.5 14.3 Q69.3 15.6 68 20.6 Q66.7 15.6 61.5 14.3 Q66.7 13 68 8 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.75"
          className="sparkle-twinkle"
        />
        <path
          d="M15 10 Q15.9 13.4 19.3 14.3 Q15.9 15.2 15 18.6 Q14.1 15.2 10.7 14.3 Q14.1 13.4 15 10 Z"
          fill="#FFFFFF"
          stroke="#F59E0B"
          strokeWidth="0.65"
          className="sparkle-twinkle"
          style={{ animationDelay: '0.6s' }}
        />
      </g>
    )}
  </svg>
);

const PigClippersPropSvg: React.FC<{
  uid: string;
  done: boolean;
  active: boolean;
  className?: string;
}> = ({ uid, done, active, className }) => (
  <svg
    viewBox="0 0 84 58"
    className={className || 'w-[70px] h-[48px] drop-shadow-sm overflow-visible'}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`pig-clippers-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F472B6" />
        <stop offset="55%" stopColor="#DB2777" />
        <stop offset="100%" stopColor="#9D174D" />
      </linearGradient>
      <linearGradient id={`pig-clippers-blade-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>

    {/* Soft barn floor shadow */}
    <ellipse cx="42" cy="51" rx="22" ry="4.5" fill="rgba(43, 28, 14, 0.22)" />

    <g transform="translate(42, 30) rotate(-26) translate(-42, -30)">
      {/* Steel clipper teeth */}
      <g>
        {[31, 35, 39, 43, 47, 51, 55].map((tx) => (
          <line
            key={tx}
            x1={tx}
            y1="14"
            x2={tx}
            y2="7.5"
            stroke="#475569"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        ))}
        <rect
          x="28"
          y="13"
          width="28"
          height="8"
          rx="2"
          fill={`url(#pig-clippers-blade-${uid})`}
          stroke="#334155"
          strokeWidth="1.5"
        />
      </g>

      {/* Ergonomic pink barn clippers body */}
      <rect
        x="30"
        y="20"
        width="24"
        height="30"
        rx="7.5"
        fill={`url(#pig-clippers-body-${uid})`}
        stroke="#701A3E"
        strokeWidth="1.9"
      />
      {/* Rubber grip pad */}
      <rect x="35" y="25" width="14" height="12" rx="3.5" fill="#831843" opacity="0.85" />
      {/* Power button / indicator */}
      <circle
        cx="42"
        cy="43"
        r="3"
        fill={active ? '#FDE047' : '#FBCFE8'}
        stroke="#701A3E"
        strokeWidth="1"
      />
    </g>

    {/* Celebration sparkles when bristles are trimmed */}
    {done && (
      <g>
        <path
          d="M67 9 Q68.3 13.8 73.3 15.1 Q68.3 16.4 67 21.2 Q65.7 16.4 60.7 15.1 Q65.7 13.8 67 9 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.75"
          className="sparkle-twinkle"
        />
        <path
          d="M17 12 Q17.9 15.2 21.1 16.1 Q17.9 17 17 20.2 Q16.1 17 12.9 16.1 Q16.1 15.2 17 12 Z"
          fill="#FFFFFF"
          stroke="#F59E0B"
          strokeWidth="0.65"
          className="sparkle-twinkle"
          style={{ animationDelay: '0.5s' }}
        />
      </g>
    )}
  </svg>
);

const WorkbenchBristleBasketSvg: React.FC<{
  count: number;
  className?: string;
}> = ({ count, className }) => {
  const visibleBundles = Math.min(5, Math.max(0, count));
  const bundleSlots = [
    { x: 32, y: 31, rot: -14 },
    { x: 54, y: 28, rot: 4 },
    { x: 75, y: 31, rot: 15 },
    { x: 43, y: 22, rot: -7 },
    { x: 65, y: 22, rot: 9 },
  ];

  return (
    <svg
      viewBox="0 0 108 78"
      className={className || 'w-[96px] h-[70px] drop-shadow-sm overflow-visible'}
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <ellipse cx="54" cy="72" rx="34" ry="5" fill="rgba(43, 28, 14, 0.2)" />

      {/* Back basket rim & dark woven interior */}
      <ellipse cx="54" cy="34" rx="37" ry="10.5" fill="#5D3512" stroke="#7A4C1E" strokeWidth="2.2" />

      {/* Empty guide tuft outline when 0 bristles */}
      {visibleBundles === 0 && (
        <g opacity="0.55">
          <circle
            cx="54"
            cy="29"
            r="11"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.6"
            strokeDasharray="3.5 3"
          />
          <line x1="49" y1="32" x2="59" y2="25" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* Plump bundled pig bristles peeking out of the basket */}
      {bundleSlots.slice(0, visibleBundles).map((slot, idx) => (
        <g key={idx} transform={`translate(${slot.x}, ${slot.y}) rotate(${slot.rot})`}>
          <ellipse cx="0" cy="0" rx="13" ry="11" fill="#F3D8B1" stroke="#8C5A2B" strokeWidth="1.7" />
          <line x1="-6" y1="4" x2="-8" y2="-7" stroke="#8C5A2B" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="0" y1="5" x2="0" y2="-8" stroke="#7A4C1E" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="6" y1="4" x2="8" y2="-7" stroke="#8C5A2B" strokeWidth="1.8" strokeLinecap="round" />
          {/* Twine tie */}
          <path d="M-8 1 Q0 4 8 1" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}

      {/* Front woven basket body */}
      <path
        d="M17 34 L91 34 L82 68 Q54 75 26 68 Z"
        fill="#C48844"
        stroke="#7A4C1E"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M20 46 Q54 51 88 46" fill="none" stroke="#9B662D" strokeWidth="2" />
      <path d="M23 57 Q54 62 85 57" fill="none" stroke="#9B662D" strokeWidth="2" />
      {[34, 47, 61, 74].map((wx) => (
        <line key={wx} x1={wx} y1="36" x2={wx + (wx < 54 ? 2 : -2)} y2="69" stroke="#9B662D" strokeWidth="1.6" opacity="0.65" />
      ))}

      {/* Front woven basket rim */}
      <path
        d="M15 33 Q54 41 93 33 L91 39 Q54 47 17 39 Z"
        fill="#AE7232"
        stroke="#7A4C1E"
        strokeWidth="1.8"
      />
    </svg>
  );
};

const WorkbenchBrushBasketSvg: React.FC<{
  count: number;
  justCrafted: boolean;
  className?: string;
}> = ({ count, justCrafted, className }) => {
  const visibleBrushes = Math.min(5, Math.max(0, count));
  const brushSlots = [
    { x: 33, y: 24, rot: -22 },
    { x: 54, y: 21, rot: -4 },
    { x: 74, y: 24, rot: 18 },
    { x: 43, y: 17, rot: -12 },
    { x: 64, y: 18, rot: 11 },
  ];

  return (
    <svg
      viewBox="0 0 108 78"
      className={className || 'w-[96px] h-[70px] drop-shadow-sm overflow-visible'}
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <ellipse cx="54" cy="72" rx="34" ry="5" fill="rgba(43, 28, 14, 0.2)" />

      {/* Back basket rim & dark woven interior */}
      <ellipse cx="54" cy="34" rx="37" ry="10.5" fill="#4B2B10" stroke="#7A4C1E" strokeWidth="2.2" />

      {/* Empty guide brush outline when 0 brushes */}
      {visibleBrushes === 0 && (
        <g opacity="0.58" transform="translate(54, 27) rotate(-10)">
          <rect
            x="-13"
            y="-7"
            width="26"
            height="12"
            rx="5"
            fill="none"
            stroke="#86EFAC"
            strokeWidth="1.6"
            strokeDasharray="3.5 3"
          />
        </g>
      )}

      {/* Handmade wooden Horse Brushes sticking cheerfully out of the basket */}
      {brushSlots.slice(0, visibleBrushes).map((slot, idx) => (
        <g key={idx} transform={`translate(${slot.x}, ${slot.y}) rotate(${slot.rot})`}>
          {/* Golden pig-bristle cushion */}
          <rect x="-13" y="2" width="26" height="10" rx="2" fill="#FEF3C7" stroke="#9A6B2F" strokeWidth="1.3" />
          {[-8, -3, 2, 7].map((bx) => (
            <line key={bx} x1={bx} y1="3" x2={bx} y2="11" stroke="#B47A32" strokeWidth="1.1" opacity="0.75" />
          ))}
          {/* Carved oak wood brush back */}
          <rect x="-15" y="-6" width="30" height="9.5" rx="4.5" fill="#A65E24" stroke="#522B0D" strokeWidth="1.5" />
          {/* Red-barn canvas hand strap */}
          <path d="M-8 -6 C-6 -13 6 -13 8 -6" fill="none" stroke="#B91C1C" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      ))}

      {/* Front woven basket body */}
      <path
        d="M17 34 L91 34 L82 68 Q54 75 26 68 Z"
        fill="#C48844"
        stroke="#7A4C1E"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Cozy greenmeadow ribbon band so kids can tell the Brush Basket apart at a glance */}
      <path d="M21 49 Q54 55 87 49 L85 57 Q54 63 23 57 Z" fill="#2D5A27" stroke="#1B3A18" strokeWidth="1.2" />
      <path d="M20 44 Q54 49 88 44" fill="none" stroke="#9B662D" strokeWidth="1.8" />
      {[34, 47, 61, 74].map((wx) => (
        <line key={wx} x1={wx} y1="36" x2={wx + (wx < 54 ? 2 : -2)} y2="69" stroke="#9B662D" strokeWidth="1.5" opacity="0.55" />
      ))}

      {/* Front woven basket rim */}
      <path
        d="M15 33 Q54 41 93 33 L91 39 Q54 47 17 39 Z"
        fill="#AE7232"
        stroke="#7A4C1E"
        strokeWidth="1.8"
      />

      {/* Sparkle burst when a new Horse Brush lands in the basket */}
      {(justCrafted || visibleBrushes > 0) && (
        <g>
          <SparkleStar
            x={21}
            y={14}
            size={justCrafted ? 9 : 6.5}
            fill="#FEF08A"
            stroke="#F59E0B"
            className={justCrafted ? 'sparkle-burst' : 'sparkle-twinkle'}
          />
          <SparkleStar
            x={87}
            y={12}
            size={justCrafted ? 10 : 7}
            fill="#FFFFFF"
            stroke="#F59E0B"
            className={justCrafted ? 'sparkle-burst' : 'sparkle-twinkle'}
            delay="0.4s"
          />
          {justCrafted && (
            <SparkleStar
              x={54}
              y={5}
              size={11}
              fill="#FDE047"
              stroke="#FFFFFF"
              className="sparkle-burst"
              delay="0.1s"
            />
          )}
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 1. COW & GOAT INTERACTIVE BARN STATION: Place Bucket Underneath -> Swipe Milk
 * ========================================================================== */
const MilkingBarnStation: React.FC<{
  species: 'cows' | 'goats';
  animalIndex: number;
  animalName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyDoneToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  isBrushing?: boolean;
  health: number;
  barnQty: number;
  isRichBonus: boolean;
  nextReadyIndex: number | null;
  nextReadyName: string | null;
  onComplete: (idx: number) => void;
  onSwitchAnimal: (idx: number) => void;
  onGoToMarket: () => void;
  careControls?: React.ReactNode;
}> = ({
  species,
  animalIndex,
  animalName,
  totalAnimals,
  animalNames,
  alreadyDoneToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  isBrushing = false,
  health,
  barnQty,
  isRichBonus,
  nextReadyIndex,
  nextReadyName,
  onComplete,
  onSwitchAnimal,
  onGoToMarket,
  careControls,
}) => {
  const [bucketPlaced, setBucketPlaced] = useState(alreadyDoneToday);
  const [draggingBucket, setDraggingBucket] = useState(false);
  const [bucketPos, setBucketPos] = useState<{ x: number; y: number }>(() =>
    alreadyDoneToday ? { x: 186, y: 198 } : { x: 56, y: 198 }
  );
  const [pulls, setPulls] = useState(alreadyDoneToday ? TOTAL_MILK_PULLS : 0);
  const [dragOffset, setDragOffset] = useState(0);
  const [streaming, setStreaming] = useState(false);
  const [completed, setCompleted] = useState(alreadyDoneToday);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const swipeStartYRef = useRef<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const pulledThisSwipeRef = useRef(false);
  const bucketTapStartRef = useRef<{ x: number; y: number } | null>(null);
  const latestBucketPosRef = useRef<{ x: number; y: number }>(
    alreadyDoneToday ? { x: 186, y: 198 } : { x: 56, y: 198 }
  );
  const bucketPlacedRef = useRef(alreadyDoneToday);
  const completedRef = useRef(alreadyDoneToday);
  const pullsRef = useRef(alreadyDoneToday ? TOTAL_MILK_PULLS : 0);
  const streamTimerRef = useRef<number | null>(null);

  const targetX = 186;
  const targetY = 198;

  useEffect(() => {
    const startPos = alreadyDoneToday ? { x: targetX, y: targetY } : { x: 56, y: 198 };
    bucketPlacedRef.current = alreadyDoneToday;
    completedRef.current = alreadyDoneToday;
    setBucketPlaced(alreadyDoneToday);
    setDraggingBucket(false);
    setBucketPos(startPos);
    latestBucketPosRef.current = startPos;
    const initPulls = alreadyDoneToday ? TOTAL_MILK_PULLS : 0;
    pullsRef.current = initPulls;
    setPulls(initPulls);
    setDragOffset(0);
    setStreaming(false);
    setCompleted(alreadyDoneToday);
    swipeStartYRef.current = null;
    swipeStartXRef.current = null;
    pulledThisSwipeRef.current = false;
    bucketTapStartRef.current = null;
  }, [species, animalIndex, alreadyDoneToday]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
    };
  }, []);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 56, y: 198 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 248;
    return { x, y };
  };

  const snapBucketUnderneath = (silent = false) => {
    if (bucketPlacedRef.current) return;
    bucketPlacedRef.current = true;
    setBucketPlaced(true);
    setDraggingBucket(false);
    const snapped = { x: targetX, y: targetY };
    latestBucketPosRef.current = snapped;
    setBucketPos(snapped);
    bucketTapStartRef.current = null;
    if (!silent) {
      farmAudio.playSfx('click');
    }
  };

  const triggerMilkPull = (autoPlaceBucket = false) => {
    if (completedRef.current || pullsRef.current >= TOTAL_MILK_PULLS) return;
    if (!bucketPlacedRef.current) {
      if (!autoPlaceBucket) return;
      snapBucketUnderneath(true);
    }
    farmAudio.playSfx('milk');
    setStreaming(true);
    if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
    streamTimerRef.current = window.setTimeout(() => setStreaming(false), 380);

    const next = Math.min(TOTAL_MILK_PULLS, pullsRef.current + 1);
    pullsRef.current = next;
    setPulls(next);
    if (next >= TOTAL_MILK_PULLS) {
      completedRef.current = true;
      setCompleted(true);
      onComplete(animalIndex);
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (completedRef.current) return;
    const pt = toSvgCoords(e.clientX, e.clientY);

    if (!bucketPlacedRef.current) {
      // Grab bucket if near starting position, tap target ring, or swipe/tap udder directly to place bucket
      const distBucket = Math.hypot(pt.x - latestBucketPosRef.current.x, pt.y - latestBucketPosRef.current.y);
      const distTarget = Math.hypot(pt.x - targetX, pt.y - targetY);
      const distUdder = Math.hypot(pt.x - targetX, pt.y - 130);
      if (distBucket <= 56) {
        setDraggingBucket(true);
        bucketTapStartRef.current = pt;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors on synthetic touch/mouse events
        }
        return;
      }
      if (distTarget <= 68) {
        snapBucketUnderneath();
        return;
      }
      if (distUdder <= 56) {
        snapBucketUnderneath();
        swipeStartYRef.current = e.clientY;
        swipeStartXRef.current = e.clientX;
        pulledThisSwipeRef.current = false;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
        return;
      }
      return;
    }

    // Bucket is already under the cow/goat — start downward milking swipe (or direct tap)!
    swipeStartYRef.current = e.clientY;
    swipeStartXRef.current = e.clientX;
    pulledThisSwipeRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (completedRef.current) return;
    if (draggingBucket && !bucketPlacedRef.current) {
      const pt = toSvgCoords(e.clientX, e.clientY);
      const clampedX = Math.max(38, Math.min(310, pt.x));
      const clampedY = Math.max(150, Math.min(220, pt.y));
      const nextPos = { x: clampedX, y: clampedY };
      latestBucketPosRef.current = nextPos;
      setBucketPos(nextPos);
      if (Math.hypot(clampedX - targetX, clampedY - targetY) <= 52) {
        snapBucketUnderneath();
      }
      return;
    }

    if (bucketPlacedRef.current && swipeStartYRef.current !== null && !pulledThisSwipeRef.current) {
      const dy = e.clientY - swipeStartYRef.current;
      if (dy > 0) {
        setDragOffset(Math.min(44, dy));
        if (dy >= 22) {
          pulledThisSwipeRef.current = true;
          setDragOffset(0);
          triggerMilkPull(true);
        }
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingBucket && !bucketPlacedRef.current) {
      const pt = toSvgCoords(e.clientX, e.clientY);
      const movedDist = bucketTapStartRef.current
        ? Math.hypot(pt.x - bucketTapStartRef.current.x, pt.y - bucketTapStartRef.current.y)
        : 999;
      const distToTarget = Math.hypot(latestBucketPosRef.current.x - targetX, latestBucketPosRef.current.y - targetY);
      // Either dragged close to target OR tapped the bucket directly!
      if (distToTarget <= 76 || movedDist <= 14) {
        snapBucketUnderneath();
      } else {
        const home = { x: 56, y: 198 };
        latestBucketPosRef.current = home;
        setBucketPos(home);
      }
      setDraggingBucket(false);
      bucketTapStartRef.current = null;
    } else if (bucketPlacedRef.current && !completedRef.current && swipeStartYRef.current !== null && !pulledThisSwipeRef.current) {
      // Allow a simple tap on the cow/udder to also milk!
      const dx = swipeStartXRef.current !== null ? Math.abs(e.clientX - swipeStartXRef.current) : 0;
      const dy = Math.abs(e.clientY - swipeStartYRef.current);
      if (dx <= 14 && dy <= 14) {
        triggerMilkPull(true);
      }
    }
    swipeStartYRef.current = null;
    swipeStartXRef.current = null;
    pulledThisSwipeRef.current = false;
    setDragOffset(0);
  };

  const handleStagePointerCancel = () => {
    if (draggingBucket && !bucketPlacedRef.current) {
      const home = { x: 56, y: 198 };
      latestBucketPosRef.current = home;
      setBucketPos(home);
      setDraggingBucket(false);
      bucketTapStartRef.current = null;
    }
    swipeStartYRef.current = null;
    swipeStartXRef.current = null;
    pulledThisSwipeRef.current = false;
    setDragOffset(0);
  };

  const fillPct = Math.min(100, Math.round((pulls / TOTAL_MILK_PULLS) * 100));
  const isCow = species === 'cows';
  const isAltCoat = animalIndex % 2 === 1;
  const milkLabel = isCow ? 'Fresh Cow Milk' : 'Fresh Goat Milk';
  const unitWord = isCow ? (isRichBonus ? 'Jugs' : 'Jug') : isRichBonus ? 'Bottles' : 'Bottle';

  // Live cow status summary & toggle targets for the banner below Feed / Water / Clean
  const cowNeeds: string[] = [];
  if (!isFed) cowNeeds.push('food');
  if (!isWatered) cowNeeds.push('water');
  if (!isClean) cowNeeds.push('cleaning');

  const cowDone: string[] = [];
  if (isFed) cowDone.push('fed');
  if (isWatered) cowDone.push('watered');
  if (isClean) cowDone.push('sparkling clean');

  const cowHeadline = completed
    ? `${animalName} Milked! (+${isRichBonus ? 2 : 1} ${unitWord} in Barn)`
    : bucketPlaced
    ? `Milking ${animalName} (${fillPct}% full)`
    : `${animalName} is ready to be milked`;

  const cowDetail =
    cowNeeds.length === 0
      ? completed && nextReadyName
        ? `Fed, watered, and sparkling clean · ${health}% health. Tap Next whenever you're ready!`
        : `Fed, watered, and sparkling clean · ${health}% health.`
      : cowDone.length > 0
      ? `${cowDone.map((item, idx) => (idx === 0 ? item[0].toUpperCase() + item.slice(1) : item)).join(', ')} · Still needs ${cowNeeds.join(' & ')} (${health}% health).`
      : `Needs ${cowNeeds.join(', ')} today · ${health}% health.`;

  const prevAnimalIndex = totalAnimals > 1 ? (animalIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (animalIndex + 1) % totalAnimals : null;
  const animalSingular = isCow ? 'Cow' : 'Goat';
  const animalPlural = isCow ? 'Cows' : 'Goats';
  const animalSfx = isCow ? 'cow' : 'goat';
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `${animalSingular} #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `${animalSingular} #${nextAnimalIndex + 1}` : null;

  return (
    <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/58 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-md space-y-3">
      {/* Compact title strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/76 border border-[#D8C5A0]/70 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0284C7] text-white text-xs font-bold shrink-0">
            {completed ? '✓' : bucketPlaced ? '2' : '1'}
          </span>
          <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight truncate">
            {completed
              ? `${animalName}'s milk bucket is full!`
              : !bucketPlaced
              ? `Place Milk Bucket for ${animalName}`
              : `Milk ${animalName}`}
          </div>
        </div>
        <div className="text-xs font-bold font-[var(--font-mono)] text-[#0369A1] tabular-nums shrink-0">
          Bucket: {fillPct}%
        </div>
      </div>

      {/* Interactive Barn Stall Stage — translucent so the scenic barn interior shines through */}
      <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/18 p-2 sm:p-3 overflow-hidden">
        <div className="relative w-full max-w-[440px] mx-auto">
          <svg
            ref={svgRef}
            viewBox="0 0 360 248"
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerCancel}
            className="w-full block select-none touch-none cursor-grab active:cursor-grabbing drop-shadow-[0_4px_10px_rgba(32,20,8,0.22)]"
            role="img"
            aria-label={`Interactive milking station for ${animalName}`}
          >
          {/* Sheer wooden stall outline & translucent straw floor so real barn backdrop shines through */}
          <rect x="8" y="8" width="344" height="154" rx="12" fill="#FFF8E8" fillOpacity="0.16" stroke="#C9AA79" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="8" y1="62" x2="352" y2="62" stroke="#D5BC91" strokeOpacity="0.35" strokeWidth="1.5" />
          <rect x="8" y="162" width="344" height="78" rx="10" fill="#E6CA8F" fillOpacity="0.46" stroke="#BA995D" strokeOpacity="0.5" strokeWidth="1.5" />
          {/* Golden straw wisps */}
          <g stroke="#B88E41" strokeWidth="2" strokeLinecap="round" opacity="0.55">
            <line x1="24" y1="226" x2="54" y2="220" />
            <line x1="112" y1="230" x2="148" y2="225" />
            <line x1="252" y1="228" x2="294" y2="222" />
            <line x1="305" y1="212" x2="338" y2="216" />
          </g>

          {isCow ? (
            /* Friendly Illustrated Dairy Cow (Holstein or Jersey) */
            <g>
              {/* Legs */}
              <rect x="114" y="116" width="15" height="66" rx="6" fill={isAltCoat ? '#B57B3E' : '#EAE6DD'} stroke="#475569" strokeWidth="2" />
              <rect x="246" y="116" width="15" height="66" rx="6" fill={isAltCoat ? '#B57B3E' : '#EAE6DD'} stroke="#475569" strokeWidth="2" />
              <rect x="112" y="176" width="19" height="8" rx="3" fill="#292524" />
              <rect x="244" y="176" width="19" height="8" rx="3" fill="#292524" />
              {/* Swishing tail */}
              <path d="M276 82 Q302 106 294 142" fill="none" stroke={isAltCoat ? '#6B421C' : '#334155'} strokeWidth="3.5" strokeLinecap="round" />
              <ellipse cx="293" cy="147" rx="5" ry="9" fill={isAltCoat ? '#5C3515' : '#1E293B'} />
              {/* Torso */}
              <ellipse
                cx="190"
                cy="86"
                rx="88"
                ry="44"
                fill={isAltCoat ? '#C88E4F' : '#FAF8F3'}
                stroke={isAltCoat ? '#6B421C' : '#334155'}
                strokeWidth="2.5"
              />
              {!isAltCoat && (
                <g fill="#1E293B">
                  <ellipse cx="152" cy="74" rx="22" ry="15" transform="rotate(-12 152 74)" />
                  <ellipse cx="222" cy="84" rx="19" ry="14" transform="rotate(14 222 84)" />
                </g>
              )}
              {/* Cow Head */}
              <g transform="translate(88, 60)">
                <ellipse cx="0" cy="0" rx="27" ry="21" fill={isAltCoat ? '#C88E4F' : '#FAF8F3'} stroke={isAltCoat ? '#6B421C' : '#334155'} strokeWidth="2.2" />
                <ellipse cx="-21" cy="-12" rx="11" ry="5.5" transform="rotate(-25 -21 -12)" fill={isAltCoat ? '#945F2B' : '#1E293B'} />
                <ellipse cx="19" cy="-12" rx="11" ry="5.5" transform="rotate(25 19 -12)" fill={isAltCoat ? '#945F2B' : '#1E293B'} />
                <ellipse cx="0" cy="10" rx="19" ry="11.5" fill={isAltCoat ? '#875428' : '#F8C7D4'} />
                <circle cx="-8" cy="-4" r="2.7" fill="#1C1917" />
                <circle cx="8" cy="-4" r="2.7" fill="#1C1917" />
                <circle cx="-6" cy="10" r="1.8" fill="#4A2E1B" />
                <circle cx="6" cy="10" r="1.8" fill="#4A2E1B" />
                {completed && (
                  <path d="M-7 16 Q0 22 7 16" stroke="#4A2E1B" strokeWidth="2" fill="none" strokeLinecap="round" />
                )}
              </g>
            </g>
          ) : (
            /* Friendly Illustrated Dairy Goat standing on wooden barn milking stand */
            <g>
              {/* Raised wooden goat milking bench */}
              <rect x="106" y="168" width="166" height="12" rx="4" fill="#A67442" stroke="#6B4420" strokeWidth="2" />
              <rect x="114" y="180" width="10" height="34" fill="#8C5D30" />
              <rect x="254" y="180" width="10" height="34" fill="#8C5D30" />
              {/* Goat legs */}
              <rect x="134" y="118" width="10" height="50" rx="4" fill="#F8F3E8" stroke="#5C4430" strokeWidth="2" />
              <rect x="228" y="118" width="10" height="50" rx="4" fill="#F8F3E8" stroke="#5C4430" strokeWidth="2" />
              <rect x="133" y="162" width="12" height="6" rx="2" fill="#292524" />
              <rect x="227" y="162" width="12" height="6" rx="2" fill="#292524" />
              {/* Perky goat tail */}
              <ellipse cx="256" cy="84" rx="7" ry="13" transform="rotate(28 256 84)" fill={isAltCoat ? '#C48041' : '#EFE7D6'} stroke="#5C4430" strokeWidth="1.8" />
              {/* Goat torso */}
              <ellipse
                cx="188"
                cy="96"
                rx="64"
                ry="32"
                fill="#FAF6EC"
                stroke="#5C4430"
                strokeWidth="2.3"
              />
              {isAltCoat && (
                <ellipse cx="176" cy="92" rx="24" ry="18" fill="#C48041" opacity="0.9" />
              )}
              {/* Goat neck & head with curved horns and chin beard */}
              <path d="M132 88 L108 58 L128 52 L146 80 Z" fill={isAltCoat ? '#C48041' : '#FAF6EC'} stroke="#5C4430" strokeWidth="2" />
              <g transform="translate(104, 54)">
                {/* Curved horns */}
                <path d="M2 -14 Q12 -32 24 -26" fill="none" stroke="#785A3D" strokeWidth="4.2" strokeLinecap="round" />
                <path d="M-4 -14 Q4 -30 14 -28" fill="none" stroke="#8C6D4F" strokeWidth="3.5" strokeLinecap="round" />
                {/* Head */}
                <ellipse cx="-2" cy="0" rx="22" ry="14" transform="rotate(-14 -2 0)" fill={isAltCoat ? '#C48041' : '#FAF6EC'} stroke="#5C4430" strokeWidth="2.1" />
                {/* Ear */}
                <ellipse cx="14" cy="-6" rx="11" ry="4.5" transform="rotate(18 14 -6)" fill={isAltCoat ? '#9E6128' : '#E8DCC6'} stroke="#5C4430" strokeWidth="1.6" />
                {/* Cute chin beard */}
                <path d="M-16 10 L-22 24 L-8 14 Z" fill="#E6D9C2" stroke="#5C4430" strokeWidth="1.4" />
                {/* Eye & smile */}
                <circle cx="-6" cy="-4" r="2.5" fill="#1C1917" />
                <circle cx="-5.2" cy="-4.8" r="0.8" fill="#FFFFFF" />
                {completed && (
                  <path d="M-18 6 Q-12 11 -6 6" stroke="#4A2E1B" strokeWidth="2" fill="none" strokeLinecap="round" />
                )}
              </g>
            </g>
          )}

          {/* Dirty mud splashes or sparkling clean gleam on cow/goat */}
          <AnimalCleanlinessLayer
            species={species}
            isClean={isClean}
            justCleaned={justCleaned}
          />

          {/* Soft pink udder — moves gently during downward swipes */}
          <g transform={`translate(${targetX}, ${126 + dragOffset * 0.16})`}>
            <ellipse cx="0" cy="0" rx={isCow ? 25 : 20} ry={isCow ? 13 : 11} fill="#F9C5D1" stroke="#D98BA0" strokeWidth="2" />
            <rect x="-10" y="8" width="6.5" height={13 + dragOffset * 0.14} rx="3.2" fill="#F4A9BC" stroke="#D98BA0" strokeWidth="1.4" />
            <rect x="4" y="8" width="6.5" height={13 + dragOffset * 0.14} rx="3.2" fill="#F4A9BC" stroke="#D98BA0" strokeWidth="1.4" />
          </g>

          {/* Step 1 Target Drop Zone underneath cow/goat */}
          {!bucketPlaced && (
            <g>
              <ellipse
                cx={targetX}
                cy={targetY + 18}
                rx="46"
                ry="15"
                fill="rgba(250, 204, 21, 0.24)"
                stroke="#D97706"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <text
                x={targetX}
                y={targetY + 22}
                textAnchor="middle"
                fill="#78350F"
                fontSize="11"
                fontWeight="700"
              >
                Place Bucket Here
              </text>
              {/* Curved dashed guide arrow from bucket to target */}
              <path
                d="M94 196 Q126 174 146 192"
                fill="none"
                stroke="#D97706"
                strokeWidth="2.4"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Creamy Milk Streams pouring directly into placed bucket! */}
          {bucketPlaced && (streaming || dragOffset > 10) && !completed && (
            <g>
              <line x1={targetX - 7} y1="145" x2={targetX - 5} y2="178" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <line x1={targetX + 7} y1="145" x2={targetX + 5} y2="178" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx={targetX - 11} cy="168" r="2.8" fill="#FFFFFF" />
              <circle cx={targetX + 11} cy="166" r="2.6" fill="#FFFFFF" />
            </g>
          )}

          {/* Draggable / Placed Shiny Steel Milk Bucket */}
          <g
            transform={`translate(${bucketPos.x - 32}, ${bucketPos.y - 34})`}
            style={{
              transition: draggingBucket ? 'none' : 'transform 220ms ease-out',
            }}
          >
            {/* Soft shadow under bucket */}
            <ellipse cx="32" cy="66" rx="26" ry="6" fill="rgba(43, 36, 26, 0.22)" />
            {/* Bucket handle */}
            <path d="M5 14 Q32 -12 59 14" fill="none" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
            {/* Bucket body */}
            <path d="M6 14 L58 14 L52 64 L12 64 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.3" strokeLinejoin="round" />
            <clipPath id={`bucketClip-${species}-${animalIndex}`}>
              <path d="M8 16 L56 16 L50 62 L14 62 Z" />
            </clipPath>
            <g clipPath={`url(#bucketClip-${species}-${animalIndex})`}>
              <rect
                x="4"
                y={62 - (fillPct / 100) * 44}
                width="56"
                height={(fillPct / 100) * 46 + 4}
                fill="#FFFFFF"
                style={{ transition: 'y 220ms ease-out, height 220ms ease-out' }}
              />
              {fillPct > 0 && (
                <ellipse
                  cx="32"
                  cy={62 - (fillPct / 100) * 44}
                  rx="24"
                  ry="4"
                  fill="#EFF6FF"
                  style={{ transition: 'cy 220ms ease-out' }}
                />
              )}
            </g>
            {/* Rim */}
            <ellipse cx="32" cy="14" rx="26" ry="5.5" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            {fillPct >= 95 && <ellipse cx="32" cy="14" rx="22" ry="3.5" fill="#FFFFFF" />}
          </g>
          </svg>

          {/* Animated Sweeping Brush directly across the cow/goat body (never over the milk pail) */}
          {isBrushing && (
            <div
              className={`pointer-events-none absolute left-[26%] right-[18%] z-20 flex items-center justify-center ${
                isCow ? 'top-[16%] h-[36%]' : 'top-[20%] h-[34%]'
              }`}
            >
              <div className="hen-brush-sweep">
                <CowBrushPropSvg
                  uid={`sweep-${species}-${animalIndex}`}
                  clean
                  className="w-24 sm:w-28 h-16 sm:h-20 drop-shadow-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Feed, Water & Clean buttons directly under the animal */}
        {careControls && <div className="mt-2.5">{careControls}</div>}

        {/* One-click milking button(s) directly under Feed, Water, Clean */}
        {!completed && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
            {!bucketPlaced ? (
              <button
                type="button"
                onClick={() => snapBucketUnderneath()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-95 text-xs sm:text-sm font-extrabold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer transition-transform"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Place Bucket Under {animalName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => triggerMilkPull(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/95 hover:bg-[#F0F9FF] active:scale-95 border border-[#7DD3FC] text-xs font-bold text-[#0369A1] inline-flex items-center gap-1.5 cursor-pointer transition-transform"
              >
                <ArrowDown className="w-4 h-4 animate-bounce shrink-0" />
                <span>Swipe Down Above ({pulls}/{TOTAL_MILK_PULLS})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerMilkPull(true)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-95 text-xs sm:text-sm font-extrabold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer transition-transform"
            >
              <Droplets className="w-4 h-4 shrink-0" />
              <span>
                {pulls > 0
                  ? `Milk ${animalName} (+25% · ${pulls}/${TOTAL_MILK_PULLS})`
                  : `Milk ${animalName} (+25%)`}
              </span>
            </button>
          </div>
        )}

        {/* Notification directly below milking buttons */}
        <div className="mt-2 flex justify-center">
          {!completed ? (
            <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/82 border border-[#D8C5A0]/70 rounded-lg px-3 py-1.5">
              {!bucketPlaced
                ? `Drag the shiny bucket onto the glowing spot under ${animalName}, or tap Place Bucket above.`
                : `Swipe down ${TOTAL_MILK_PULLS - pulls} more ${
                    TOTAL_MILK_PULLS - pulls === 1 ? 'time' : 'times'
                  } (or tap Milk) to fill the bucket to 100%!`}
            </p>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {cowNeeds.length > 0
                  ? `${milkLabel} (+${isRichBonus ? 2 : 1} ${unitWord}) stored in Barn! Take your time finishing care above.`
                  : nextReadyName
                  ? `${milkLabel} stored! Tap Next below whenever you're ready for ${nextReadyName}.`
                  : `${milkLabel} stored! All ${animalPlural.toLowerCase()} are happy for today.`}
              </span>
            </div>
          )}
        </div>

        {/* Live Status & Herd Toggle Banner — placed right below Feed, Water, Clean for Cows & Goats */}
        <div
          className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
            completed && cowNeeds.length === 0
              ? 'border-[#B7DFB0] bg-[#ECF8E9]'
              : completed
              ? 'border-[#B7DFB0] bg-[#F2FAF0]'
              : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {completed ? (
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  completed ? 'text-[#15803D]' : 'text-[#263A1F]'
                }`}
              >
                {cowHeadline}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                {cowDetail}
              </div>
            </div>
          </div>

          {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx(animalSfx, 0.92 + (prevAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(prevAnimalIndex);
                }}
                aria-label={`Previous ${animalSingular.toLowerCase()}: ${prevAnimalName}`}
                title={`Previous: ${prevAnimalName}`}
                className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                  <AnimalIcon type={species} variant={prevAnimalIndex} className="w-6 h-6" />
                </span>
                <span className="hidden sm:inline">{prevAnimalName}</span>
              </button>

              <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                {animalIndex + 1}/{totalAnimals}
              </span>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx(animalSfx, 0.92 + (nextAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(nextAnimalIndex);
                }}
                aria-label={`Next ${animalSingular.toLowerCase()}: ${nextAnimalName}`}
                className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                  <AnimalIcon type={species} variant={nextAnimalIndex} className="w-6 h-6" />
                </span>
                <span>Next: {nextAnimalName}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SHEEP INTERACTIVE SHEARING BARN: Swipe Wool Clippers to Shave Fleece!
 * ========================================================================== */
const WOOL_TUFTS = [
  { id: 0, cx: 138, cy: 90, r: 24 },
  { id: 1, cx: 172, cy: 82, r: 26 },
  { id: 2, cx: 208, cy: 86, r: 25 },
  { id: 3, cx: 146, cy: 118, r: 23 },
  { id: 4, cx: 184, cy: 118, r: 25 },
  { id: 5, cx: 218, cy: 114, r: 22 },
];

const ShearingBarnStation: React.FC<{
  sheepIndex: number;
  sheepName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyDoneToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  isBrushing?: boolean;
  health: number;
  barnQty: number;
  isLushBonus: boolean;
  nextReadyIndex: number | null;
  nextReadyName: string | null;
  onComplete: (idx: number) => void;
  onSwitchAnimal: (idx: number) => void;
  onGoToMarket: () => void;
  careControls?: React.ReactNode;
}> = ({
  sheepIndex,
  sheepName,
  totalAnimals,
  animalNames,
  alreadyDoneToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  isBrushing = false,
  health,
  isLushBonus,
  nextReadyName,
  onComplete,
  onSwitchAnimal,
  careControls,
}) => {
  const [shornTufts, setShornTufts] = useState<number[]>(alreadyDoneToday ? WOOL_TUFTS.map((t) => t.id) : []);
  const [completed, setCompleted] = useState(alreadyDoneToday);
  const [clipperPos, setClipperPos] = useState<{ x: number; y: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerActiveRef = useRef(false);
  const shornTuftsRef = useRef<number[]>(alreadyDoneToday ? WOOL_TUFTS.map((t) => t.id) : []);
  const completedRef = useRef(alreadyDoneToday);

  useEffect(() => {
    const initial = alreadyDoneToday ? WOOL_TUFTS.map((t) => t.id) : [];
    shornTuftsRef.current = initial;
    completedRef.current = alreadyDoneToday;
    setShornTufts(initial);
    setCompleted(alreadyDoneToday);
    setClipperPos(null);
    pointerActiveRef.current = false;
  }, [sheepIndex, alreadyDoneToday]);

  const shearTuftById = (tuftId: number) => {
    if (completedRef.current || shornTuftsRef.current.includes(tuftId)) return;
    farmAudio.playSfx('harvest');
    const next = [...shornTuftsRef.current, tuftId];
    shornTuftsRef.current = next;
    setShornTufts(next);
    if (next.length >= WOOL_TUFTS.length) {
      completedRef.current = true;
      setCompleted(true);
      onComplete(sheepIndex);
    }
  };

  const handleSwipeAt = (clientX: number, clientY: number) => {
    if (completedRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 240;
    setClipperPos({ x, y });

    WOOL_TUFTS.forEach((t) => {
      if (Math.hypot(x - t.cx, y - t.cy) <= t.r + 12) {
        shearTuftById(t.id);
      }
    });
  };

  const shearNextTuft = () => {
    const remaining = WOOL_TUFTS.find((t) => !shornTuftsRef.current.includes(t.id));
    if (remaining) {
      shearTuftById(remaining.id);
    }
  };

  const pct = Math.round((shornTufts.length / WOOL_TUFTS.length) * 100);

  // Live sheep status summary & toggle targets for the banner below Feed / Water / Clean
  const sheepNeeds: string[] = [];
  if (!isFed) sheepNeeds.push('food');
  if (!isWatered) sheepNeeds.push('water');
  if (!isClean) sheepNeeds.push('cleaning');

  const sheepDone: string[] = [];
  if (isFed) sheepDone.push('fed');
  if (isWatered) sheepDone.push('watered');
  if (isClean) sheepDone.push('sparkling clean');

  const sheepHeadline = completed
    ? `${sheepName} Shorn! (+${isLushBonus ? 2 : 1} ${isLushBonus ? 'Bundles' : 'Bundle'} of Wool in Barn)`
    : shornTufts.length > 0
    ? `Shearing ${sheepName} (${pct}% done)`
    : `${sheepName} is ready to be shorn`;

  const sheepDetail =
    sheepNeeds.length === 0
      ? completed && nextReadyName
        ? `Fed, watered, and sparkling clean · ${health}% health. Tap Next whenever you're ready!`
        : `Fed, watered, and sparkling clean · ${health}% health.`
      : sheepDone.length > 0
      ? `${sheepDone.map((item, idx) => (idx === 0 ? item[0].toUpperCase() + item.slice(1) : item)).join(', ')} · Still needs ${sheepNeeds.join(' & ')} (${health}% health).`
      : `Needs ${sheepNeeds.join(', ')} today · ${health}% health.`;

  const prevAnimalIndex = totalAnimals > 1 ? (sheepIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (sheepIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Sheep #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Sheep #${nextAnimalIndex + 1}` : null;

  return (
    <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/58 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/76 border border-[#D8C5A0]/70 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#7C3AED] text-white shrink-0">
            <Scissors className="w-4 h-4" />
          </span>
          <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight truncate">
            {completed ? `${sheepName} has a fresh cool haircut!` : `Shear ${sheepName}'s Fluffy Wool`}
          </div>
        </div>
        <div className="text-xs font-bold font-[var(--font-mono)] text-[#6D28D9] tabular-nums shrink-0">
          Wool Shorn: {pct}%
        </div>
      </div>

      <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/18 p-2 sm:p-3 overflow-hidden">
        <div className="relative w-full max-w-[440px] mx-auto">
          <svg
            ref={svgRef}
            viewBox="0 0 360 240"
            onPointerDown={(e) => {
              if (completedRef.current) return;
              pointerActiveRef.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore pointer capture errors on synthetic touch/mouse events
              }
              handleSwipeAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!pointerActiveRef.current || completedRef.current) return;
              handleSwipeAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              pointerActiveRef.current = false;
              setClipperPos(null);
            }}
            onPointerCancel={() => {
              pointerActiveRef.current = false;
              setClipperPos(null);
            }}
            className="w-full block select-none touch-none cursor-crosshair drop-shadow-[0_4px_10px_rgba(32,20,8,0.22)]"
            role="img"
            aria-label={`Interactive wool shearing station for ${sheepName}`}
          >
          {/* Sheer wooden fence & soft translucent straw floor so the real shearing barn scenery shines through */}
          <rect x="8" y="8" width="344" height="148" rx="12" fill="#FFF8E8" fillOpacity="0.14" stroke="#BA9C6D" strokeOpacity="0.45" strokeWidth="1.5" />
          <line x1="8" y1="68" x2="352" y2="68" stroke="#C9AA79" strokeOpacity="0.34" strokeWidth="5" />
          <line x1="8" y1="112" x2="352" y2="112" stroke="#C9AA79" strokeOpacity="0.34" strokeWidth="5" />
          <rect x="8" y="156" width="344" height="76" rx="10" fill="#E6CA8F" fillOpacity="0.46" stroke="#BA995D" strokeOpacity="0.5" strokeWidth="1.5" />

          {/* Sheep Legs */}
          <rect x="128" y="132" width="11" height="54" rx="5" fill="#473E35" />
          <rect x="150" y="136" width="11" height="50" rx="5" fill="#5A4F44" />
          <rect x="200" y="136" width="11" height="50" rx="5" fill="#5A4F44" />
          <rect x="218" y="132" width="11" height="54" rx="5" fill="#473E35" />

          {/* Neat freshly-shorn body underneath the fluffy tufts */}
          <ellipse cx="178" cy="106" rx="64" ry="38" fill="#EFE4CE" stroke="#A69378" strokeWidth="2.2" />

          {/* Sheep Head */}
          <g transform="translate(96, 98)">
            <ellipse cx="0" cy="0" rx="22" ry="16" fill="#E6DAC6" stroke="#6B5E4E" strokeWidth="2" />
            <ellipse cx="14" cy="-8" rx="12" ry="5" transform="rotate(24 14 -8)" fill="#C9B89F" stroke="#6B5E4E" strokeWidth="1.6" />
            <circle cx="8" cy="-14" r="9" fill="#FAF6ED" stroke="#B6A58B" strokeWidth="1.4" />
            <circle cx="-7" cy="-3" r="2.6" fill="#1C1917" />
            <circle cx="-18" cy="4" r="2.2" fill="#4A3E32" />
            {completed && (
              <path d="M-14 8 Q-8 13 -2 8" stroke="#4A3E32" strokeWidth="2" fill="none" strokeLinecap="round" />
            )}
          </g>

          {/* Fluffy Unshorn Wool Tufts — swipe across them to shave off! */}
          {WOOL_TUFTS.map((tuft) => {
            if (shornTufts.includes(tuft.id)) return null;
            return (
              <g key={tuft.id} className="cursor-pointer">
                <circle cx={tuft.cx} cy={tuft.cy} r={tuft.r} fill="#FFFDF8" stroke="#B8A990" strokeWidth="2" />
                <circle cx={tuft.cx - 8} cy={tuft.cy - 6} r={tuft.r * 0.45} fill="#FAF5EA" />
                <path
                  d={`M ${tuft.cx - 6} ${tuft.cy + 4} Q ${tuft.cx} ${tuft.cy - 4} ${tuft.cx + 8} ${tuft.cy + 2}`}
                  fill="none"
                  stroke="#C9B99F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Dirty mud/straw smudges or sparkling clean shine on sheep */}
          <AnimalCleanlinessLayer
            species="sheep"
            isClean={isClean}
            justCleaned={justCleaned}
          />

          {/* Woven Wool Basket filling up on the right */}
          <g transform="translate(262, 134)">
            {/* Collected fluffy wool clouds piling into the basket */}
            {shornTufts.map((id, i) => {
              const bx = 18 + (i % 3) * 18;
              const by = 22 - Math.floor(i / 3) * 12;
              return (
                <circle
                  key={id}
                  cx={bx}
                  cy={by}
                  r="13"
                  fill="#FFFDF8"
                  stroke="#B8A990"
                  strokeWidth="1.6"
                />
              );
            })}
            <path d="M4 26 L68 26 L60 72 Q36 78 12 72 Z" fill="#C48844" stroke="#7A4C1E" strokeWidth="2.2" />
            <line x1="8" y1="42" x2="64" y2="42" stroke="#9B662D" strokeWidth="2" />
            <line x1="11" y1="56" x2="61" y2="56" stroke="#9B662D" strokeWidth="2" />
            <rect x="2" y="22" width="68" height="8" rx="4" fill="#AE7232" stroke="#7A4C1E" strokeWidth="1.8" />
            <text x="36" y="88" textAnchor="middle" fill="#4A321F" fontSize="10" fontWeight="700">
              Wool Basket
            </text>
          </g>

          {/* Gentle Farm Wool Clippers cursor while dragging */}
          {clipperPos && !completed && (
            <g transform={`translate(${clipperPos.x - 10}, ${clipperPos.y - 10})`}>
              <rect x="0" y="0" width="22" height="10" rx="4" fill="#334155" stroke="#F8FAFC" strokeWidth="1.4" />
              <rect x="18" y="1" width="8" height="8" rx="1.5" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
            </g>
          )}
          </svg>

          {/* Animated Sweeping Brush directly across the sheep's body */}
          {isBrushing && (
            <div className="pointer-events-none absolute left-[28%] right-[24%] top-[26%] h-[36%] z-20 flex items-center justify-center">
              <div className="hen-brush-sweep">
                <CowBrushPropSvg
                  uid={`sweep-sheep-${sheepIndex}`}
                  clean
                  className="w-24 sm:w-28 h-16 sm:h-20 drop-shadow-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Feed, Water & Clean buttons directly under the sheep */}
        {careControls && <div className="mt-2.5">{careControls}</div>}

        {/* One-click shear buttons directly under Feed, Water, Clean */}
        {!completed && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={shearNextTuft}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/95 hover:bg-[#F5F3FF] active:scale-95 border border-[#C4B5FD] text-xs font-bold text-[#6D28D9] inline-flex items-center gap-1.5 cursor-pointer transition-transform"
            >
              <Scissors className="w-4 h-4 shrink-0" />
              <span>Swipe Across Fluffy Wool ({shornTufts.length}/{WOOL_TUFTS.length})</span>
            </button>
            <button
              type="button"
              onClick={shearNextTuft}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-95 text-xs sm:text-sm font-extrabold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer transition-transform"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Shear {sheepName} ({shornTufts.length}/{WOOL_TUFTS.length})</span>
            </button>
          </div>
        )}

        {/* Notification directly below shear buttons */}
        <div className="mt-2 flex justify-center">
          {!completed ? (
            <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/82 border border-[#D8C5A0]/70 rounded-lg px-3 py-1.5">
              Swipe across {sheepName}&apos;s fluffy fleece (or tap Shear above) to trim all {WOOL_TUFTS.length} wool tufts into the basket!
            </p>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {sheepNeeds.length > 0
                  ? `Soft Merino Wool (+${isLushBonus ? 2 : 1} ${isLushBonus ? 'Bundles' : 'Bundle'}) stored in Barn! Take your time finishing care above.`
                  : nextReadyName
                  ? `${sheepName} is all done! Tap Next below whenever you're ready for ${nextReadyName}.`
                  : `${sheepName} is all done! All sheep are happy for today.`}
              </span>
            </div>
          )}
        </div>

        {/* Live Status & Sheep Flock Toggle Banner — placed right below Feed, Water, Clean */}
        <div
          className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
            completed && sheepNeeds.length === 0
              ? 'border-[#B7DFB0] bg-[#ECF8E9]'
              : completed
              ? 'border-[#B7DFB0] bg-[#F2FAF0]'
              : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {completed ? (
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  completed ? 'text-[#15803D]' : 'text-[#263A1F]'
                }`}
              >
                {sheepHeadline}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                {sheepDetail}
              </div>
            </div>
          </div>

          {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('sheep', 0.92 + (prevAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(prevAnimalIndex);
                }}
                aria-label={`Previous sheep: ${prevAnimalName}`}
                title={`Previous: ${prevAnimalName}`}
                className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                  <AnimalIcon type="sheep" variant={prevAnimalIndex} className="w-6 h-6" />
                </span>
                <span className="hidden sm:inline">{prevAnimalName}</span>
              </button>

              <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                {sheepIndex + 1}/{totalAnimals}
              </span>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('sheep', 0.92 + (nextAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(nextAnimalIndex);
                }}
                aria-label={`Next sheep: ${nextAnimalName}`}
                className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                  <AnimalIcon type="sheep" variant={nextAnimalIndex} className="w-6 h-6" />
                </span>
                <span>Next: {nextAnimalName}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. HORSE BARNYARD GROOMING STATION: Play Individually — Brush, Clean, Feed!
 * ========================================================================== */
type HorsePlayTool = 'brush' | 'clean' | 'feed';

const BRUSH_SPOTS = [
  { id: 0, cx: 146, cy: 96 },
  { id: 1, cx: 184, cy: 92 },
  { id: 2, cx: 220, cy: 102 },
  { id: 3, cx: 122, cy: 78 },
];

const MUD_SPOTS = [
  { id: 0, cx: 136, cy: 162 },
  { id: 1, cx: 164, cy: 144 },
  { id: 2, cx: 214, cy: 158 },
  { id: 3, cx: 234, cy: 134 },
];

const HORSE_COATS = [
  { coat: '#A85B2A', mane: '#F3D29C', outline: '#5A2D12', label: 'Chestnut' },
  { coat: '#DCE2E8', mane: '#475569', outline: '#475569', label: 'Dapple Gray' },
  { coat: '#D79E4C', mane: '#FFF7E0', outline: '#7A511A', label: 'Golden Palomino' },
  { coat: '#7C4525', mane: '#291D16', outline: '#3B1F0F', label: 'Warm Bay' },
];

const HorseGroomingStation: React.FC<{
  horseIndex: number;
  horseName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyRewardedToday: boolean;
  alreadyCleanedToday: boolean;
  alreadyFedToday: boolean;
  alreadyWateredToday: boolean;
  isBrushing?: boolean;
  health: number;
  barnQty: number;
  horseBrushes: number;
  coins: number;
  manurePilesToday: number;
  horseManure: number;
  compostBags: number;
  hasComposter: boolean;
  pigsUnlocked: boolean;
  nextReadyIndex: number | null;
  nextReadyName: string | null;
  onComplete: (idx: number) => void;
  onCleaned: () => void;
  onFed: () => void;
  onWater: () => void;
  onBuyHorseBrush: () => void;
  onSwitchAnimal: (idx: number) => void;
  onGoToPigBarn: () => void;
  onShovelManure: () => void;
  onMakeCompostSoil: () => void;
  rodeoBucklesCount?: number;
  rodeoPursesLeft?: number;
  onOpenRodeo?: () => void;
  onGoToMarket: () => void;
  careControls?: React.ReactNode;
}> = ({
  horseIndex,
  horseName,
  totalAnimals,
  animalNames,
  alreadyRewardedToday,
  alreadyCleanedToday,
  alreadyFedToday,
  alreadyWateredToday,
  isBrushing = false,
  health,
  horseBrushes,
  coins,
  manurePilesToday,
  horseManure,
  compostBags,
  hasComposter,
  pigsUnlocked,
  nextReadyName,
  onComplete,
  onCleaned,
  onFed,
  onBuyHorseBrush,
  onSwitchAnimal,
  onGoToPigBarn,
  onShovelManure,
  onMakeCompostSoil,
  rodeoBucklesCount = 0,
  rodeoPursesLeft = RODEO_DAILY_PURSE_LIMIT,
  onOpenRodeo,
  careControls,
}) => {
  const [activeTool, setActiveTool] = useState<HorsePlayTool>('brush');
  const [brushedIds, setBrushedIds] = useState<number[]>(
    alreadyCleanedToday ? BRUSH_SPOTS.map((s) => s.id) : []
  );
  const [cleanedIds, setCleanedIds] = useState<number[]>(
    alreadyCleanedToday ? MUD_SPOTS.map((s) => s.id) : []
  );
  const [treatsFed, setTreatsFed] = useState<number>(0);
  const [sessionDone, setSessionDone] = useState<boolean>(false);
  const [toolCursor, setToolCursor] = useState<{ x: number; y: number } | null>(null);
  const [munchFlash, setMunchFlash] = useState<boolean>(false);
  const [quickBrushSweep, setQuickBrushSweep] = useState<{ cx: number; cy: number; tick: number } | null>(null);
  const [quickCleanSweep, setQuickCleanSweep] = useState<{ cx: number; cy: number; tick: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const cleanSyncedRef = useRef(alreadyCleanedToday);
  const feedSyncedRef = useRef(false);
  const quickSweepTimerRef = useRef<number | null>(null);
  const quickCleanTimerRef = useRef<number | null>(null);
  const sweepTickRef = useRef<number>(1);

  const palette = HORSE_COATS[horseIndex % HORSE_COATS.length];
  const hasBrush = horseBrushes > 0;
  const isBrushed = brushedIds.length >= BRUSH_SPOTS.length;
  const isCleaned = cleanedIds.length >= MUD_SPOTS.length;
  const isFed = treatsFed >= 3;
  const brushBlocked = !hasBrush && !isBrushed;
  const soilYield = hasComposter ? 3 : 2;

  const resetSession = () => {
    setActiveTool('brush');
    setBrushedIds([]);
    setCleanedIds([]);
    setTreatsFed(0);
    setSessionDone(false);
    setToolCursor(null);
    setMunchFlash(false);
    setQuickBrushSweep(null);
    setQuickCleanSweep(null);
    cleanSyncedRef.current = false;
    feedSyncedRef.current = false;
  };

  useEffect(() => {
    setActiveTool('brush');
    setBrushedIds(alreadyCleanedToday ? BRUSH_SPOTS.map((s) => s.id) : []);
    setCleanedIds(alreadyCleanedToday ? MUD_SPOTS.map((s) => s.id) : []);
    setTreatsFed(0);
    setSessionDone(false);
    setToolCursor(null);
    setMunchFlash(false);
    setQuickBrushSweep(null);
    setQuickCleanSweep(null);
    cleanSyncedRef.current = alreadyCleanedToday;
    feedSyncedRef.current = false;
  }, [horseIndex, alreadyCleanedToday]);

  useEffect(() => {
    return () => {
      if (quickSweepTimerRef.current !== null) window.clearTimeout(quickSweepTimerRef.current);
      if (quickCleanTimerRef.current !== null) window.clearTimeout(quickCleanTimerRef.current);
    };
  }, []);

  // Sync individual Clean & Feed care immediately when those steps finish in the Horse station
  useEffect(() => {
    if (isCleaned && !alreadyCleanedToday && !cleanSyncedRef.current) {
      cleanSyncedRef.current = true;
      onCleaned();
    }
  }, [isCleaned, alreadyCleanedToday, onCleaned]);

  useEffect(() => {
    if (isFed && !alreadyFedToday && !feedSyncedRef.current) {
      feedSyncedRef.current = true;
      onFed();
    }
  }, [isFed, alreadyFedToday, onFed]);

  // Trigger completion once all 3 individual care steps (Brush, Clean, Feed) are finished!
  useEffect(() => {
    if (isBrushed && isCleaned && isFed && !sessionDone) {
      setSessionDone(true);
      onComplete(horseIndex);
    }
  }, [isBrushed, isCleaned, isFed, sessionDone, horseIndex, onComplete]);

  // Auto-advance tool step smoothly when a step finishes so players flow effortlessly without duplicate step buttons
  useEffect(() => {
    if (activeTool === 'brush' && isBrushed) {
      if (!isCleaned) setActiveTool('clean');
      else if (!isFed) setActiveTool('feed');
    } else if (activeTool === 'clean' && isCleaned) {
      if (!isFed) setActiveTool('feed');
      else if (!isBrushed) setActiveTool('brush');
    } else if (activeTool === 'feed' && isFed) {
      if (!isBrushed) setActiveTool('brush');
      else if (!isCleaned) setActiveTool('clean');
    }
  }, [activeTool, isBrushed, isCleaned, isFed]);

  const triggerQuickBrushSweep = (cx: number, cy: number) => {
    const tick = ++sweepTickRef.current;
    setQuickBrushSweep({ cx, cy, tick });
    if (quickSweepTimerRef.current !== null) window.clearTimeout(quickSweepTimerRef.current);
    quickSweepTimerRef.current = window.setTimeout(() => {
      setQuickBrushSweep((curr) => (curr?.tick === tick ? null : curr));
    }, 980);
  };

  const triggerQuickCleanSweep = (cx: number, cy: number) => {
    const tick = ++sweepTickRef.current;
    setQuickCleanSweep({ cx, cy, tick });
    if (quickCleanTimerRef.current !== null) window.clearTimeout(quickCleanTimerRef.current);
    quickCleanTimerRef.current = window.setTimeout(() => {
      setQuickCleanSweep((curr) => (curr?.tick === tick ? null : curr));
    }, 950);
  };

  const handleHorsePointer = (clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 240;
    setToolCursor({ x, y });

    if (activeTool === 'brush' && !isBrushed) {
      if (!hasBrush) return;
      BRUSH_SPOTS.forEach((s) => {
        if (!brushedIds.includes(s.id) && Math.hypot(x - s.cx, y - s.cy) <= 28) {
          farmAudio.playSfx('click');
          triggerQuickBrushSweep(s.cx, s.cy);
          setBrushedIds((prev) => (prev.includes(s.id) ? prev : [...prev, s.id]));
        }
      });
    } else if (activeTool === 'clean' && !isCleaned) {
      MUD_SPOTS.forEach((s) => {
        if (!cleanedIds.includes(s.id) && Math.hypot(x - s.cx, y - s.cy) <= 28) {
          farmAudio.playSfx('water');
          triggerQuickCleanSweep(s.cx, s.cy);
          setCleanedIds((prev) => (prev.includes(s.id) ? prev : [...prev, s.id]));
        }
      });
    } else if (activeTool === 'feed' && !isFed) {
      // Muzzle area around (76, 84)
      if (Math.hypot(x - 76, y - 84) <= 46 && draggingRef.current) {
        draggingRef.current = false;
        setToolCursor(null);
        feedOneTreat();
      }
    }
  };

  const feedOneTreat = () => {
    if (treatsFed >= 3) return;
    farmAudio.playSfx('horse');
    setTreatsFed((prev) => Math.min(3, prev + 1));
    setMunchFlash(true);
    window.setTimeout(() => setMunchFlash(false), 550);
  };

  const quickStepAction = () => {
    if (activeTool === 'brush') {
      if (!hasBrush) return;
      const next = BRUSH_SPOTS.find((s) => !brushedIds.includes(s.id));
      if (next) {
        farmAudio.playSfx('click');
        setBrushedIds((prev) => [...prev, next.id]);
        triggerQuickBrushSweep(next.cx, next.cy);
      }
    } else if (activeTool === 'clean') {
      const next = MUD_SPOTS.find((s) => !cleanedIds.includes(s.id));
      if (next) {
        farmAudio.playSfx('water');
        setCleanedIds((prev) => [...prev, next.id]);
        triggerQuickCleanSweep(next.cx, next.cy);
      }
    } else {
      feedOneTreat();
    }
  };

  // Live horse status summary & toggle targets for the banner below Feed / Water / Clean
  const horseNeeds: string[] = [];
  if (!alreadyFedToday) horseNeeds.push('food');
  if (!alreadyWateredToday) horseNeeds.push('water');
  if (!alreadyCleanedToday) horseNeeds.push('cleaning');

  const horseDone: string[] = [];
  if (alreadyFedToday) horseDone.push('fed');
  if (alreadyWateredToday) horseDone.push('watered');
  if (alreadyCleanedToday) horseDone.push('sparkling clean');

  const horseGroomedToday = sessionDone || alreadyRewardedToday;
  const horseHeadline = horseGroomedToday
    ? `${horseName} Groomed! (Trail Ride Pass in Barn)`
    : brushedIds.length > 0 || cleanedIds.length > 0 || treatsFed > 0
    ? `Grooming ${horseName} (${brushedIds.length}/4 brush · ${cleanedIds.length}/4 clean · ${treatsFed}/3 treats)`
    : `${horseName} is ready to be groomed`;

  const horseDetail =
    horseNeeds.length === 0
      ? horseGroomedToday && nextReadyName
        ? `Fed, watered, and sparkling clean · ${health}% health. Tap Next whenever you're ready!`
        : `Fed, watered, and sparkling clean · ${health}% health.`
      : horseDone.length > 0
      ? `${horseDone.map((item, idx) => (idx === 0 ? item[0].toUpperCase() + item.slice(1) : item)).join(', ')} · Still needs ${horseNeeds.join(' & ')} (${health}% health).`
      : `Needs ${horseNeeds.join(', ')} today · ${health}% health.`;

  const prevAnimalIndex = totalAnimals > 1 ? (horseIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (horseIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Horse #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Horse #${nextAnimalIndex + 1}` : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/58 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-md space-y-3">
        {/* Compact Title Strip Above Photo (Brush, Clean, Feed & Water buttons directly below horse) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/76 border border-[#D8C5A0]/70 px-3 py-2">
          <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight">
            Groom &amp; Play with {horseName} ({palette.label})
          </div>
          <span
            className={`text-xs font-bold font-[var(--font-mono)] tabular-nums px-2 py-0.5 rounded-lg border ${
              hasBrush
                ? 'bg-[#FEF3C7] border-[#F59E0B]/40 text-[#92400E]'
                : 'bg-[#FEE2E2] border-[#DC2626]/40 text-[#991B1B]'
            }`}
          >
            Brushes: {horseBrushes}
          </span>
        </div>

        {/* Interactive Sunny Barnyard Grooming Stage — sheer backdrop so the real horse paddock scenery shines through */}
        <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/18 p-2 sm:p-3 overflow-hidden">
          <div className="relative w-full max-w-[460px] mx-auto">
            <svg
              ref={svgRef}
              viewBox="0 0 360 240"
              onPointerDown={(e) => {
                if (activeTool === 'brush' && brushBlocked) return;
                draggingRef.current = true;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore pointer capture errors on synthetic touch/mouse events
                }
                handleHorsePointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                handleHorsePointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
                setToolCursor(null);
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
                setToolCursor(null);
              }}
              className={`w-full block select-none touch-none drop-shadow-[0_4px_10px_rgba(32,20,8,0.22)] ${
                activeTool === 'brush' && brushBlocked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
              }`}
              role="img"
              aria-label={`Interactive grooming barnyard for ${horseName}`}
            >
            {/* Sheer barnyard ground & fence accents so the real sunlit paddock shows behind the horse */}
            <rect x="8" y="156" width="344" height="76" rx="10" fill="#D9BE89" fillOpacity="0.44" />
            <line x1="8" y1="112" x2="352" y2="112" stroke="#9C6A3B" strokeOpacity="0.34" strokeWidth="5" />
            <line x1="8" y1="138" x2="352" y2="138" stroke="#9C6A3B" strokeOpacity="0.34" strokeWidth="5" />
            <rect x="34" y="88" width="12" height="86" rx="3" fill="#7D512A" fillOpacity="0.38" />
            <rect x="310" y="88" width="12" height="86" rx="3" fill="#7D512A" fillOpacity="0.38" />

            {/* Flowing Horse Tail */}
            <path d="M254 96 Q286 112 276 164" fill="none" stroke={palette.mane} strokeWidth="11" strokeLinecap="round" />

            {/* Horse Legs & Hooves */}
            <g>
              <rect x="132" y="126" width="12" height="66" rx="5" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />
              <rect x="154" y="130" width="12" height="62" rx="5" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />
              <rect x="208" y="130" width="12" height="62" rx="5" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />
              <rect x="228" y="126" width="12" height="66" rx="5" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />
              {[131, 153, 207, 227].map((hx) => (
                <rect key={hx} x={hx} y="186" width="14" height="8" rx="3" fill="#292524" />
              ))}
            </g>

            {/* Horse Body */}
            <ellipse cx="188" cy="108" rx="70" ry="34" fill={palette.coat} stroke={palette.outline} strokeWidth="2.4" />

            {/* Arched Neck, Flowing Mane & Gentle Horse Head */}
            <path
              d="M134 94 Q112 52 94 52 L114 92 Z"
              fill={palette.coat}
              stroke={palette.outline}
              strokeWidth="2.2"
            />
            <path d="M132 82 Q122 54 102 46" fill="none" stroke={palette.mane} strokeWidth="8" strokeLinecap="round" />
            <g transform="translate(86, 68)">
              <ellipse cx="0" cy="4" rx="25" ry="13" transform="rotate(-26 0 4)" fill={palette.coat} stroke={palette.outline} strokeWidth="2.1" />
              <polygon points="8,-10 14,-28 20,-10" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />
              <ellipse cx="-10" cy="6" rx="5" ry="11" transform="rotate(-26 -10 6)" fill="#FFFDF7" opacity="0.85" />
              <circle cx="2" cy="-3" r="2.7" fill="#1C1917" />
              <circle cx="2.9" cy="-3.9" r="0.8" fill="#FFFFFF" />
              {(munchFlash || sessionDone) && (
                <path d="M-20 14 Q-13 20 -6 14" stroke="#3B1F0F" strokeWidth="2" fill="none" strokeLinecap="round" />
              )}
            </g>

            {/* 1. Dusty Spots to Brush Away */}
            {BRUSH_SPOTS.map((spot) => {
              if (brushedIds.includes(spot.id)) {
                return (
                  <text key={`spark-${spot.id}`} x={spot.cx} y={spot.cy} fontSize="14" textAnchor="middle">
                    ✨
                  </text>
                );
              }
              return (
                <g key={`dust-${spot.id}`} opacity={activeTool === 'brush' ? 1 : 0.45}>
                  <circle cx={spot.cx} cy={spot.cy} r="13" fill="#B59B78" opacity="0.72" stroke="#7A6142" strokeWidth="1.4" strokeDasharray="3 2" />
                  <circle cx={spot.cx - 4} cy={spot.cy - 2} r="2.2" fill="#7A6142" />
                  <circle cx={spot.cx + 4} cy={spot.cy + 3} r="2" fill="#7A6142" />
                </g>
              );
            })}

            {/* 2. Muddy Spots to Wash & Clean + Sparkling Shine when Clean! */}
            {MUD_SPOTS.map((spot) => {
              if (cleanedIds.includes(spot.id)) {
                return (
                  <g key={`bub-${spot.id}`} opacity="0.92">
                    <circle cx={spot.cx} cy={spot.cy} r="6" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.4" />
                    <circle cx={spot.cx + 7} cy={spot.cy - 6} r="3.5" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
                    <SparkleStar x={spot.cx - 7} y={spot.cy - 7} size={8} fill="#FEF08A" delay={`${spot.id * 0.3}s`} />
                  </g>
                );
              }
              return (
                <g key={`mud-${spot.id}`} opacity={activeTool === 'clean' ? 1 : 0.72}>
                  <ellipse cx={spot.cx} cy={spot.cy} rx="12" ry="9" fill="#6B4A2E" opacity="0.86" stroke="#452D19" strokeWidth="1.3" />
                  <circle cx={spot.cx + 5} cy={spot.cy - 3} r="2.5" fill="#452D19" />
                </g>
              );
            })}

            {isCleaned && (
              <g pointerEvents="none">
                <SparkleStar x={120} y={64} size={11} fill="#FFFFFF" delay="0s" />
                <SparkleStar x={188} y={62} size={13} fill="#FEF08A" delay="0.45s" />
                <SparkleStar x={248} y={84} size={11} fill="#FDE047" delay="0.9s" />
              </g>
            )}

            {/* 3. Feed Treats Target Ring & Crunchy Carrots Tray */}
            {activeTool === 'feed' && !isFed && (
              <g>
                <circle
                  cx="72"
                  cy="80"
                  r="26"
                  fill="rgba(34, 197, 94, 0.16)"
                  stroke="#15803D"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                />
                <text x="72" y="118" textAnchor="middle" fill="#166534" fontSize="10" fontWeight="700">
                  Feed Here!
                </text>
              </g>
            )}

            {/* Wooden Treat Bucket with Carrots on left */}
            <g transform="translate(22, 174)">
              <rect x="0" y="14" width="66" height="32" rx="7" fill="#A67442" stroke="#6B4420" strokeWidth="2" />
              {Array.from({ length: Math.max(0, 3 - treatsFed) }).map((_, i) => (
                <g key={i} transform={`translate(${12 + i * 18}, 2)`}>
                  <polygon points="0,14 6,-4 12,14" fill="#F97316" stroke="#C2410C" strokeWidth="1.3" />
                  <line x1="6" y1="-4" x2="3" y2="-11" stroke="#16A34A" strokeWidth="2.2" />
                  <line x1="6" y1="-4" x2="9" y2="-11" stroke="#16A34A" strokeWidth="2.2" />
                </g>
              ))}
              <text x="33" y="34" textAnchor="middle" fill="#FFFDF7" fontSize="9.5" fontWeight="700">
                {isFed ? 'All Eaten!' : `${3 - treatsFed} Treats`}
              </text>
            </g>

            {/* Happy hearts when munching or done */}
            {(munchFlash || sessionDone) && (
              <g fill="#DC2626" fontSize="18">
                <text x="54" y="42">♥</text>
                <text x="108" y="34">♥</text>
                <text x="196" y="54">♥</text>
              </g>
            )}

            {/* Active tool visual following pointer */}
            {toolCursor && (
              <g transform={`translate(${toolCursor.x - 14}, ${toolCursor.y - 10})`}>
                {activeTool === 'brush' && hasBrush && (
                  <g>
                    <rect x="0" y="0" width="28" height="10" rx="5" fill="#92400E" stroke="#FFFDF7" strokeWidth="1.4" />
                    <rect x="3" y="9" width="22" height="6" rx="2" fill="#F3D29C" stroke="#78350F" strokeWidth="1" />
                  </g>
                )}
                {activeTool === 'clean' && (
                  <rect x="0" y="0" width="26" height="16" rx="5" fill="#FDE047" stroke="#0284C7" strokeWidth="1.8" />
                )}
                {activeTool === 'feed' && (
                  <polygon points="2,14 14,-4 24,14" fill="#F97316" stroke="#FFFFFF" strokeWidth="1.5" />
                )}
              </g>
            )}
            </svg>

            {/* Animated Sweeping Brush directly across the horse's body (from care Brush prop OR one-click Tap to Brush button) */}
            {(isBrushing || quickBrushSweep) && (
              <div
                key={quickBrushSweep ? `quick-brush-${quickBrushSweep.tick}` : `care-brush-${horseIndex}`}
                className="pointer-events-none absolute z-20 flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
                style={
                  quickBrushSweep
                    ? {
                        left: `${(quickBrushSweep.cx / 360) * 100}%`,
                        top: `${(quickBrushSweep.cy / 240) * 100}%`,
                      }
                    : {
                        left: '53%',
                        top: '42%',
                      }
                }
              >
                <div className="hen-brush-sweep">
                  <CowBrushPropSvg
                    uid={`sweep-horses-${horseIndex}-${quickBrushSweep?.tick ?? 'care'}`}
                    clean
                    className="w-28 sm:w-32 h-20 sm:h-24 drop-shadow-[0_6px_12px_rgba(40,20,6,0.42)]"
                  />
                </div>
              </div>
            )}

            {/* Animated Sweeping Sponge when using one-click Tap to Wash & Clean */}
            {quickCleanSweep && (
              <div
                key={`quick-clean-${quickCleanSweep.tick}`}
                className="pointer-events-none absolute z-20 flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(quickCleanSweep.cx / 360) * 100}%`,
                  top: `${(quickCleanSweep.cy / 240) * 100}%`,
                }}
              >
                <div className="hen-brush-sweep">
                  <svg viewBox="0 0 64 44" className="w-16 sm:w-20 h-11 sm:h-14 drop-shadow-xl" aria-hidden="true">
                    <rect x="6" y="10" width="52" height="26" rx="10" fill="#FDE047" stroke="#0284C7" strokeWidth="2.8" />
                    <circle cx="18" cy="20" r="3" fill="#F59E0B" opacity="0.55" />
                    <circle cx="34" cy="26" r="3.5" fill="#F59E0B" opacity="0.55" />
                    <circle cx="46" cy="18" r="2.6" fill="#F59E0B" opacity="0.55" />
                    <circle cx="16" cy="9" r="5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.4" />
                    <circle cx="48" cy="8" r="4" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
                  </svg>
                </div>
              </div>
            )}
          </div>

          {/* Feed, Water & Clean buttons directly under the Horse Photo */}
          {careControls && <div className="mt-2.5">{careControls}</div>}

          {/* One-click Tap Brush / Grooming button directly under Feed, Water, Clean */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
            {!sessionDone ? (
              activeTool === 'brush' && brushBlocked ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {pigsUnlocked && (
                    <button
                      type="button"
                      onClick={onGoToPigBarn}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Hammer className="w-4 h-4" />
                      <span>Craft Free in Pig Barn</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={coins < STORE_HORSE_BRUSH_COST}
                    onClick={onBuyHorseBrush}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Store className="w-4 h-4" />
                    <span>Buy Brush (${STORE_HORSE_BRUSH_COST})</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={quickStepAction}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] active:scale-95 text-xs sm:text-sm font-extrabold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer transition-transform"
                >
                  <Heart className="w-4 h-4" />
                  <span>
                    {activeTool === 'brush'
                      ? `Tap to Brush ${horseName} (${brushedIds.length}/4)`
                      : activeTool === 'clean'
                      ? `Tap to Wash & Clean (${cleanedIds.length}/4)`
                      : `Give Carrot & Hay Treat (${treatsFed}/3)`}
                  </span>
                </button>
              )
            ) : (
              <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {horseNeeds.length > 0
                    ? `${horseName} is groomed! Take your time finishing care above.`
                    : nextReadyName
                    ? `${horseName} is all done! Tap Next below whenever you're ready for ${nextReadyName}.`
                    : `${horseName} is all done! All horses are happy for today.`}
                </span>
                <button
                  type="button"
                  disabled={!hasBrush}
                  onClick={resetSession}
                  className="min-h-[34px] px-3 py-1 rounded-xl border border-[#2D5A27]/40 bg-white hover:bg-[#F4FAF2] text-xs font-bold text-[#263A1F] cursor-pointer disabled:opacity-50"
                >
                  {hasBrush ? 'Play Again' : 'Need Brush'}
                </button>
              </div>
            )}
          </div>

          {/* Notification directly below the Tap Brush / Grooming button */}
          {!sessionDone && (
            <div className="mt-2 flex justify-center">
              {activeTool === 'brush' && brushBlocked ? (
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#D97706]/55 bg-[#FEF3C7]/92 px-3 py-1.5 text-xs font-semibold text-[#78350F]">
                  <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
                  <span>
                    Need a Horse Brush! You have 0 brushes — craft one free in the Pig Barn or buy one above for ${STORE_HORSE_BRUSH_COST}.
                  </span>
                </div>
              ) : (
                <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/82 border border-[#D8C5A0]/70 rounded-lg px-3 py-1.5">
                  {activeTool === 'brush'
                    ? `Rub your Handmade Pig-Bristle Brush over ${horseName}'s dusty coat spots (or tap Brush above) to make her shine!`
                    : activeTool === 'clean'
                    ? `Scrub the muddy spots off ${horseName}'s legs and hooves with the soapy sponge!`
                    : `Drag or tap crunchy carrots & sweet hay to ${horseName}'s muzzle!`}
                </p>
              )}
            </div>
          )}

          {/* Live Status & Horse Herd Toggle Banner — placed right below Feed, Water, Clean */}
          <div
            className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
              horseGroomedToday && horseNeeds.length === 0
                ? 'border-[#B7DFB0] bg-[#ECF8E9]'
                : horseGroomedToday
                ? 'border-[#B7DFB0] bg-[#F2FAF0]'
                : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
            }`}
          >
            <div className="flex items-start gap-2 min-w-0">
              {horseGroomedToday ? (
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div
                  className={`text-xs sm:text-sm font-bold leading-snug ${
                    horseGroomedToday ? 'text-[#15803D]' : 'text-[#263A1F]'
                  }`}
                >
                  {horseHeadline}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                  {horseDetail}
                </div>
              </div>
            </div>

            {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('horse', 0.92 + (prevAnimalIndex % 4) * 0.06);
                    onSwitchAnimal(prevAnimalIndex);
                  }}
                  aria-label={`Previous horse: ${prevAnimalName}`}
                  title={`Previous: ${prevAnimalName}`}
                  className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                    <AnimalIcon type="horses" variant={prevAnimalIndex} className="w-6 h-6" />
                  </span>
                  <span className="hidden sm:inline">{prevAnimalName}</span>
                </button>

                <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                  {horseIndex + 1}/{totalAnimals}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('horse', 0.92 + (nextAnimalIndex % 4) * 0.06);
                    onSwitchAnimal(nextAnimalIndex);
                  }}
                  aria-label={`Next horse: ${nextAnimalName}`}
                  className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                    <AnimalIcon type="horses" variant={nextAnimalIndex} className="w-6 h-6" />
                  </span>
                  <span>Next: {nextAnimalName}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Meadowfarm Horse Rodeo Arena Banner — Ride for Engraved Belt Buckles! */}
      {onOpenRodeo && (
        <div className="rounded-2xl border-2 border-[#E9C476] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/90 to-[#FDE68A]/70 p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#B45309] text-[#FEF3C7] flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#451A03] leading-tight">
                Meadowfarm Horse Rodeo Arena
              </h3>
              <p className="text-xs font-medium text-[#78350F] mt-0.5">
                Ride <strong>{horseName}</strong> in Barrel Racing, Show Jumping &amp; Pole Bending to win 6 collectible Western Belt Buckles!
              </p>
              <div className="mt-1 text-[11px] font-bold font-[var(--font-mono)] tabular-nums text-[#92400E]">
                Buckles: {rodeoBucklesCount}/{RODEO_BUCKLES.length} · Daily Prize Purses Left: {rodeoPursesLeft}/{RODEO_DAILY_PURSE_LIMIT}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('horse', 1.05);
              onOpenRodeo();
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>Enter Rodeo Arena</span>
          </button>
        </div>
      )}

      {/* Resourceful Farm Soil Station: Shovel Horse Manure -> Free Rich Compost Soil */}
      <div className="rounded-2xl border-2 border-[#FFFDF7]/60 bg-[#FAF3E4]/74 backdrop-blur-xs p-4 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#6B4423] text-white flex items-center justify-center shrink-0">
              <Shovel className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight">
                Resourceful Soil Station: Shovel Horse Manure
              </h3>
              <p className="text-xs font-medium text-[#5C4B3A]">
                Shovel paddock manure to make <strong>FREE Rich Compost Soil</strong> ($0 spent!) — without rich compost soil you cannot compost your field crops!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold font-[var(--font-mono)] tabular-nums text-[#4A321F] shrink-0">
            <span>Piles: {manurePilesToday}</span>
            <span aria-hidden="true">·</span>
            <span>Manure: {horseManure}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#2D5A27]">Compost Soil: {compostBags}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Interactive Paddock Manure Piles to Shovel */}
          <div className="rounded-xl border border-[#D4B88B] bg-[#EFE2C6] p-3 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#4A321F]">
                Step 1: Shovel Paddock Manure ({manurePilesToday} left today)
              </span>
            </div>

            {manurePilesToday > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {Array.from({ length: manurePilesToday }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={onShovelManure}
                    aria-label={`Shovel horse manure pile ${idx + 1}`}
                    className="group min-h-[48px] px-3 py-1.5 rounded-xl border-2 border-[#7A512D] bg-[#E5CFA3] hover:bg-[#F3E2BE] active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <svg viewBox="0 0 36 24" className="w-8 h-5 shrink-0" aria-hidden="true">
                      <ellipse cx="18" cy="18" rx="15" ry="5.5" fill="#5A391E" />
                      <ellipse cx="14" cy="14" rx="9" ry="5.5" fill="#6E4726" />
                      <ellipse cx="22" cy="14" rx="8" ry="5" fill="#654022" />
                      <ellipse cx="18" cy="10" rx="6.5" ry="4.5" fill="#7A502C" />
                    </svg>
                    <span className="text-xs font-bold text-[#4A2E17] group-hover:text-[#263A1F]">
                      Shovel
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-[#E7F3E4] border border-[#BBD9B4] px-3 py-2 text-xs font-bold text-[#2D5A27] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Paddock spotless! Fresh piles appear tomorrow morning.</span>
              </div>
            )}
          </div>

          {/* Mix Shoveled Horse Manure into FREE Rich Compost Soil */}
          <div className="rounded-xl border border-[#BBD9B4] bg-[#F1F8EF] p-3 flex flex-col justify-between gap-2.5">
            <div>
              <div className="text-xs font-bold text-[#263A1F]">
                Step 2: Turn Horse Manure into Rich Compost Soil ($0 Free!)
              </div>
              <p className="text-[11px] font-medium text-[#3A5A34] mt-0.5">
                1 Manure Scoop → +{soilYield} bags of Rich Compost Soil{hasComposter ? ' (Composter Bonus!)' : ''}. Use the Compost tool in your Fields to boost crop harvests!
              </p>
            </div>
            <button
              type="button"
              disabled={horseManure < 1}
              onClick={onMakeCompostSoil}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {horseManure >= 1
                  ? `Mix 1 Manure → +${soilYield} Rich Compost Soil ($0)`
                  : 'Shovel Horse Manure First'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. PIG BARN BRISTLE GROOMING + FREE HANDMADE HORSE BRUSH WORKBENCH
 * ========================================================================== */
const BRISTLE_TUFTS = [
  { id: 0, cx: 142, cy: 96, r: 22 },
  { id: 1, cx: 176, cy: 88, r: 24 },
  { id: 2, cx: 210, cy: 94, r: 23 },
  { id: 3, cx: 150, cy: 124, r: 21 },
  { id: 4, cx: 186, cy: 124, r: 23 },
  { id: 5, cx: 218, cy: 120, r: 20 },
];

interface PigGroomParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  opacity: number;
  kind: 'dust' | 'sparkle' | 'bristle';
}

const PIG_BRUSH_TARGET_DISTANCE = 480;

function isPointOnPig(x: number, y: number): boolean {
  const onBody = Math.pow((x - 180) / 76, 2) + Math.pow((y - 112) / 48, 2) <= 1;
  const onHead = Math.hypot(x - 96, y - 108) <= 30;
  return onBody || onHead;
}

const PigBristleStation: React.FC<{
  pigIndex: number;
  pigName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyDoneToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  health: number;
  isHappyBonus: boolean;
  pigBristles: number;
  horseBrushes: number;
  coins: number;
  horsesUnlocked: boolean;
  nextReadyIndex: number | null;
  nextReadyName: string | null;
  activeTool: 'brush' | 'clippers';
  onCompleteBrush: (idx: number) => void;
  onComplete: (idx: number) => void;
  onCraftHorseBrush: () => void;
  onBuyHorseBrush: () => void;
  onSwitchAnimal: (idx: number) => void;
  onGoToHorses: () => void;
  careControls?: React.ReactNode;
}> = ({
  pigIndex,
  pigName,
  totalAnimals,
  animalNames,
  alreadyDoneToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  health,
  isHappyBonus,
  pigBristles,
  horseBrushes,
  coins,
  horsesUnlocked,
  nextReadyIndex,
  nextReadyName,
  activeTool,
  onCompleteBrush,
  onComplete,
  onCraftHorseBrush,
  onBuyHorseBrush,
  onSwitchAnimal,
  onGoToHorses,
  careControls,
}) => {
  const [trimmedTufts, setTrimmedTufts] = useState<number[]>(
    alreadyDoneToday ? BRISTLE_TUFTS.map((t) => t.id) : []
  );
  const [completed, setCompleted] = useState(alreadyDoneToday);
  const [brushProgress, setBrushProgress] = useState(isClean ? 100 : 0);
  const [toolPos, setToolPos] = useState<{ x: number; y: number } | null>(null);
  const [brushVx, setBrushVx] = useState(0);
  const [isDraggingOnPig, setIsDraggingOnPig] = useState(false);
  const [wiggleState, setWiggleState] = useState<{ phase: number; strength: number }>({
    phase: 0,
    strength: 0,
  });
  const [particles, setParticles] = useState<PigGroomParticle[]>([]);
  const [clipperBuzz, setClipperBuzz] = useState(0);
  const [justCraftedBrush, setJustCraftedBrush] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerActiveRef = useRef(false);
  const prevPointerRef = useRef<{ x: number; y: number } | null>(null);
  const trimmedTuftsRef = useRef<number[]>(alreadyDoneToday ? BRISTLE_TUFTS.map((t) => t.id) : []);
  const completedRef = useRef(alreadyDoneToday);
  const isCleanRef = useRef(isClean);
  const brushCompletedRef = useRef(isClean);
  const brushDistanceRef = useRef(isClean ? PIG_BRUSH_TARGET_DISTANCE : 0);
  const lastHorizontalDirRef = useRef<-1 | 0 | 1>(0);
  const lastDirAnchorXRef = useRef<number | null>(null);
  const dustSpawnCarryRef = useRef(0);
  const lastOinkAtRef = useRef(0);
  const particleIdRef = useRef(1);
  const particlesRef = useRef<PigGroomParticle[]>([]);
  const wigglePhaseRef = useRef(0);
  const wiggleStrengthRef = useRef(0);
  const activeRubbingRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const prevHorseBrushesRef = useRef<number>(horseBrushes);
  const craftSparkleTimerRef = useRef<number | null>(null);

  isCleanRef.current = isClean;

  useEffect(() => {
    if (horseBrushes > prevHorseBrushesRef.current) {
      setJustCraftedBrush(true);
      if (craftSparkleTimerRef.current) window.clearTimeout(craftSparkleTimerRef.current);
      craftSparkleTimerRef.current = window.setTimeout(() => {
        setJustCraftedBrush(false);
      }, 1500);
    }
    prevHorseBrushesRef.current = horseBrushes;
  }, [horseBrushes]);

  useEffect(() => {
    const initial = alreadyDoneToday ? BRISTLE_TUFTS.map((t) => t.id) : [];
    trimmedTuftsRef.current = initial;
    completedRef.current = alreadyDoneToday;
    setTrimmedTufts(initial);
    setCompleted(alreadyDoneToday);
    setToolPos(null);
    setBrushVx(0);
    setIsDraggingOnPig(false);
    pointerActiveRef.current = false;
    prevPointerRef.current = null;
    activeRubbingRef.current = false;
  }, [pigIndex, alreadyDoneToday]);

  useEffect(() => {
    brushCompletedRef.current = isClean;
    brushDistanceRef.current = isClean ? PIG_BRUSH_TARGET_DISTANCE : 0;
    setBrushProgress(isClean ? 100 : 0);
    lastHorizontalDirRef.current = 0;
    lastDirAnchorXRef.current = null;
  }, [pigIndex, isClean]);

  useEffect(() => {
    setToolPos(null);
    setBrushVx(0);
    setIsDraggingOnPig(false);
    pointerActiveRef.current = false;
    prevPointerRef.current = null;
    activeRubbingRef.current = false;
  }, [activeTool]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
      if (craftSparkleTimerRef.current !== null) {
        window.clearTimeout(craftSparkleTimerRef.current);
      }
    };
  }, []);

  const ensureAnimationLoop = () => {
    if (animFrameRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      let keepRunning = false;

      // Advance happy pig wiggle oscillation
      if (activeRubbingRef.current) {
        wiggleStrengthRef.current = Math.min(1, wiggleStrengthRef.current + dt * 6.5);
        wigglePhaseRef.current += dt * 16;
        keepRunning = true;
      } else if (wiggleStrengthRef.current > 0.01) {
        wiggleStrengthRef.current = Math.max(0, wiggleStrengthRef.current - dt * 3.2);
        wigglePhaseRef.current += dt * 12;
        keepRunning = true;
      } else {
        wiggleStrengthRef.current = 0;
      }
      setWiggleState({ phase: wigglePhaseRef.current, strength: wiggleStrengthRef.current });

      // Advance floating dust / sparkle / bristle particles
      if (particlesRef.current.length > 0) {
        const nextParticles = particlesRef.current
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            vy: p.kind === 'bristle' ? p.vy + 75 * dt : p.vy - 12 * dt,
            r: p.kind === 'dust' ? p.r + 6 * dt : p.r,
            opacity: p.opacity - (p.kind === 'bristle' ? 1.55 : 1.75) * dt,
          }))
          .filter((p) => p.opacity > 0.03);
        particlesRef.current = nextParticles;
        setParticles(nextParticles);
        if (nextParticles.length > 0) keepRunning = true;
      }

      // Gently relax brush velocity toward 0 when resting
      if (!activeRubbingRef.current) {
        setBrushVx((prev) => (Math.abs(prev) < 0.2 ? 0 : prev * 0.8));
      }

      if (keepRunning) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = window.requestAnimationFrame(step);
  };

  const spawnBrushPuffs = (x: number, y: number, dx: number, cleanMode: boolean) => {
    const dustPalette = ['#C8A47B', '#B08558', '#E2CFAF', '#8E623B'];
    const sparklePalette = ['#FEF08A', '#FBCFE8', '#FFFFFF', '#FDE047'];
    const palette = cleanMode ? sparklePalette : dustPalette;
    const count = cleanMode ? 2 : 3;
    const spawned: PigGroomParticle[] = [];

    for (let i = 0; i < count; i++) {
      spawned.push({
        id: particleIdRef.current++,
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 12,
        vx: -dx * 1.4 + (Math.random() - 0.5) * 34,
        vy: -22 - Math.random() * 28,
        r: cleanMode ? 2.4 + Math.random() * 2.2 : 4 + Math.random() * 4.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        opacity: cleanMode ? 0.95 : 0.82,
        kind: cleanMode ? 'sparkle' : 'dust',
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-28), ...spawned];
    setParticles(particlesRef.current);
    ensureAnimationLoop();
  };

  const spawnTrimmedBristles = (cx: number, cy: number) => {
    const spawned: PigGroomParticle[] = [];
    for (let i = 0; i < 6; i++) {
      spawned.push({
        id: particleIdRef.current++,
        x: cx + (Math.random() - 0.5) * 16,
        y: cy + (Math.random() - 0.5) * 12,
        vx: 35 + Math.random() * 55,
        vy: -30 - Math.random() * 35,
        r: 2.2 + Math.random() * 1.4,
        color: i % 2 === 0 ? '#8C5A2B' : '#E7C89C',
        opacity: 0.95,
        kind: 'bristle',
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-24), ...spawned];
    setParticles(particlesRef.current);
    ensureAnimationLoop();
  };

  const trimTuftById = (tuftId: number) => {
    // Strictly guard: ONLY trim bristles when Clippers tool is explicitly active
    if (activeTool !== 'clippers' || completedRef.current || trimmedTuftsRef.current.includes(tuftId)) {
      return;
    }
    const tuft = BRISTLE_TUFTS.find((t) => t.id === tuftId);
    farmAudio.playSfx('harvest');
    if (tuft) {
      spawnTrimmedBristles(tuft.cx, tuft.cy);
    }
    const next = [...trimmedTuftsRef.current, tuftId];
    trimmedTuftsRef.current = next;
    setTrimmedTufts(next);
    if (next.length >= BRISTLE_TUFTS.length) {
      completedRef.current = true;
      setCompleted(true);
      onComplete(pigIndex);
    }
  };

  const handleBrushPointerAt = (x: number, y: number) => {
    setToolPos({ x, y });
    const prev = prevPointerRef.current;
    prevPointerRef.current = { x, y };

    const onPig = isPointOnPig(x, y);
    setIsDraggingOnPig(onPig);
    activeRubbingRef.current = onPig;

    if (!onPig) return;

    ensureAnimationLoop();

    if (!prev) {
      lastDirAnchorXRef.current = x;
      spawnBrushPuffs(x, y, 0, isCleanRef.current);
      return;
    }

    const dx = x - prev.x;
    const dy = y - prev.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.2) return;

    // Smooth horizontal velocity for realistic flexing bristles & handle tilt
    const clampedDx = Math.max(-18, Math.min(18, dx));
    setBrushVx((prevVx) => prevVx * 0.45 + clampedDx * 0.55);

    // Reward back-and-forth horizontal rubbing strokes across the pig
    let strokeBonus = 0;
    if (lastDirAnchorXRef.current === null) {
      lastDirAnchorXRef.current = x;
    } else {
      const deltaFromAnchor = x - lastDirAnchorXRef.current;
      if (Math.abs(deltaFromAnchor) >= 12) {
        const nextDir: -1 | 1 = deltaFromAnchor > 0 ? 1 : -1;
        if (lastHorizontalDirRef.current !== 0 && nextDir !== lastHorizontalDirRef.current) {
          strokeBonus = 22;
        }
        lastHorizontalDirRef.current = nextDir;
        lastDirAnchorXRef.current = x;
      }
    }

    // Spawn dust / mud puffs along the moving bristles
    dustSpawnCarryRef.current += dist;
    if (dustSpawnCarryRef.current >= 14) {
      dustSpawnCarryRef.current = 0;
      spawnBrushPuffs(x, y, clampedDx, isCleanRef.current);
    }

    // Happy pig oink feedback periodically while being brushed
    const now = performance.now();
    if (now - lastOinkAtRef.current > 1250) {
      lastOinkAtRef.current = now;
      farmAudio.playSfx('pig', 1.02 + (pigIndex % 3) * 0.05);
    }

    // Advance brushing clean progress ONLY (never touches bristles!)
    if (!brushCompletedRef.current && !isCleanRef.current) {
      brushDistanceRef.current = Math.min(
        PIG_BRUSH_TARGET_DISTANCE,
        brushDistanceRef.current + dist + strokeBonus
      );
      const nextPct = Math.min(
        100,
        Math.round((brushDistanceRef.current / PIG_BRUSH_TARGET_DISTANCE) * 100)
      );
      setBrushProgress(nextPct);
      if (brushDistanceRef.current >= PIG_BRUSH_TARGET_DISTANCE) {
        brushCompletedRef.current = true;
        setBrushProgress(100);
        onCompleteBrush(pigIndex);
      }
    }
  };

  const handleClippersPointerAt = (x: number, y: number) => {
    setToolPos({ x, y });
    setClipperBuzz((b) => (b + 1) % 6);
    if (completedRef.current) return;

    BRISTLE_TUFTS.forEach((t) => {
      if (Math.hypot(x - t.cx, y - t.cy) <= t.r + 12) {
        trimTuftById(t.id);
      }
    });
  };

  const handleCanvasPointer = (clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 240;

    if (activeTool === 'brush') {
      handleBrushPointerAt(x, y);
    } else {
      handleClippersPointerAt(x, y);
    }
  };

  const trimNextTuft = () => {
    if (activeTool !== 'clippers') return;
    const remaining = BRISTLE_TUFTS.find((t) => !trimmedTuftsRef.current.includes(t.id));
    if (remaining) trimTuftById(remaining.id);
  };

  const shavePct = Math.round((trimmedTufts.length / BRISTLE_TUFTS.length) * 100);
  const displayBrushPct = isClean ? 100 : brushProgress;
  const isSpotted = pigIndex % 2 === 1;
  const mudOpacity = isClean ? 1 : Math.max(0.08, 1 - (displayBrushPct / 100) * 0.92);

  // Live pig wiggle transforms driven by back-and-forth brushing
  const ws = wiggleState.strength;
  const wp = wiggleState.phase;
  const pigWiggleX = Math.sin(wp) * 2.6 * ws;
  const pigWiggleY = -Math.abs(Math.cos(wp)) * 2.1 * ws;
  const pigWiggleRot = Math.sin(wp * 1.1) * 2.4 * ws;
  const earWiggleRot = Math.sin(wp * 1.9) * 12 * ws;
  const tailWagRot = Math.sin(wp * 2.5) * 18 * ws;
  const isPigBlissful = ws > 0.12;

  // Dynamic wooden brush flexing bristles & tilt
  const bristleBend = Math.max(-7.5, Math.min(7.5, -brushVx * 0.65));
  const brushTiltDeg = Math.max(-16, Math.min(16, brushVx * 1.15));

  // Live pig status summary & toggle targets for the banner below Feed / Water / Clean
  const pigNeeds: string[] = [];
  if (!isFed) pigNeeds.push('food');
  if (!isWatered) pigNeeds.push('water');
  if (!isClean) pigNeeds.push('brushing');

  const pigDone: string[] = [];
  if (isFed) pigDone.push('fed');
  if (isWatered) pigDone.push('watered');
  if (isClean) pigDone.push('brushed clean');

  const pigHeadline =
    activeTool === 'brush'
      ? isClean
        ? `${pigName} is brushed & sparkling clean!`
        : displayBrushPct > 0
        ? `Brushing ${pigName} (${displayBrushPct}% clean)`
        : `${pigName} is ready for a back-and-forth brush!`
      : completed
      ? `${pigName} Trimmed! (+${isHappyBonus ? 2 : 1} ${isHappyBonus ? 'Bundles' : 'Bundle'} of Pig Bristles)`
      : trimmedTufts.length > 0
      ? `Trimming ${pigName}'s Bristles (${shavePct}% done)`
      : `Clippers ready for ${pigName}'s coarse bristles`;

  const pigDetail =
    pigNeeds.length === 0
      ? completed && nextReadyName
        ? `Fed, watered, brushed clean & bristles trimmed · ${health}% health. Tap Next whenever you're ready!`
        : completed
        ? `Fed, watered, brushed clean & bristles trimmed · ${health}% health.`
        : `Fed, watered & brushed clean · ${health}% health. Tap Clippers next to Brush anytime to trim bristles.`
      : pigDone.length > 0
      ? `${pigDone.map((item, idx) => (idx === 0 ? item[0].toUpperCase() + item.slice(1) : item)).join(', ')} · Still needs ${pigNeeds.join(' & ')} (${health}% health).`
      : `Needs ${pigNeeds.join(', ')} today · ${health}% health.`;

  const prevAnimalIndex = totalAnimals > 1 ? (pigIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (pigIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Pig #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Pig #${nextAnimalIndex + 1}` : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/58 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-md space-y-3">
        {/* Compact active-tool status strip */}
        <div className="rounded-xl bg-[#FFFDF7]/84 border border-[#D8C5A0]/80 px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-white shrink-0 ${
                  activeTool === 'brush' ? 'bg-[#92400E]' : 'bg-[#DB2777]'
                }`}
              >
                {activeTool === 'brush' ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <Scissors className="w-4 h-4" />
                )}
              </span>
              <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight truncate">
                {activeTool === 'brush'
                  ? isClean
                    ? `${pigName} is Sparkling Clean!`
                    : `Brush ${pigName} Back & Forth`
                  : completed
                  ? `${pigName}'s Bristles Trimmed!`
                  : `Shave / Trim ${pigName}'s Bristles`}
              </div>
            </div>
            <div
              className={`text-xs font-bold font-[var(--font-mono)] tabular-nums shrink-0 ${
                activeTool === 'brush' ? 'text-[#92400E]' : 'text-[#BE185D]'
              }`}
            >
              {activeTool === 'brush' ? `Clean: ${displayBrushPct}%` : `Bristles: ${shavePct}%`}
            </div>
          </div>
        </div>

        <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/18 p-2 sm:p-3 overflow-hidden">
          <div className="relative w-full max-w-[440px] mx-auto">
            <svg
              ref={svgRef}
              viewBox="0 0 360 240"
              onPointerDown={(e) => {
                if (activeTool === 'clippers' && completedRef.current) return;
                pointerActiveRef.current = true;
                prevPointerRef.current = null;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore pointer capture errors on synthetic touch/mouse events
                }
                handleCanvasPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!pointerActiveRef.current) return;
                if (activeTool === 'clippers' && completedRef.current) return;
                handleCanvasPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                pointerActiveRef.current = false;
                prevPointerRef.current = null;
                activeRubbingRef.current = false;
                setIsDraggingOnPig(false);
                setToolPos(null);
                setBrushVx(0);
              }}
              onPointerCancel={() => {
                pointerActiveRef.current = false;
                prevPointerRef.current = null;
                activeRubbingRef.current = false;
                setIsDraggingOnPig(false);
                setToolPos(null);
                setBrushVx(0);
              }}
              className={`w-full block select-none touch-none drop-shadow-[0_4px_10px_rgba(32,20,8,0.22)] ${
                activeTool === 'brush'
                  ? isDraggingOnPig
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-crosshair'
              }`}
              role="img"
              aria-label={
                activeTool === 'brush'
                  ? `Interactive brushing station for ${pigName}. Drag back and forth to brush.`
                  : `Interactive bristle clippers station for ${pigName}. Drag clippers across tufts to trim.`
              }
            >
              {/* Sheer wooden pig pen & translucent straw floor so the real pig barn scenery shines through */}
              <rect x="8" y="8" width="344" height="148" rx="12" fill="#FFF8E8" fillOpacity="0.14" stroke="#BA9C6D" strokeOpacity="0.45" strokeWidth="1.5" />
              <line x1="8" y1="68" x2="352" y2="68" stroke="#C9AA79" strokeOpacity="0.34" strokeWidth="5" />
              <line x1="8" y1="114" x2="352" y2="114" stroke="#C9AA79" strokeOpacity="0.34" strokeWidth="5" />
              <rect x="8" y="156" width="344" height="76" rx="10" fill="#E6CA8F" fillOpacity="0.46" stroke="#BA995D" strokeOpacity="0.5" strokeWidth="1.5" />

              {/* Pig Legs & Hooves (planted gently on straw while torso & head wiggle happily!) */}
              <rect x="130" y="138" width="13" height="44" rx="5" fill="#F6B5BE" stroke="#9D4E59" strokeWidth="1.8" />
              <rect x="154" y="142" width="13" height="40" rx="5" fill="#F0A3AE" stroke="#9D4E59" strokeWidth="1.8" />
              <rect x="200" y="142" width="13" height="40" rx="5" fill="#F0A3AE" stroke="#9D4E59" strokeWidth="1.8" />
              <rect x="220" y="138" width="13" height="44" rx="5" fill="#F6B5BE" stroke="#9D4E59" strokeWidth="1.8" />
              {[129, 153, 199, 219].map((hx) => (
                <rect key={hx} x={hx} y="177" width="15" height="6" rx="2.5" fill="#4A2D2F" />
              ))}

              {/* Animated Happy Wiggle Pig Group */}
              <g
                transform={`translate(${pigWiggleX.toFixed(2)}, ${pigWiggleY.toFixed(2)}) rotate(${pigWiggleRot.toFixed(2)} 180 116)`}
              >
                {/* Curly Pig Tail (wags happily while being brushed!) */}
                <g transform={`rotate(${tailWagRot.toFixed(2)} 244 106)`}>
                  <path
                    d="M244 104 Q264 96 258 112 Q254 120 264 118"
                    fill="none"
                    stroke="#D97B8A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Plump Pink Pig Body */}
                <ellipse cx="180" cy="112" rx="68" ry="40" fill="#FBC8CE" stroke="#9D4E59" strokeWidth="2.3" />
                {isSpotted && (
                  <g fill="#7C564B" opacity="0.55">
                    <ellipse cx="164" cy="108" rx="18" ry="13" />
                    <ellipse cx="212" cy="116" rx="14" ry="11" />
                  </g>
                )}

                {/* Pig Head, Bouncing Floppy Ear, Snout & Blissful Wiggle Expression */}
                <g transform="translate(96, 108)">
                  <circle cx="0" cy="0" r="24" fill="#FBC8CE" stroke="#9D4E59" strokeWidth="2.2" />
                  <g transform={`rotate(${earWiggleRot.toFixed(2)} 4 -18)`}>
                    <path d="M4 -20 Q20 -26 20 -6 Q10 -4 4 -20 Z" fill="#F4A5AE" stroke="#9D4E59" strokeWidth="1.8" />
                  </g>
                  <ellipse cx="-20" cy="5" rx="11" ry="8.5" fill="#F48FB1" stroke="#9D4E59" strokeWidth="2" />
                  <ellipse cx="-23" cy="5" rx="2" ry="3.2" fill="#7B2D3E" />
                  <ellipse cx="-17" cy="5" rx="2" ry="3.2" fill="#7B2D3E" />

                  {/* Rosy cheek blush when happily brushed */}
                  {(isPigBlissful || isClean) && (
                    <ellipse
                      cx="-3"
                      cy="4"
                      rx="5.5"
                      ry="3.2"
                      fill="#F472B6"
                      opacity={isPigBlissful ? 0.58 : 0.34}
                    />
                  )}

                  {/* Happy squinting arc eye while being brushed, bright eye otherwise */}
                  {isPigBlissful ? (
                    <path
                      d="M-10 -4 Q-6 -9 -2 -4"
                      fill="none"
                      stroke="#1C1917"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  ) : (
                    <>
                      <circle cx="-6" cy="-5" r="2.7" fill="#1C1917" />
                      <circle cx="-5.2" cy="-5.8" r="0.8" fill="#FFFFFF" />
                    </>
                  )}

                  {(isPigBlissful || isClean || completed) && (
                    <path
                      d="M-12 10 Q-5 16 2 10"
                      stroke="#7B2D3E"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                    />
                  )}
                </g>

                {/* Happy little heart / motion lines above pig during brush wiggle */}
                {isPigBlissful && (
                  <g pointerEvents="none" opacity={Math.min(0.95, ws)}>
                    <path
                      d="M78 76 Q82 70 86 76"
                      fill="none"
                      stroke="#F472B6"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M258 88 Q265 92 263 100"
                      fill="none"
                      stroke="#EC4899"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* Thick Coarse Bristle Tufts — NEVER harvested by Brush, ONLY trimmable when Clippers tool is active */}
                {BRISTLE_TUFTS.map((tuft) => {
                  if (trimmedTufts.includes(tuft.id)) return null;
                  const showClipGuide = activeTool === 'clippers' && !completed;
                  return (
                    <g key={tuft.id} className={showClipGuide ? 'cursor-crosshair' : 'pointer-events-none'}>
                      {showClipGuide && (
                        <circle
                          cx={tuft.cx}
                          cy={tuft.cy}
                          r={tuft.r * 0.98}
                          fill="none"
                          stroke="#DB2777"
                          strokeWidth="1.6"
                          strokeDasharray="4 3"
                          opacity="0.85"
                        />
                      )}
                      <circle
                        cx={tuft.cx}
                        cy={tuft.cy}
                        r={tuft.r * 0.85}
                        fill="#F5DFC2"
                        opacity="0.92"
                        stroke="#A67442"
                        strokeWidth="1.8"
                      />
                      <line x1={tuft.cx - 8} y1={tuft.cy + 4} x2={tuft.cx - 12} y2={tuft.cy - 8} stroke="#8C5A2B" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1={tuft.cx} y1={tuft.cy + 5} x2={tuft.cx} y2={tuft.cy - 9} stroke="#8C5A2B" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1={tuft.cx + 8} y1={tuft.cy + 4} x2={tuft.cx + 12} y2={tuft.cy - 8} stroke="#8C5A2B" strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                  );
                })}

                {/* Mud splashes fade away progressively as you rub back & forth; sparkle layer shines when clean */}
                <g opacity={mudOpacity}>
                  <AnimalCleanlinessLayer
                    species="pigs"
                    isClean={isClean}
                    justCleaned={justCleaned}
                  />
                </g>
              </g>

              {/* Woven Bristle Basket filling up on the right (ONLY fills when using Clippers!) */}
              <g transform="translate(264, 134)">
                {trimmedTufts.map((id, i) => {
                  const bx = 18 + (i % 3) * 18;
                  const by = 22 - Math.floor(i / 3) * 11;
                  return (
                    <g key={id}>
                      <circle cx={bx} cy={by} r="11" fill="#F3D8B1" stroke="#8C5A2B" strokeWidth="1.5" />
                      <line x1={bx - 4} y1={by + 3} x2={bx + 4} y2={by - 4} stroke="#7A4C1E" strokeWidth="1.5" />
                    </g>
                  );
                })}
                <path d="M4 26 L68 26 L60 72 Q36 78 12 72 Z" fill="#C48844" stroke="#7A4C1E" strokeWidth="2.2" />
                <line x1="8" y1="42" x2="64" y2="42" stroke="#9B662D" strokeWidth="2" />
                <line x1="11" y1="56" x2="61" y2="56" stroke="#9B662D" strokeWidth="2" />
                <rect x="2" y="22" width="68" height="8" rx="4" fill="#AE7232" stroke="#7A4C1E" strokeWidth="1.8" />
                <text x="36" y="88" textAnchor="middle" fill="#4A321F" fontSize="9.5" fontWeight="700">
                  Bristle Basket
                </text>
              </g>

              {/* Live Dust Puffs, Sparkle Puffs & Trimmed Bristle Flecks */}
              <g pointerEvents="none">
                {particles.map((p) =>
                  p.kind === 'dust' ? (
                    <g key={p.id} opacity={p.opacity}>
                      <circle cx={p.x} cy={p.y} r={p.r} fill={p.color} />
                      <circle cx={p.x + p.r * 0.55} cy={p.y - p.r * 0.3} r={p.r * 0.65} fill={p.color} />
                    </g>
                  ) : p.kind === 'sparkle' ? (
                    <path
                      key={p.id}
                      d={`M${p.x} ${p.y - p.r * 1.4} L${p.x + p.r * 0.45} ${p.y - p.r * 0.45} L${p.x + p.r * 1.4} ${p.y} L${p.x + p.r * 0.45} ${p.y + p.r * 0.45} L${p.x} ${p.y + p.r * 1.4} L${p.x - p.r * 0.45} ${p.y + p.r * 0.45} L${p.x - p.r * 1.4} ${p.y} L${p.x - p.r * 0.45} ${p.y - p.r * 0.45} Z`}
                      fill={p.color}
                      opacity={p.opacity}
                    />
                  ) : (
                    <line
                      key={p.id}
                      x1={p.x - 3}
                      y1={p.y - 2}
                      x2={p.x + 3}
                      y2={p.y + 3}
                      stroke={p.color}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      opacity={p.opacity}
                    />
                  )
                )}
              </g>

              {/* Interactive Tool Cursor: Wooden Grooming Brush with Flexing Moving Bristles */}
              {activeTool === 'brush' && toolPos && (
                <g
                  pointerEvents="none"
                  transform={`translate(${toolPos.x}, ${toolPos.y}) rotate(${brushTiltDeg.toFixed(1)}) translate(-22, -16)`}
                >
                  {/* Moving flexible bristles bending opposite drag direction */}
                  {[6, 10, 14, 18, 22, 26, 30, 34, 38].map((bx, idx) => {
                    const ripple = isDraggingOnPig ? Math.sin(wp * 2.2 + idx * 0.9) * 1.8 : 0;
                    const tipX = bx + bristleBend + ripple;
                    return (
                      <path
                        key={bx}
                        d={`M${bx} 13 Q${(bx + bristleBend * 0.45).toFixed(1)} 19 ${tipX.toFixed(1)} 25`}
                        fill="none"
                        stroke={idx % 2 === 0 ? '#D97706' : '#B45309'}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  {/* Bristle cushion strip */}
                  <rect x="4" y="10" width="36" height="4.5" rx="2" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
                  {/* Curved wooden brush back */}
                  <path
                    d="M2 10 Q2 1 14 1 L30 1 Q42 1 42 10 Z"
                    fill="#92400E"
                    stroke="#FFFDF7"
                    strokeWidth="1.4"
                  />
                  {/* Leather hand strap */}
                  <path
                    d="M12 3 Q22 -2 32 3"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Interactive Tool Cursor: Farm Clippers (ONLY shown when Clippers tool is active) */}
              {activeTool === 'clippers' && toolPos && !completed && (
                <g
                  pointerEvents="none"
                  transform={`translate(${toolPos.x - 16}, ${toolPos.y - 16}) rotate(-28 16 16)`}
                >
                  {/* Oscillating steel clipper teeth */}
                  <g transform={`translate(${clipperBuzz % 2 === 0 ? -1.2 : 1.2}, 0)`}>
                    <rect x="4" y="1" width="24" height="7" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" />
                    {[7, 11, 15, 19, 23, 27].map((tx) => (
                      <line key={tx} x1={tx} y1="1" x2={tx} y2="-3" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
                    ))}
                  </g>
                  {/* Clippers body & grip */}
                  <rect x="6" y="7" width="20" height="24" rx="6" fill="#DB2777" stroke="#FFFDF7" strokeWidth="1.5" />
                  <rect x="10" y="12" width="12" height="10" rx="3" fill="#9D174D" />
                  <circle cx="16" cy="26" r="2.2" fill="#FDE047" />
                </g>
              )}
            </svg>
          </div>

          {/* Live Back-and-Forth Brushing Progress Bar (when Brush is active and pig isn't clean yet) */}
          {activeTool === 'brush' && !isClean && (
            <div className="mt-2 max-w-md mx-auto rounded-xl bg-[#FFFDF7]/90 border border-[#E6BE78] px-3 py-2">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#78350F] mb-1">
                <span>Rub the brush back & forth across {pigName}</span>
                <span className="font-[var(--font-mono)] tabular-nums">{displayBrushPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#F3E5C8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D97706] to-[#2D5A27] transition-[width] duration-100"
                  style={{ width: `${displayBrushPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Feed, Water & Brush buttons directly under the pig */}
          {careControls && <div className="mt-2.5">{careControls}</div>}

          {/* Clippers-only accessible trim action — NEVER shown in Brush mode so brushing never shaves! */}
          {activeTool === 'clippers' && !completed && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={trimNextTuft}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] active:scale-95 text-xs sm:text-sm font-extrabold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer transition-transform whitespace-nowrap"
              >
                <Scissors className="w-4 h-4 shrink-0" />
                <span>
                  Trim Bristle Tuft ({trimmedTufts.length}/{BRISTLE_TUFTS.length})
                </span>
              </button>
            </div>
          )}

          {/* Clear step-specific helper banner */}
          <div className="mt-2 flex justify-center">
            {activeTool === 'brush' ? (
              !isClean ? (
                <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/86 border border-[#D8C5A0]/75 rounded-lg px-3 py-1.5">
                  Drag your finger or mouse back and forth across {pigName} to brush away the mud! Brushing only cleans — it never shaves bristles.
                </p>
              ) : (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {completed
                      ? `${pigName} is sparkling clean and bristles are trimmed!`
                      : `${pigName} is brushed & rosy clean! Keep rubbing for wiggles, or tap Clippers next to Brush below to trim bristles.`}
                  </span>
                </div>
              )
            ) : !completed ? (
              <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/86 border border-[#F9A8D4]/80 rounded-lg px-3 py-1.5">
                Drag or tap the clippers over each bristle tuft on {pigName} (or tap Trim Bristle Tuft above) to harvest all {BRISTLE_TUFTS.length} tufts!
              </p>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {pigNeeds.length > 0
                    ? `Pig Bristles collected! Tap Brush below to clean, or finish care anytime.`
                    : nextReadyName
                    ? `${pigName} is all done! Tap Next below whenever you're ready for ${nextReadyName}.`
                    : `${pigName} is all done! Craft a Handmade Horse Brush at the workbench below.`}
                </span>
              </div>
            )}
          </div>

          {/* Live Status & Pig Herd Toggle Banner — placed right below Feed, Water, Clean */}
          <div
            className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
              completed && pigNeeds.length === 0
                ? 'border-[#B7DFB0] bg-[#ECF8E9]'
                : completed || isClean
                ? 'border-[#B7DFB0] bg-[#F2FAF0]'
                : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
            }`}
          >
            <div className="flex items-start gap-2 min-w-0">
              {completed && isClean ? (
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div
                  className={`text-xs sm:text-sm font-bold leading-snug ${
                    completed && isClean ? 'text-[#15803D]' : 'text-[#263A1F]'
                  }`}
                >
                  {pigHeadline}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                  {pigDetail}
                </div>
              </div>
            </div>

            {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('pig', 0.92 + (prevAnimalIndex % 4) * 0.06);
                    onSwitchAnimal(prevAnimalIndex);
                  }}
                  aria-label={`Previous pig: ${prevAnimalName}`}
                  title={`Previous: ${prevAnimalName}`}
                  className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                    <AnimalIcon type="pigs" variant={prevAnimalIndex} className="w-6 h-6" />
                  </span>
                  <span className="hidden sm:inline">{prevAnimalName}</span>
                </button>

                <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                  {pigIndex + 1}/{totalAnimals}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('pig', 0.92 + (nextAnimalIndex % 4) * 0.06);
                    onSwitchAnimal(nextAnimalIndex);
                  }}
                  aria-label={`Next pig: ${nextAnimalName}`}
                  className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                    <AnimalIcon type="pigs" variant={nextAnimalIndex} className="w-6 h-6" />
                  </span>
                  <span>Next: {nextAnimalName}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Farm Brush Workbench: Basket of Bristles -> Basket of Brushes ($0 Free!) */}
      <div className="rounded-2xl border-2 border-[#FFFDF7]/60 bg-[#FAF3E4]/78 backdrop-blur-xs p-4 shadow-md space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#B45309] text-white flex items-center justify-center shrink-0">
              <Hammer className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight">
                Farm Brush Workbench (Make Horse Brushes!)
              </h3>
              <p className="text-xs font-medium text-[#5C4B3A]">
                Turn your <strong>Basket of Bristles</strong> into a <strong>Basket of Horse Brushes</strong> for free — required to brush your horses!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold font-[var(--font-mono)] tabular-nums text-[#4A321F] shrink-0">
            <span>Bristles: {pigBristles}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#2D5A27]">Brushes: {horseBrushes}</span>
          </div>
        </div>

        {/* Visual Basket of Bristles -> Basket of Brushes Transformation Stage */}
        <div className="rounded-2xl border border-[#DFC9A4] bg-[#FFFDF7]/90 p-3 sm:p-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 max-w-2xl mx-auto">
            {/* 1. Basket of Bristles */}
            <div className="rounded-xl border border-[#E5D3B3] bg-[#FAF2E3] px-2.5 py-2 flex flex-col items-center text-center">
              <WorkbenchBristleBasketSvg
                count={pigBristles}
                className="w-[82px] h-[60px] sm:w-[100px] sm:h-[72px] drop-shadow-sm overflow-visible"
              />
              <div className="mt-1 text-xs sm:text-sm font-extrabold text-[#5C3A1C] leading-tight">
                Basket of Bristles
              </div>
              <div className="mt-0.5 inline-flex items-center rounded-md bg-[#F3DFC1] px-2 py-0.5 text-[11px] font-bold font-[var(--font-mono)] tabular-nums text-[#78350F]">
                {pigBristles} {pigBristles === 1 ? 'bundle' : 'bundles'}
              </div>
            </div>

            {/* Center Visual Craft Arrow / 1-Tap Turn-Into-Brush Action */}
            <button
              type="button"
              disabled={pigBristles < 1}
              onClick={onCraftHorseBrush}
              title={
                pigBristles >= 1
                  ? 'Turn 1 Bristle into 1 Horse Brush ($0 Free!)'
                  : 'Use Clippers on a pig first to fill your Basket of Bristles'
              }
              className={`group rounded-2xl px-2.5 sm:px-3.5 py-2 flex flex-col items-center justify-center gap-1 transition-all ${
                pigBristles >= 1
                  ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white shadow-sm cursor-pointer active:scale-95'
                  : 'bg-[#EFE6D4] text-[#7A6855] border border-[#D8C5A0] cursor-not-allowed opacity-75'
              }`}
            >
              <Hammer className="w-4 h-4 sm:w-5 sm:h-5" />
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-0.5 transition-transform" />
              <span className="text-[10px] sm:text-[11px] font-extrabold leading-tight whitespace-nowrap">
                {pigBristles >= 1 ? 'Make Brush!' : 'Need Bristles'}
              </span>
            </button>

            {/* 2. Basket of Brushes */}
            <div
              className={`rounded-xl border px-2.5 py-2 flex flex-col items-center text-center transition-colors ${
                justCraftedBrush
                  ? 'border-[#2D5A27] bg-[#E8F6E5] ring-2 ring-[#4ADE80]/50'
                  : 'border-[#BBD9B4] bg-[#F1F9EF]'
              }`}
            >
              <WorkbenchBrushBasketSvg
                count={horseBrushes}
                justCrafted={justCraftedBrush}
                className="w-[82px] h-[60px] sm:w-[100px] sm:h-[72px] drop-shadow-sm overflow-visible"
              />
              <div className="mt-1 text-xs sm:text-sm font-extrabold text-[#1E4E24] leading-tight">
                Basket of Brushes
              </div>
              <div className="mt-0.5 inline-flex items-center rounded-md bg-[#DCF0D7] px-2 py-0.5 text-[11px] font-bold font-[var(--font-mono)] tabular-nums text-[#15803D]">
                {horseBrushes} {horseBrushes === 1 ? 'brush' : 'brushes'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={pigBristles < 1}
            onClick={onCraftHorseBrush}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
          >
            <Hammer className="w-4 h-4 shrink-0" />
            <span>
              {pigBristles >= 1
                ? 'Craft 1 Handmade Horse Brush (1 Bristle · $0 Free)'
                : 'Use Clippers on a Pig to Fill Bristles Basket'}
            </span>
          </button>

          <button
            type="button"
            disabled={coins < STORE_HORSE_BRUSH_COST}
            onClick={onBuyHorseBrush}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>Buy Brush (${STORE_HORSE_BRUSH_COST})</span>
          </button>

          {horsesUnlocked && (
            <button
              type="button"
              onClick={onGoToHorses}
              className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] hover:bg-[#FDE68A] text-xs sm:text-sm font-bold text-[#78350F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Go Brush Horses ({horseBrushes} {horseBrushes === 1 ? 'Brush' : 'Brushes'})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. MEADOW SHEEPDOG PASTURE: Realistic Animated Border Collie (Fetch, Herd, Belly Rub!)
 * ========================================================================== */
const SheepdogPlayStation: React.FC<{
  dogIndex: number;
  dogName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyPlayedToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  isBrushing?: boolean;
  health: number;
  sheepHappiness: number;
  goatHappiness: number;
  nextReadyName: string | null;
  onComplete: (idx: number) => void;
  onSwitchAnimal: (idx: number) => void;
  onBark: () => void;
  careControls?: React.ReactNode;
}> = ({
  dogIndex,
  dogName,
  totalAnimals,
  animalNames,
  alreadyPlayedToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  isBrushing = false,
  health,
  sheepHappiness,
  goatHappiness,
  nextReadyName,
  onComplete,
  onSwitchAnimal,
  onBark,
  careControls,
}) => {
  const [fetched, setFetched] = useState(false);
  const [herded, setHerded] = useState(false);
  const [petted, setPetted] = useState(false);
  const [animPose, setAnimPose] = useState<'idle' | 'fetch' | 'herd' | 'pet'>('idle');
  const [animStep, setAnimStep] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const poseTimerRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);

  const stopAnimationTimers = () => {
    if (poseTimerRef.current) {
      window.clearTimeout(poseTimerRef.current);
      poseTimerRef.current = null;
    }
    if (tickIntervalRef.current) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  };

  useEffect(() => {
    setFetched(false);
    setHerded(false);
    setPetted(false);
    setAnimPose('idle');
    setAnimStep(0);
    setSessionDone(false);
    stopAnimationTimers();
  }, [dogIndex]);

  useEffect(() => {
    return () => {
      stopAnimationTimers();
    };
  }, []);

  useEffect(() => {
    if (fetched && herded && petted && !sessionDone) {
      setSessionDone(true);
      onComplete(dogIndex);
    }
  }, [fetched, herded, petted, sessionDone, dogIndex, onComplete]);

  const triggerPose = (pose: 'fetch' | 'herd' | 'pet') => {
    stopAnimationTimers();
    setAnimPose(pose);
    setAnimStep(0);
    onBark();

    const tickMs = pose === 'pet' ? 200 : 185;
    const totalDuration = pose === 'pet' ? 3000 : pose === 'herd' ? 2600 : 2500;

    tickIntervalRef.current = window.setInterval(() => {
      setAnimStep((prev) => prev + 1);
    }, tickMs);

    poseTimerRef.current = window.setTimeout(() => {
      stopAnimationTimers();
      setAnimPose('idle');
      setAnimStep(0);
    }, totalDuration);
  };

  const isBellyRub = animPose === 'pet';

  // Compute realistic multi-step coordinates, facing direction, and leg gait for Fetch & Herd!
  let dogX = 166;
  let dogY = 148;
  let facingRight = true;
  let stridePhase = 0; // -1 | 0 | 1
  let carryingStick = false;
  let stickPos: { x: number; y: number; rot: number } | null = null;
  let flockTightness = 0; // 0 = spread out, 1 = gathered neatly

  if (animPose === 'fetch') {
    // 0-2: stick arcs right, 1-5: dog sprints right, 6: catches stick, 7-12: dog bounds back with stick
    const fetchDogPoints: Array<{ x: number; y: number; right: boolean }> = [
      { x: 166, y: 148, right: true },
      { x: 196, y: 144, right: true },
      { x: 230, y: 147, right: true },
      { x: 266, y: 142, right: true },
      { x: 300, y: 146, right: true },
      { x: 326, y: 148, right: true },
      { x: 320, y: 146, right: false },
      { x: 288, y: 142, right: false },
      { x: 254, y: 146, right: false },
      { x: 222, y: 142, right: false },
      { x: 192, y: 146, right: false },
      { x: 170, y: 148, right: false },
    ];
    const p = fetchDogPoints[Math.min(animStep, fetchDogPoints.length - 1)];
    dogX = p.x;
    dogY = p.y;
    facingRight = p.right;
    stridePhase = animStep % 2 === 0 ? 1 : -1;
    carryingStick = animStep >= 6;

    if (animStep < 6) {
      const stickArc: Array<{ x: number; y: number; rot: number }> = [
        { x: 128, y: 112, rot: -25 },
        { x: 205, y: 66, rot: 15 },
        { x: 282, y: 78, rot: 45 },
        { x: 344, y: 132, rot: 18 },
        { x: 354, y: 164, rot: 8 },
        { x: 352, y: 166, rot: 4 },
      ];
      stickPos = stickArc[Math.min(animStep, stickArc.length - 1)];
    }
  } else if (animPose === 'herd') {
    // Dog circles behind the grazing sheep to gather them neatly, then takes proud guard stance
    const herdPath: Array<{ x: number; y: number; right: boolean; tight: number }> = [
      { x: 178, y: 146, right: true, tight: 0.15 },
      { x: 222, y: 132, right: true, tight: 0.25 },
      { x: 274, y: 116, right: true, tight: 0.45 },
      { x: 334, y: 112, right: true, tight: 0.65 },
      { x: 368, y: 126, right: false, tight: 0.85 },
      { x: 356, y: 154, right: false, tight: 0.95 },
      { x: 312, y: 164, right: false, tight: 1 },
      { x: 264, y: 158, right: false, tight: 1 },
      { x: 224, y: 150, right: true, tight: 1 },
      { x: 214, y: 148, right: true, tight: 1 },
    ];
    const p = herdPath[Math.min(animStep, herdPath.length - 1)];
    dogX = p.x;
    dogY = p.y;
    facingRight = p.right;
    flockTightness = p.tight;
    stridePhase = animStep < 9 ? (animStep % 2 === 0 ? 1 : -1) : 0;
  } else if (animPose === 'pet') {
    dogX = 200;
    dogY = 158;
    stridePhase = animStep % 2 === 0 ? 1 : -1;
  }

  const poseCaption =
    animPose === 'pet'
      ? `${dogName} rolled upside down kicking paws for belly rubs!`
      : animPose === 'fetch'
      ? carryingStick
        ? `${dogName} caught the stick and is bounding right back!`
        : `${dogName} is sprinting after the fetch stick!`
      : animPose === 'herd'
      ? `${dogName} is circling & gathering the flock safely together!`
      : `Tap ${dogName} anytime for upside-down belly rubs!`;

  const sheepPositions = [
    { baseX: 282, gatherX: 272, y: 122 },
    { baseX: 326, gatherX: 298, y: 132 },
    { baseX: 366, gatherX: 322, y: 124 },
  ];

  const tailWag = animPose === 'idle' ? 0 : animStep % 2 === 0 ? -9 : 9;
  const kickShift = animStep % 2 === 0 ? -6 : 6;

  // Live sheepdog status summary & toggle targets for the banner below Feed / Water / Clean
  const dogNeeds: string[] = [];
  if (!isFed) dogNeeds.push('food');
  if (!isWatered) dogNeeds.push('water');
  if (!isClean) dogNeeds.push('cleaning');

  const dogDone: string[] = [];
  if (isFed) dogDone.push('fed');
  if (isWatered) dogDone.push('watered');
  if (isClean) dogDone.push('sparkling clean');

  const dogPlayedToday = sessionDone || alreadyPlayedToday;
  const dogHeadline = dogPlayedToday
    ? `${dogName} Guarded the Meadow! (Sheep ${sheepHappiness}% · Goats ${goatHappiness}%)`
    : fetched || herded || petted
    ? `Playing with ${dogName} (${[fetched, herded, petted].filter(Boolean).length}/3 games)`
    : `${dogName} is ready to play & herd`;

  const dogDetail =
    dogNeeds.length === 0
      ? dogPlayedToday && nextReadyName
        ? `Fed, watered, and sparkling clean · ${health}% health. Tap Next whenever you're ready!`
        : `Fed, watered, and sparkling clean · ${health}% health.`
      : dogDone.length > 0
      ? `${dogDone.map((item, idx) => (idx === 0 ? item[0].toUpperCase() + item.slice(1) : item)).join(', ')} · Still needs ${dogNeeds.join(' & ')} (${health}% health).`
      : `Needs ${dogNeeds.join(', ')} today · ${health}% health.`;

  const prevAnimalIndex = totalAnimals > 1 ? (dogIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (dogIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Sheepdog #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Sheepdog #${nextAnimalIndex + 1}` : null;

  return (
    <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/58 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/76 border border-[#D8C5A0]/70 px-3 py-2">
        <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight">
          Play &amp; Herd with {dogName} the Border Collie
        </div>
        <div className="text-xs font-bold font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
          Sheep {sheepHappiness}% · Goats {goatHappiness}%
        </div>
      </div>

      {/* Sheer Transparent Sunny Pasture Stage — Real Scenic Meadow Background Shines Through! */}
      <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/16 p-2 sm:p-3 overflow-hidden">
        <div className="relative w-full max-w-[540px] mx-auto">
          <svg
            viewBox="0 0 420 220"
            onClick={() => {
              setPetted(true);
              triggerPose('pet');
            }}
            className="w-full block select-none cursor-pointer drop-shadow-[0_4px_10px_rgba(24,38,14,0.28)]"
            role="img"
            aria-label={`Interactive animated Border Collie sheepdog meadow with ${dogName}`}
          >
          <defs>
            <linearGradient id="collieBlackCoat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#262A30" />
              <stop offset="45%" stopColor="#14171C" />
              <stop offset="100%" stopColor="#0D1014" />
            </linearGradient>
            <linearGradient id="collieCreamRuff" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="55%" stopColor="#F5E4CC" />
              <stop offset="100%" stopColor="#E4C399" />
            </linearGradient>
          </defs>

          {/* Soft translucent pasture ground strip so the real scenic meadow shines right behind the dog */}
          <ellipse cx="210" cy="186" rx="198" ry="34" fill="#6AA84F" fillOpacity="0.34" />
          <ellipse cx="210" cy="196" rx="176" ry="20" fill="#528A3B" fillOpacity="0.26" />

          {/* Grazing Fluffy Flock — trotting neatly together during Herd & Guard! */}
          {sheepPositions.map((sp, idx) => {
            const sx = sp.baseX + (sp.gatherX - sp.baseX) * flockTightness;
            const hopY = animPose === 'herd' && animStep % 2 === idx % 2 ? -3 : 0;
            return (
              <g
                key={idx}
                transform={`translate(${sx}, ${sp.y + hopY})`}
                style={{ transition: 'transform 190ms ease-out' }}
              >
                <ellipse cx="4" cy="14" rx="13" ry="3.5" fill="rgba(25, 42, 16, 0.25)" />
                <line x1="-2" y1="6" x2="-2" y2="14" stroke="#3F3A36" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="8" y1="6" x2="8" y2="14" stroke="#3F3A36" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="-1" cy="0" r="10.5" fill="#FFFDF8" stroke="#A8A29E" strokeWidth="1.2" />
                <circle cx="9" cy="-1" r="9.5" fill="#FFFDF8" stroke="#A8A29E" strokeWidth="1" />
                <circle cx="4" cy="-6" r="8" fill="#FAF6EE" />
                <ellipse cx="-10" cy="2" rx="6" ry="4.5" fill="#3F3A36" />
                <circle cx="-12" cy="1" r="1" fill="#FFFFFF" />
                {flockTightness >= 0.85 && (
                  <text x="2" y="-16" fontSize="11" fill="#FDE047" textAnchor="middle">
                    ✦
                  </text>
                )}
              </g>
            );
          })}

          {/* Thrown Wooden Fetch Stick flying in an arc across the meadow */}
          {stickPos && (
            <g
              transform={`translate(${stickPos.x}, ${stickPos.y}) rotate(${stickPos.rot})`}
              style={{ transition: 'transform 175ms linear' }}
            >
              <line x1="-15" y1="0" x2="15" y2="0" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="2" y1="-1" x2="9" y2="-7" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {/* Realistic Fluffy Border Collie Sheepdog modeled on user's photo! */}
          <g
            transform={`translate(${dogX}, ${dogY})`}
            style={{ transition: 'transform 185ms ease-out' }}
          >
            {/* Soft grass shadow */}
            <ellipse
              cx="0"
              cy={isBellyRub ? 28 : 42}
              rx={isBellyRub ? 54 : 48}
              ry="9"
              fill="rgba(22, 38, 14, 0.30)"
            />

            {isBellyRub ? (
              /* UPSIDE-DOWN BELLY RUB POSE: Fluffy Border Collie rolled onto its back, speckled white paws kicking! */
              <g>
                {/* Wagging fluffy black & cream-plumed tail on left */}
                <g transform={`rotate(${tailWag * 1.1} -44 10)`} style={{ transition: 'transform 180ms ease-in-out' }}>
                  <path
                    d="M-40 12 Q-66 16 -72 -4 Q-60 -10 -48 2 Z"
                    fill="url(#collieBlackCoat)"
                    stroke="#0F172A"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M-64 6 Q-78 4 -75 -9 Q-64 -11 -59 1 Z"
                    fill="#F7E8D0"
                    stroke="#D6BC96"
                    strokeWidth="1"
                  />
                </g>

                {/* Four feathered white paws with subtle black speckles kicking happily up in the air! */}
                {/* Back left paw */}
                <g transform={`rotate(${kickShift} -26 -2)`} style={{ transition: 'transform 180ms ease-in-out' }}>
                  <path d="M-26 2 Q-34 -18 -24 -32" fill="none" stroke="#181C22" strokeWidth="11" strokeLinecap="round" />
                  <path d="M-29 -14 Q-30 -26 -22 -34" fill="none" stroke="#FFFDF9" strokeWidth="9.5" strokeLinecap="round" />
                  <circle cx="-21" cy="-35" r="5" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.2" />
                  <circle cx="-25" cy="-23" r="1.2" fill="#475569" />
                  <circle cx="-28" cy="-18" r="1" fill="#475569" />
                </g>
                {/* Back right paw */}
                <g transform={`rotate(${-kickShift} -10 -4)`} style={{ transition: 'transform 180ms ease-in-out' }}>
                  <path d="M-12 0 Q-14 -22 -4 -34" fill="none" stroke="#FFFDF9" strokeWidth="10" strokeLinecap="round" />
                  <circle cx="-3" cy="-35" r="5" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.2" />
                  <circle cx="-9" cy="-22" r="1.2" fill="#475569" />
                </g>
                {/* Front left paw (bent playfully over tummy) */}
                <g transform={`rotate(${-kickShift * 1.1} 16 -4)`} style={{ transition: 'transform 180ms ease-in-out' }}>
                  <path d="M16 0 Q14 -24 25 -32" fill="none" stroke="#FFFDF9" strokeWidth="10" strokeLinecap="round" />
                  <circle cx="26" cy="-33" r="5" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.2" />
                  <circle cx="19" cy="-18" r="1.3" fill="#475569" />
                  <circle cx="17" cy="-12" r="1.1" fill="#475569" />
                </g>
                {/* Front right paw */}
                <g transform={`rotate(${kickShift * 1.1} 28 -2)`} style={{ transition: 'transform 180ms ease-in-out' }}>
                  <path d="M28 2 Q38 -18 46 -24" fill="none" stroke="#FFFDF9" strokeWidth="9.5" strokeLinecap="round" />
                  <circle cx="47" cy="-25" r="4.8" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.2" />
                  <circle cx="37" cy="-14" r="1.2" fill="#475569" />
                </g>

                {/* Plush fluffy jet-black back resting on the grass */}
                <path
                  d="M-46 12 Q-42 29 -12 29 Q18 31 40 20 Q46 8 34 -2 Q8 -10 -24 -6 Q-46 -2 -46 12 Z"
                  fill="url(#collieBlackCoat)"
                  stroke="#0B0E12"
                  strokeWidth="1.6"
                />
                {/* Fluffy feathered snow-white & warm-cream belly facing upward! */}
                <path
                  d="M-28 8 Q-12 -10 12 -9 Q28 -6 32 6 Q16 16 -6 16 Q-22 15 -28 8 Z"
                  fill="url(#collieCreamRuff)"
                />
                {/* Soft blush belly-rub spot + gentle sparkle */}
                <ellipse cx="2" cy="1" rx="16" ry="7.5" fill="#FECDD3" opacity="0.62" />
                <text x="2" y="4" fontSize="11" fill="#F59E0B" textAnchor="middle">
                  ✦
                </text>

                {/* Fluffy Warm Cream/Tan Ruff & Upside-Down Happy Border Collie Head resting on grass */}
                <g transform="translate(46, 12)">
                  {/* Warm cream-tan cheek ruff framing the head (matches photo!) */}
                  <ellipse cx="-6" cy="2" rx="16" ry="13" fill="#E8CBA2" />
                  {/* Floppy black ears splayed happily on the grass */}
                  <path d="M-4 10 Q-14 26 2 22 Q8 16 2 8 Z" fill="#14171C" stroke="#0B0E12" strokeWidth="1.3" />
                  <path d="M12 10 Q24 24 22 8 Q18 2 10 6 Z" fill="#14171C" stroke="#0B0E12" strokeWidth="1.3" />
                  {/* Black fluffy cranium (upside down — chin facing up!) */}
                  <ellipse cx="6" cy="4" rx="17" ry="15" fill="url(#collieBlackCoat)" stroke="#0B0E12" strokeWidth="1.5" />
                  {/* Warm tan cheek tufts */}
                  <ellipse cx="-4" cy="-3" rx="6" ry="4.5" fill="#E5C294" />
                  <ellipse cx="16" cy="-3" rx="5.5" ry="4.5" fill="#E5C294" />
                  {/* Crisp white facial blaze & muzzle */}
                  <path d="M2 16 L10 16 L13 -4 Q6 -11 -1 -4 Z" fill="#FFFDF9" />
                  {/* Shiny dark nose facing upward */}
                  <ellipse cx="6" cy="-6" rx="4.2" ry="3" fill="#0F172A" />
                  <ellipse cx="5" cy="-7" rx="1.4" ry="0.8" fill="#94A3B8" />
                  {/* Happy squinting smile eyes (upside down) */}
                  <path d="M-4 3 Q-1 7 2 3" fill="none" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M10 3 Q13 7 16 3" fill="none" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" />
                  {/* Happy pink tongue lolling out */}
                  <path d="M3 -10 Q6 -19 10 -10" fill="#FB7185" stroke="#BE123C" strokeWidth="1.2" />
                </g>
              </g>
            ) : (
              /* STANDING / BOUNDING / HERDING REALISTIC FLUFFY BORDER COLLIE (flips cleanly left/right!) */
              <g transform={facingRight ? undefined : 'scale(-1, 1)'}>
                {/* Long fluffy feathered tail with warm cream plume (just like the photo!) */}
                <g transform={`rotate(${tailWag} -44 8)`} style={{ transition: 'transform 170ms ease-in-out' }}>
                  <path
                    d="M-42 6 Q-64 16 -68 32 Q-54 34 -42 18 Z"
                    fill="url(#collieBlackCoat)"
                    stroke="#0B0E12"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M-64 20 Q-77 27 -71 38 Q-58 39 -56 26 Z"
                    fill="#F6E5CA"
                    stroke="#D6BC96"
                    strokeWidth="1"
                  />
                </g>

                {/* Far-side legs (feathered white with black upper thigh & subtle dark speckles) */}
                <g
                  transform={`rotate(${stridePhase * -22} -26 14)`}
                  style={{ transition: 'transform 170ms ease-in-out' }}
                >
                  <path d="M-28 12 L-34 38 L-24 41 L-18 16 Z" fill="#E8ECEF" stroke="#94A3B8" strokeWidth="1.1" />
                  <ellipse cx="-29" cy="40" rx="6.5" ry="3.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
                </g>
                <g
                  transform={`rotate(${stridePhase * 22} 22 14)`}
                  style={{ transition: 'transform 170ms ease-in-out' }}
                >
                  <path d="M18 12 L24 38 L32 38 L27 14 Z" fill="#E8ECEF" stroke="#94A3B8" strokeWidth="1.1" />
                  <ellipse cx="30" cy="39" rx="6.5" ry="3.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />
                </g>

                {/* Fluffy feathered warm-cream & white belly fringe along underside */}
                <path
                  d="M-34 14 Q-20 26 -6 22 Q6 28 20 22 Q34 22 38 8 L24 4 L-30 4 Z"
                  fill="url(#collieCreamRuff)"
                />

                {/* Thick plush jet-black Border Collie torso with layered fluffy back fur */}
                <path
                  d="M-46 6 Q-44 -14 -24 -18 Q-8 -24 8 -14 Q22 -18 38 -10 Q46 0 42 12 Q24 20 6 17 Q-18 20 -38 14 Q-48 12 -46 6 Z"
                  fill="url(#collieBlackCoat)"
                  stroke="#0B0E12"
                  strokeWidth="1.6"
                />
                {/* Soft sunlight sheen along fluffy back ridge */}
                <path
                  d="M-30 -13 Q-14 -19 2 -13 Q14 -15 24 -10"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.65"
                />

                {/* Lush white & warm-cream feathered chest ruff (matches photo!) */}
                <path
                  d="M18 -6 Q38 -6 46 8 Q44 22 28 24 Q14 22 14 8 Z"
                  fill="#FFFDF9"
                />
                <path
                  d="M32 -8 Q48 -4 50 10 Q42 16 32 10 Z"
                  fill="#E8C9A0"
                  opacity="0.92"
                />

                {/* Near-side hind leg (black fluffy haunch + feathered white hock/paw) */}
                <g
                  transform={`rotate(${stridePhase * 22} -30 12)`}
                  style={{ transition: 'transform 170ms ease-in-out' }}
                >
                  <path d="M-42 6 Q-44 22 -34 26 L-24 14 Z" fill="#14171C" />
                  <path d="M-36 18 L-40 40 L-30 41 L-26 20 Z" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.1" />
                  <ellipse cx="-33" cy="41" rx="7" ry="3.8" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.1" />
                  <circle cx="-35" cy="31" r="1.2" fill="#475569" />
                  <circle cx="-32" cy="35" r="1" fill="#475569" />
                </g>

                {/* Near-side front leg (plush feathered white leg with delicate dark speckles like photo!) */}
                <g
                  transform={`rotate(${stridePhase * -24} 26 12)`}
                  style={{ transition: 'transform 170ms ease-in-out' }}
                >
                  <path d="M22 10 L26 40 L35 40 L33 10 Z" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.1" />
                  <ellipse cx="33" cy="41" rx="7.2" ry="3.8" fill="#FFFDF9" stroke="#CBD5E1" strokeWidth="1.1" />
                  {/* Subtle speckles on front white leg */}
                  <circle cx="28" cy="24" r="1.2" fill="#475569" />
                  <circle cx="31" cy="29" r="1.1" fill="#475569" />
                  <circle cx="29" cy="34" r="1.2" fill="#475569" />
                </g>

                {/* Expressive Border Collie Head with White Vertical Blaze, Tan Cheeks & Floppy Black Ears */}
                <g transform="translate(46, -12)">
                  {/* Back fluffy ear */}
                  <path d="M-12 -10 Q-22 -18 -20 -4 Q-14 -1 -8 -5 Z" fill="#14171C" stroke="#0B0E12" strokeWidth="1.2" />
                  {/* Head silhouette */}
                  <ellipse cx="0" cy="0" rx="18" ry="16" fill="url(#collieBlackCoat)" stroke="#0B0E12" strokeWidth="1.5" />
                  {/* Warm cream-tan cheek patch (matches photo!) */}
                  <ellipse cx="-4" cy="9" rx="9" ry="6.5" fill="#E8C79C" />
                  <ellipse cx="10" cy="8" rx="6" ry="5" fill="#E8C79C" />
                  {/* Crisp snow-white vertical blaze widening into bright white muzzle */}
                  <path d="M2 -15 Q7 -16 9 -14 L12 2 Q16 5 14 11 Q6 15 -2 10 L1 2 Z" fill="#FFFDF9" />
                  {/* Softly folded floppy front black ear */}
                  <path d="M-14 -8 Q-20 -18 -6 -16 Q-4 -8 -10 -2 Z" fill="#181C22" stroke="#0B0E12" strokeWidth="1.3" />
                  <path d="M10 -12 Q22 -16 20 -3 Q13 -3 10 -8 Z" fill="#181C22" stroke="#0B0E12" strokeWidth="1.3" />
                  {/* Expressive dark eyes with warm highlight */}
                  <circle cx="1" cy="-2" r="2.6" fill="#0F172A" />
                  <circle cx="1.8" cy="-2.8" r="0.9" fill="#FFFFFF" />
                  <circle cx="11" cy="-2" r="2.3" fill="#0F172A" />
                  <circle cx="11.7" cy="-2.7" r="0.8" fill="#FFFFFF" />
                  {/* Shiny black nose */}
                  <ellipse cx="7.5" cy="4.5" rx="4.4" ry="3.1" fill="#0F172A" />
                  <ellipse cx="6.5" cy="3.5" rx="1.4" ry="0.8" fill="#94A3B8" />
                  {/* Happy pink smiling tongue (or carrying the wooden fetch stick!) */}
                  {carryingStick ? (
                    <g transform="translate(8, 10) rotate(-8)">
                      <line x1="-18" y1="0" x2="20" y2="0" stroke="#78350F" strokeWidth="5.2" strokeLinecap="round" />
                      <line x1="6" y1="-1" x2="12" y2="-7" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" />
                    </g>
                  ) : (
                    <path d="M4 9 Q7.5 18 11 9" fill="#FB7185" stroke="#BE123C" strokeWidth="1.2" />
                  )}
                </g>
              </g>
            )}

            {/* Dirty mud smudges or sparkling clean stars moving right with the Border Collie! */}
            <AnimalCleanlinessLayer
              species="sheepdog"
              isClean={isClean}
              justCleaned={justCleaned}
              isBellyRub={isBellyRub}
            />
          </g>

          {/* Happy Dust Puffs while running for Fetch or Herding */}
          {(animPose === 'fetch' || (animPose === 'herd' && animStep < 9)) && (
            <g fill="#FFFDF7" opacity="0.72">
              <circle cx={dogX + (facingRight ? -46 : 46)} cy={dogY + 36} r="5" />
              <circle cx={dogX + (facingRight ? -58 : 58)} cy={dogY + 32} r="3.5" />
            </g>
          )}

          {/* Floating Hearts during Belly Rubs or completed session */}
          {(isBellyRub || sessionDone) && (
            <g fill="#EF4444" fontSize="18">
              <text x="152" y={isBellyRub ? 86 + (animStep % 2) * -6 : 92}>♥</text>
              <text x="198" y={isBellyRub ? 70 + ((animStep + 1) % 2) * -6 : 76}>♥</text>
              <text x="246" y={isBellyRub ? 86 + (animStep % 2) * -6 : 92}>♥</text>
            </g>
          )}
          </svg>

          {/* Animated Sweeping Brush directly across the Border Collie's coat */}
          {isBrushing && (
            <div className="pointer-events-none absolute left-[24%] right-[40%] top-[44%] h-[36%] z-20 flex items-center justify-center">
              <div className="hen-brush-sweep">
                <CowBrushPropSvg
                  uid={`sweep-sheepdog-${dogIndex}`}
                  clean
                  className="w-24 sm:w-28 h-16 sm:h-20 drop-shadow-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Feed, Water & Clean buttons directly under the sheepdog */}
        {careControls && <div className="mt-2.5">{careControls}</div>}

        {/* 3 Interactive Sheepdog Play Buttons directly under Feed, Water, Clean */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFetched(true);
              triggerPose('fetch');
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-all ${
              fetched
                ? 'bg-[#E7F3E4] border-[#9FD096] text-[#15803D]'
                : 'bg-[#D97706] hover:bg-[#B45309] border-[#B45309] text-white shadow-xs'
            }`}
          >
            {fetched ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            <span>1. Throw Fetch Stick</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setHerded(true);
              triggerPose('herd');
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-all ${
              herded
                ? 'bg-[#E7F3E4] border-[#9FD096] text-[#15803D]'
                : 'bg-[#2D5A27] hover:bg-[#23481E] border-[#23481E] text-white shadow-xs'
            }`}
          >
            {herded ? <CheckCircle2 className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>2. Herd &amp; Guard Flock</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPetted(true);
              triggerPose('pet');
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-all ${
              petted
                ? 'bg-[#E7F3E4] border-[#9FD096] text-[#15803D]'
                : 'bg-[#0284C7] hover:bg-[#0369A1] border-[#0369A1] text-white shadow-xs'
            }`}
          >
            {petted ? <CheckCircle2 className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
            <span>3. Belly Rubs &amp; Treat</span>
          </button>
        </div>

        {/* Notification directly below play buttons */}
        <div className="mt-2 flex justify-center">
          {!sessionDone ? (
            <p className="text-center text-xs font-semibold text-[#3A2F23] bg-[#FFFDF7]/82 border border-[#D8C5A0]/70 rounded-lg px-3 py-1.5">
              {poseCaption}
            </p>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-[#B7DFB0] bg-[#ECF8E9]/95 px-4 py-2 text-xs sm:text-sm font-bold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {dogNeeds.length > 0
                  ? `Good dog, ${dogName}! Take your time finishing care above.`
                  : nextReadyName
                  ? `${dogName} is all done! Tap Next below whenever you're ready for ${nextReadyName}.`
                  : `${dogName} is all done! Your flock feels safe and happy today.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFetched(false);
                  setHerded(false);
                  setPetted(false);
                  setSessionDone(false);
                }}
                className="min-h-[34px] px-3 py-1 rounded-xl border border-[#2D5A27]/40 bg-white hover:bg-[#F4FAF2] text-xs font-bold text-[#263A1F] cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Live Status & Sheepdog Toggle Banner — placed right below Feed, Water, Clean */}
        <div
          className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
            dogPlayedToday && dogNeeds.length === 0
              ? 'border-[#B7DFB0] bg-[#ECF8E9]'
              : dogPlayedToday
              ? 'border-[#B7DFB0] bg-[#F2FAF0]'
              : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {dogPlayedToday ? (
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  dogPlayedToday ? 'text-[#15803D]' : 'text-[#263A1F]'
                }`}
              >
                {dogHeadline}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                {dogDetail}
              </div>
            </div>
          </div>

          {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('dog', 0.92 + (prevAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(prevAnimalIndex);
                }}
                aria-label={`Previous sheepdog: ${prevAnimalName}`}
                title={`Previous: ${prevAnimalName}`}
                className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                  <AnimalIcon type="sheepdog" variant={prevAnimalIndex} className="w-6 h-6" />
                </span>
                <span className="hidden sm:inline">{prevAnimalName}</span>
              </button>

              <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                {dogIndex + 1}/{totalAnimals}
              </span>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('dog', 0.92 + (nextAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(nextAnimalIndex);
                }}
                aria-label={`Next sheepdog: ${nextAnimalName}`}
                className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                  <AnimalIcon type="sheepdog" variant={nextAnimalIndex} className="w-6 h-6" />
                </span>
                <span>Next: {nextAnimalName}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * INTERACTIVE DUCK POND EGG-GATHERING STATION
 * ========================================================================== */
const DuckPondStation: React.FC<{
  duckIndex: number;
  duckName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyCollectedToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  isBrushing: boolean;
  health: number;
  barnQty: number;
  isRichBonus: boolean;
  nextReadyName: string | null;
  onCollect: (duckIndex: number) => void;
  onSwitchAnimal: (targetIndex: number) => void;
  onQuack: () => void;
  onGoToMarket: () => void;
  careControls?: React.ReactNode;
}> = ({
  duckIndex,
  duckName,
  totalAnimals,
  animalNames,
  alreadyCollectedToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  isBrushing,
  health,
  barnQty,
  isRichBonus,
  nextReadyName,
  onCollect,
  onSwitchAnimal,
  onQuack,
  onGoToMarket,
  careControls,
}) => {
  const [splashing, setSplashing] = useState(false);
  const [collectedJustNow, setCollectedJustNow] = useState(false);
  const splashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSplashing(false);
    setCollectedJustNow(false);
  }, [duckIndex]);

  useEffect(() => {
    return () => {
      if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    };
  }, []);

  const isMallard = duckIndex % 2 === 1;
  const doneToday = alreadyCollectedToday || collectedJustNow;
  const duckNeeds: string[] = [];
  if (!isFed) duckNeeds.push('Duck Feed');
  if (!isWatered) duckNeeds.push('Fresh Water');
  if (!isClean) duckNeeds.push('Brushing');

  const prevAnimalIndex = totalAnimals > 1 ? (duckIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (duckIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Duck #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Duck #${nextAnimalIndex + 1}` : null;

  const handleGatherEggs = () => {
    if (doneToday) {
      onQuack();
      setSplashing(true);
      if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
      splashTimerRef.current = window.setTimeout(() => setSplashing(false), 900);
      return;
    }
    setSplashing(true);
    setCollectedJustNow(true);
    onCollect(duckIndex);
    if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    splashTimerRef.current = window.setTimeout(() => setSplashing(false), 1100);
  };

  const duckHeadline =
    doneToday && duckNeeds.length === 0
      ? `${duckName} is all cared for & duck eggs collected!`
      : doneToday
      ? `Fresh Duck Eggs gathered from ${duckName}!`
      : `${duckName}'s waterside nest has Fresh Duck Eggs ready!`;

  const duckDetail =
    duckNeeds.length > 0
      ? `Still needs: ${duckNeeds.join(', ')} above · HP ${health}%`
      : isRichBonus
      ? `Happy & nourished pond bonus (+${isRichBonus ? 2 : 1} eggs) · ${barnQty} Fresh Duck Eggs in Barn`
      : `${barnQty} Fresh Duck Eggs in Barn · HP ${health}%`;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl border border-[#FFFDF7]/60 bg-[#FBF7EE]/68 backdrop-blur-xs p-3 sm:p-4 shadow-xl">
        {/* Interactive Duck Pond Illustration */}
        <div
          onClick={() => {
            onQuack();
            setSplashing(true);
            if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
            splashTimerRef.current = window.setTimeout(() => setSplashing(false), 750);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onQuack();
            }
          }}
          aria-label={`Tap ${duckName} to hear a happy quack`}
          className="relative w-full aspect-[16/9] max-h-[280px] rounded-2xl overflow-hidden border border-[#BAE6FD]/80 bg-gradient-to-b from-[#E0F2FE]/85 via-[#BAE6FD]/80 to-[#38BDF8]/88 cursor-pointer shadow-inner"
        >
          <svg viewBox="0 0 420 236" className="w-full h-full">
            <defs>
              <linearGradient id={`duckBodyGrad-${duckIndex}`} x1="0" y1="0" x2="0" y2="1">
                {isMallard ? (
                  <>
                    <stop offset="0%" stopColor="#BCAAA4" />
                    <stop offset="60%" stopColor="#8D6E63" />
                    <stop offset="100%" stopColor="#5D4037" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="72%" stopColor="#FFFDF5" />
                    <stop offset="100%" stopColor="#DBEAFE" />
                  </>
                )}
              </linearGradient>
              <radialGradient id={`duckHeadGrad-${duckIndex}`} cx="38%" cy="32%" r="65%">
                {isMallard ? (
                  <>
                    <stop offset="0%" stopColor="#22C55E" />
                    <stop offset="55%" stopColor="#15803D" />
                    <stop offset="100%" stopColor="#052E16" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="80%" stopColor="#FFFDF7" />
                    <stop offset="100%" stopColor="#E2E8F0" />
                  </>
                )}
              </radialGradient>
            </defs>

            {/* Soft sunlit pond shimmer */}
            <ellipse cx="210" cy="186" rx="198" ry="52" fill="#0284C7" opacity="0.28" />
            <ellipse
              cx="210"
              cy="176"
              rx={splashing ? 132 : 114}
              ry={splashing ? 30 : 23}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              opacity={splashing ? '0.85' : '0.52'}
              className="duck-ripple-pulse"
            />
            <ellipse cx="210" cy="178" rx="82" ry="15" fill="none" stroke="#E0F2FE" strokeWidth="2" opacity="0.65" />

            {/* Left bank swaying cattails */}
            <g opacity="0.88">
              <path d="M 28 194 Q 24 146 32 106" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="32" cy="116" rx="4.5" ry="12" fill="#78350F" />
              <path d="M 42 198 Q 46 154 50 122" fill="none" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx="50" cy="132" rx="4" ry="10.5" fill="#92400E" />
            </g>

            {/* Lily pads on pond */}
            <g transform="translate(82 188)">
              <path d="M 0 0 L 22 -8 A 24 12 0 1 1 18 -10 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
              <circle cx="-4" cy="-3" r="5.5" fill="#F472B6" />
              <circle cx="-4" cy="-3" r="2.4" fill="#FDE047" />
            </g>
            <g transform="translate(348 182)">
              <path d="M 0 0 L -20 -7 A 22 11 0 1 0 -16 -9 Z" fill="#15803D" stroke="#14532D" strokeWidth="1.5" />
            </g>

            {/* Cozy woven reeds & Duck Egg Nest on right bank */}
            <g transform="translate(332 142)">
              <ellipse cx="0" cy="14" rx="34" ry="14" fill="#B47B38" stroke="#784B1A" strokeWidth="2" />
              <ellipse cx="0" cy="10" rx="28" ry="10" fill="#D49B54" />
              {!doneToday ? (
                <>
                  <ellipse cx="-10" cy="6" rx="9" ry="11.5" fill="#ECFDF5" stroke="#99F6E4" strokeWidth="1.5" />
                  <ellipse cx="4" cy="4" rx="9.5" ry="12" fill="#F0FDFA" stroke="#99F6E4" strokeWidth="1.5" />
                  <ellipse cx="14" cy="8" rx="8.5" ry="10.5" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
                </>
              ) : (
                <text x="0" y="13" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">
                  Collected!
                </text>
              )}
            </g>

            {/* Animated Swimming Pond Duck gliding smoothly across the water! */}
            <g className="duck-swim-glide">
              <g transform={`translate(186 ${splashing ? 114 : 122})`}>
                {/* Trailing wake & waterline ripple moving with the swimming duck */}
                <path
                  d="M -68 50 Q -92 42 -108 38 M -66 56 Q -90 64 -106 68"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <ellipse
                  cx="0"
                  cy="54"
                  rx="76"
                  ry="12"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="2.2"
                  opacity="0.76"
                />
                {/* Soft reflection under duck */}
                <ellipse cx="-4" cy="58" rx="54" ry="9" fill="#0369A1" opacity="0.24" />

                {/* Tail feathers */}
                <path
                  d="M -62 12 L -88 -9 L -66 26 Z"
                  fill={isMallard ? '#4E342E' : '#F1F5F9'}
                  stroke={isMallard ? '#3E2723' : '#94A3B8'}
                  strokeWidth="2.2"
                />
                {/* Plump shaded floating duck body */}
                <ellipse
                  cx="-6"
                  cy="24"
                  rx="64"
                  ry="34"
                  fill={`url(#duckBodyGrad-${duckIndex})`}
                  stroke={isMallard ? '#4E342E' : '#94A3B8'}
                  strokeWidth="2.6"
                />
                {/* Sunlit feather sheen */}
                <ellipse cx="-14" cy="4" rx="34" ry="8" fill="#FFFFFF" opacity="0.35" />
                {/* Folded wing */}
                <ellipse
                  cx="-10"
                  cy="22"
                  rx="40"
                  ry="18"
                  fill={isMallard ? '#2563EB' : '#F8FAFC'}
                  stroke={isMallard ? '#1E3A8A' : '#CBD5E1'}
                  strokeWidth="2"
                />
                {/* Graceful curved neck */}
                <path
                  d="M 28 16 Q 40 -12 46 -26 Q 60 -28 60 -6 Q 58 22 36 32 Z"
                  fill={isMallard ? '#15803D' : '#FFFDF8'}
                  stroke={isMallard ? '#052E16' : '#CBD5E1'}
                  strokeWidth="2.4"
                />
                {/* Classic Mallard white neck ring */}
                {isMallard && (
                  <path d="M 32 -2 Q 48 4 58 -2" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
                )}
                {/* Sunlit Head */}
                <circle
                  cx="52"
                  cy="-34"
                  r="24"
                  fill={`url(#duckHeadGrad-${duckIndex})`}
                  stroke={isMallard ? '#052E16' : '#94A3B8'}
                  strokeWidth="2.4"
                />
                {/* Cute rosy cheek blush */}
                <ellipse cx="52" cy="-26" rx="7" ry="4" fill="#F472B6" opacity="0.34" />
                {/* Flat golden-orange bill */}
                <ellipse
                  cx="82"
                  cy="-30"
                  rx="22"
                  ry="9.5"
                  fill={isMallard ? '#FACC15' : '#FB923C'}
                  stroke="#9A3412"
                  strokeWidth="2"
                />
                <circle cx="88" cy="-32" r="1.8" fill="#7C2D12" />
                {/* Cheerful glossy eye with dual catchlights */}
                <circle cx="58" cy="-40" r="4.8" fill="#1C1917" />
                <circle cx="59.6" cy="-41.8" r="1.8" fill="#FFFFFF" />
                <circle cx="56.4" cy="-38.5" r="0.9" fill="#FFFFFF" opacity="0.7" />

                {/* Splash droplets when quacking or gathering eggs */}
                {splashing && (
                  <g fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2">
                    <circle cx="-58" cy="46" r="5" />
                    <circle cx="62" cy="44" r="5.5" />
                    <circle cx="76" cy="28" r="4" />
                    <circle cx="-72" cy="28" r="3.8" />
                  </g>
                )}

                {/* Dirty mud spots vs gleaming sparkles */}
                {!isClean ? (
                  <g opacity="0.82">
                    <ellipse cx="-20" cy="18" rx="14" ry="8" fill="#784B1A" />
                    <ellipse cx="14" cy="28" rx="11" ry="6.5" fill="#5C3A1E" />
                    <circle cx="42" cy="-16" r="5" fill="#6E4623" />
                  </g>
                ) : (
                  <g>
                    <SparkleStar x={-48} y={-8} size={justCleaned ? 12 : 8} />
                    <SparkleStar x={24} y={-52} size={justCleaned ? 13 : 9} delay="0.3s" />
                    <SparkleStar x={72} y={4} size={justCleaned ? 11 : 7} delay="0.6s" />
                  </g>
                )}
              </g>
            </g>
          </svg>

          {/* Animated Sweeping Brush directly across the duck's feathers */}
          {isBrushing && (
            <div className="pointer-events-none absolute left-[28%] right-[36%] top-[42%] h-[36%] z-20 flex items-center justify-center">
              <div className="hen-brush-sweep">
                <CowBrushPropSvg
                  uid={`sweep-duck-${duckIndex}`}
                  clean
                  className="w-24 sm:w-28 h-16 sm:h-20 drop-shadow-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Feed, Water & Clean buttons directly under the duck */}
        {careControls && <div className="mt-2.5">{careControls}</div>}

        {/* One-Click Duck Egg Gathering Button underneath Feed, Water, Clean */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleGatherEggs}
            className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all shadow-sm ${
              doneToday
                ? 'bg-[#E7F3E4] border border-[#9FD096] text-[#15803D] hover:bg-[#DCF0D7]'
                : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
            }`}
          >
            {doneToday ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
            <span>
              {doneToday
                ? `Splash with ${duckName} (Eggs Collected!)`
                : `Gather ${duckName}'s Fresh Duck Eggs`}
            </span>
          </button>

          {barnQty > 0 && (
            <button
              type="button"
              onClick={onGoToMarket}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Store className="w-4 h-4 shrink-0" />
              <span>Sell Duck Eggs ({barnQty})</span>
            </button>
          )}
        </div>

        {/* Notification & Prev/Next Switcher Banner placed cleanly BELOW action button */}
        <div
          className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
            doneToday && duckNeeds.length === 0
              ? 'border-[#B7DFB0] bg-[#ECF8E9]'
              : doneToday
              ? 'border-[#B7DFB0] bg-[#F2FAF0]'
              : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {doneToday ? (
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  doneToday ? 'text-[#15803D]' : 'text-[#263A1F]'
                }`}
              >
                {duckHeadline}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                {duckDetail}
                {doneToday && nextReadyName ? ` · Next ready: ${nextReadyName}` : ''}
              </div>
            </div>
          </div>

          {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('duck', 0.92 + (prevAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(prevAnimalIndex);
                }}
                aria-label={`Previous duck: ${prevAnimalName}`}
                className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="w-7 h-7 rounded-lg bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center shrink-0">
                  <AnimalIcon type="ducks" variant={prevAnimalIndex} className="w-6 h-6" />
                </span>
                <span className="hidden sm:inline">{prevAnimalName}</span>
              </button>

              <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                {duckIndex + 1}/{totalAnimals}
              </span>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('duck', 0.92 + (nextAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(nextAnimalIndex);
                }}
                aria-label={`Next duck: ${nextAnimalName}`}
                className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#F0F9FF] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                  <AnimalIcon type="ducks" variant={nextAnimalIndex} className="w-6 h-6" />
                </span>
                <span>Next: {nextAnimalName}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * INTERACTIVE BARN OWL LOFT & BARN PATROL STATION
 * ========================================================================== */
interface OwlPenParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  opacity: number;
  kind: 'star' | 'heart' | 'feather';
}

const OWL_LINGER_MS = 8000;
const OWL_FLUTTER_MS = 2400;
const OWL_BUBBLE_MS = 3000;

const BarnOwlLoftStation: React.FC<{
  owlIndex: number;
  owlName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyPatrolledToday: boolean;
  isFed: boolean;
  isWatered: boolean;
  isClean: boolean;
  justCleaned: boolean;
  isBrushing: boolean;
  health: number;
  guardedBarnsCount: number;
  nextReadyName: string | null;
  onPatrol: (owlIndex: number) => void;
  onSwitchAnimal: (targetIndex: number) => void;
  onHoot: () => void;
  careControls?: React.ReactNode;
}> = ({
  owlIndex,
  owlName,
  totalAnimals,
  animalNames,
  alreadyPatrolledToday,
  isFed,
  isWatered,
  isClean,
  justCleaned,
  isBrushing,
  health,
  guardedBarnsCount,
  nextReadyName,
  onPatrol,
  onSwitchAnimal,
  onHoot,
  careControls,
}) => {
  const [flying, setFlying] = useState(false);
  const [owlTucked, setOwlTucked] = useState(false);
  const [owlPos, setOwlPos] = useState<{ x: number; y: number }>({ x: 210, y: 120 });
  const [owlHappy, setOwlHappy] = useState(false);
  const [hootBubble, setHootBubble] = useState<string | null>(null);
  const [patrolledJustNow, setPatrolledJustNow] = useState(false);
  const [particles, setParticles] = useState<OwlPenParticle[]>([]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const flyTimerRef = useRef<number | null>(null);
  const lingerTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);
  const particlesRef = useRef<OwlPenParticle[]>([]);
  const particleIdRef = useRef(1);
  const animFrameRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const clearTimers = () => {
    if (flyTimerRef.current) window.clearTimeout(flyTimerRef.current);
    if (lingerTimerRef.current) window.clearTimeout(lingerTimerRef.current);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
  };

  const scheduleLingerHide = (ms = OWL_LINGER_MS) => {
    if (lingerTimerRef.current) window.clearTimeout(lingerTimerRef.current);
    lingerTimerRef.current = window.setTimeout(() => {
      setFlying(false);
      setOwlHappy(false);
      setOwlTucked(true);
    }, ms);
  };

  useEffect(() => {
    clearTimers();
    setFlying(false);
    setOwlTucked(false);
    setOwlPos({ x: 210, y: 120 });
    setOwlHappy(false);
    setHootBubble(null);
    setPatrolledJustNow(false);
    // Start out visible on the rafter and linger generously before gently tucking into the loft window
    scheduleLingerHide(OWL_LINGER_MS + 2000);
    return clearTimers;
  }, [owlIndex]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const ensureParticleLoop = () => {
    if (animFrameRef.current !== null) return;
    lastFrameRef.current = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;
      if (particlesRef.current.length === 0) {
        animFrameRef.current = null;
        return;
      }
      const next = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          vy: p.kind === 'feather' ? p.vy + 18 * dt : p.vy - 10 * dt,
          opacity: p.opacity - 0.85 * dt,
        }))
        .filter((p) => p.opacity > 0.03);
      particlesRef.current = next;
      setParticles(next);
      if (next.length > 0) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };
    animFrameRef.current = window.requestAnimationFrame(step);
  };

  const spawnOwlSparkles = (cx: number, cy: number, celebratory: boolean) => {
    const count = celebratory ? 10 : 6;
    const spawned: OwlPenParticle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 26 + Math.random() * 44;
      const kind: OwlPenParticle['kind'] =
        i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'star' : 'feather';
      spawned.push({
        id: particleIdRef.current++,
        x: cx + (Math.random() - 0.5) * 26,
        y: cy - 12 + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        r: kind === 'star' ? 4.5 + Math.random() * 2.5 : 4 + Math.random() * 2,
        color:
          kind === 'heart'
            ? '#F472B6'
            : kind === 'star'
            ? '#FDE047'
            : '#E6B980',
        opacity: 0.96,
        kind,
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-22), ...spawned];
    setParticles(particlesRef.current);
    ensureParticleLoop();
  };

  const showOwlBubble = (text: string) => {
    setHootBubble(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setHootBubble(null), OWL_BUBBLE_MS);
  };

  const triggerWingFlutter = (ms = OWL_FLUTTER_MS, makeHappy = true) => {
    setFlying(true);
    if (flyTimerRef.current) window.clearTimeout(flyTimerRef.current);
    flyTimerRef.current = window.setTimeout(() => setFlying(false), ms);
    if (makeHappy) {
      setOwlHappy(true);
      if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
      happyTimerRef.current = window.setTimeout(() => setOwlHappy(false), ms + 600);
    }
  };

  const doneToday = alreadyPatrolledToday || patrolledJustNow;
  const owlNeeds: string[] = [];
  if (!isFed) owlNeeds.push('Owl Feed');
  if (!isWatered) owlNeeds.push('Fresh Water');
  if (!isClean) owlNeeds.push('Brushing');

  const prevAnimalIndex = totalAnimals > 1 ? (owlIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (owlIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Barn Owl #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Barn Owl #${nextAnimalIndex + 1}` : null;

  const handlePatrol = () => {
    setOwlTucked(false);
    setOwlPos({ x: 210, y: 112 });
    triggerWingFlutter(2800, true);
    scheduleLingerHide(OWL_LINGER_MS);
    spawnOwlSparkles(210, 108, true);
    if (doneToday) {
      showOwlBubble('Hoo-hooo! ♥');
      onHoot();
      return;
    }
    showOwlBubble('Barn Patrol! Hoo-hooo!');
    setPatrolledJustNow(true);
    onPatrol(owlIndex);
  };

  const handlePenClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const svg = svgRef.current;
    let sx = 210;
    let sy = 120;
    if (svg) {
      const rect = svg.getBoundingClientRect();
      sx = ((e.clientX - rect.left) / rect.width) * 420;
      sy = ((e.clientY - rect.top) / rect.height) * 236;
    }

    // If the owl is peeking from the cozy round loft window, tapping ANYWHERE in the pen calls it out!
    if (owlTucked) {
      const targetX = Math.max(76, Math.min(340, sx));
      const targetY = sy < 120 && targetX <= 178 ? 82 : 120;
      setOwlTucked(false);
      setOwlPos({ x: targetX, y: targetY });
      triggerWingFlutter(2200, true);
      scheduleLingerHide(OWL_LINGER_MS);
      spawnOwlSparkles(targetX, targetY, false);
      showOwlBubble('Peek-a-hoo! Tap me!');
      onHoot();
      return;
    }

    // Generous toddler-friendly tap radius directly on/near the owl
    const tappedOwl = Math.hypot(sx - owlPos.x, sy - owlPos.y) <= 78;

    if (tappedOwl) {
      triggerWingFlutter(OWL_FLUTTER_MS, true);
      scheduleLingerHide(OWL_LINGER_MS);
      spawnOwlSparkles(owlPos.x, owlPos.y, true);
      if (!doneToday) {
        showOwlBubble('Hoo-hooo! Patrol done!');
        setPatrolledJustNow(true);
        onPatrol(owlIndex);
      } else {
        showOwlBubble('Hoo-hooo! ♥');
        onHoot();
      }
      return;
    }

    // Clicking another spot inside the owl pen calls the owl smoothly over to perch & linger there!
    const targetX = Math.max(74, Math.min(342, sx));
    const onUpperPerch = sy < 124 && targetX <= 178;
    const targetY = onUpperPerch ? 82 : sy < 130 ? Math.max(88, Math.min(116, sy)) : 120;

    setOwlPos({ x: targetX, y: targetY });
    triggerWingFlutter(1900, true);
    scheduleLingerHide(OWL_LINGER_MS);
    spawnOwlSparkles(targetX, targetY, false);
    showOwlBubble('Hoo! Here I am!');
    onHoot();
  };

  const owlHeadline =
    doneToday && owlNeeds.length === 0
      ? `${owlName} patrolled every barn & is cozy in the loft!`
      : doneToday
      ? `${owlName} completed Barn Patrol across ${guardedBarnsCount} ${guardedBarnsCount === 1 ? 'barn' : 'barns'}!`
      : `${owlName} is ready to patrol and guard your barns!`;

  const owlDetail =
    owlNeeds.length > 0
      ? `Still needs: ${owlNeeds.join(', ')} above · HP ${health}%`
      : `Boosts happiness (+4%) & health (+3 HP) across all unlocked barns and perches on barn roofs · HP ${health}%`;

  const isPerchedOnMainRafter = !flying && owlPos.y >= 116;
  const isPerchedOnUpperBeam = !flying && owlPos.y <= 88 && owlPos.x <= 182;
  const bubbleX = Math.max(76, Math.min(344, owlPos.x));
  const bubbleY = Math.max(22, (flying ? owlPos.y - 16 : owlPos.y) - 66);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl border border-[#FFFDF7]/60 bg-[#FBF7EE]/68 backdrop-blur-xs p-3 sm:p-4 shadow-xl">
        {/* Interactive Barn Owl Hayloft Rafter Scene — click anywhere inside the owl pen to call or tap the owl! */}
        <div
          onClick={handlePenClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePatrol();
            }
          }}
          aria-label={`Tap inside the owl pen to call and interact with ${owlName}`}
          className="relative w-full aspect-[16/9] max-h-[280px] rounded-2xl overflow-hidden border border-[#D4A373]/75 bg-gradient-to-b from-[#3E2723]/82 via-[#5D4037]/72 to-[#795548]/78 cursor-pointer shadow-inner select-none"
        >
          <svg ref={svgRef} viewBox="0 0 420 236" className="w-full h-full">
            {/* Warm golden-hour circular loft window / cozy peek-a-boo hollow */}
            <circle cx="336" cy="64" r="38" fill="#FEF3C7" opacity="0.9" stroke="#92400E" strokeWidth="4" />
            <path d="M 336 26 L 336 102 M 298 64 L 374 64" stroke="#92400E" strokeWidth="2.8" opacity="0.65" />

            {/* Owl peeking gently out of the loft window after lingering — tapping anywhere calls it back out! */}
            {owlTucked && (
              <g transform="translate(336 74)">
                <ellipse cx="0" cy="8" rx="18" ry="15" fill="#C88D4B" stroke="#5C3A1E" strokeWidth="2" />
                <path
                  d="M 0 2 C -22 -4 -23 -32 0 -22 C 23 -32 22 -4 0 2 Z"
                  fill="#FFFDF5"
                  stroke="#9A632C"
                  strokeWidth="2.2"
                />
                <circle cx="-7.5" cy="-14" r="4.6" fill="#1C1917" />
                <circle cx="7.5" cy="-14" r="4.6" fill="#1C1917" />
                <circle cx="-6" cy="-15.5" r="1.5" fill="#FFFFFF" />
                <circle cx="9" cy="-15.5" r="1.5" fill="#FFFFFF" />
                <path d="M -3.5 -8 L 3.5 -8 L 0 -2 Z" fill="#EAB308" stroke="#92400E" strokeWidth="1.2" />
              </g>
            )}
            {/* Wooden sill under the circular loft window */}
            <rect x="294" y="99" width="84" height="8" rx="3" fill="#6D4C41" stroke="#3E2723" strokeWidth="1.8" />

            {/* Upper-left wooden loft perch beam so toddlers can call the owl up high too */}
            <rect x="38" y="136" width="144" height="12" rx="4" fill="#6D4C41" stroke="#3E2723" strokeWidth="2" />
            <line x1="42" y1="140" x2="178" y2="140" stroke="#8D6E63" strokeWidth="1.5" opacity="0.6" />

            {/* Rustic horizontal wooden main barn rafter beam */}
            <rect x="0" y="176" width="420" height="24" fill="#6D4C41" stroke="#3E2723" strokeWidth="2.5" />
            <line x1="0" y1="184" x2="420" y2="184" stroke="#8D6E63" strokeWidth="2" opacity="0.6" />
            {/* Cozy hay tufts tucked along beam */}
            <path d="M 48 176 L 38 164 M 56 176 L 54 162 M 64 176 L 72 165" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 352 176 L 344 165 M 360 176 L 362 162 M 368 176 L 378 166" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />

            {/* Heart-Faced Barn Owl lingering & gliding smoothly wherever the player clicks */}
            {!owlTucked && (
              <g
                style={{
                  transform: `translate(${owlPos.x}px, ${flying ? owlPos.y - 16 : owlPos.y}px)`,
                  transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Gentle warm golden lantern halo showing the owl is lingering and ready for taps */}
                <circle
                  cx="0"
                  cy="0"
                  r={flying ? 64 : 54}
                  fill="#FEF08A"
                  opacity={flying ? 0.24 : 0.14}
                />

                {/* Spread or folded golden-tawny wings */}
                <ellipse
                  cx={flying ? -66 : -36}
                  cy={flying ? -8 : 14}
                  rx={flying ? 48 : 22}
                  ry={flying ? 20 : 44}
                  transform={flying ? 'rotate(-16 -66 -8)' : 'rotate(14 -36 14)'}
                  fill="#B87B3B"
                  stroke="#5C3A1E"
                  strokeWidth="2.5"
                />
                <ellipse
                  cx={flying ? 66 : 36}
                  cy={flying ? -8 : 14}
                  rx={flying ? 48 : 22}
                  ry={flying ? 20 : 44}
                  transform={flying ? 'rotate(16 66 -8)' : 'rotate(-14 36 14)'}
                  fill="#B87B3B"
                  stroke="#5C3A1E"
                  strokeWidth="2.5"
                />

                {/* Talons gripping the rafter or upper perch */}
                {(isPerchedOnMainRafter || isPerchedOnUpperBeam) && (
                  <g stroke="#92400E" strokeWidth="3.2" strokeLinecap="round">
                    <path d="M -14 48 L -18 58 M -14 48 L -12 59 M -14 48 L -7 57" />
                    <path d="M 14 48 L 18 58 M 14 48 L 12 59 M 14 48 L 7 57" />
                  </g>
                )}

                {/* Tawny back & snowy-cream speckled chest */}
                <ellipse cx="0" cy="14" rx="38" ry="44" fill="#C88D4B" stroke="#5C3A1E" strokeWidth="2.5" />
                <ellipse cx="0" cy="18" rx="28" ry="36" fill="#FFFDF5" />
                {/* Delicate chestnut chest flecks */}
                <g fill="#B47B38" opacity="0.7">
                  <circle cx="-10" cy="10" r="2.2" />
                  <circle cx="11" cy="12" r="2.2" />
                  <circle cx="0" cy="22" r="2.2" />
                  <circle cx="-12" cy="28" r="2" />
                  <circle cx="10" cy="30" r="2" />
                </g>

                {/* Iconic Heart-Shaped White Facial Disc */}
                <path
                  d="M 0 -4 C -40 -14 -42 -64 0 -46 C 42 -64 40 -14 0 -4 Z"
                  fill="#FFFDF5"
                  stroke="#9A632C"
                  strokeWidth="3.2"
                />

                {/* Soft rosy cheeks when happily interacting */}
                {owlHappy && (
                  <g fill="#F472B6" opacity="0.45">
                    <ellipse cx="-21" cy="-21" rx="6" ry="3.6" />
                    <ellipse cx="21" cy="-21" rx="6" ry="3.6" />
                  </g>
                )}

                {/* Soulful dark owl eyes (curving happily when tapped!) */}
                {owlHappy ? (
                  <g stroke="#1C1917" strokeWidth="3.2" fill="none" strokeLinecap="round">
                    <path d="M -20 -31 Q -13 -40 -6 -31" />
                    <path d="M 6 -31 Q 13 -40 20 -31" />
                  </g>
                ) : (
                  <>
                    <circle cx="-13" cy="-32" r="7.5" fill="#1C1917" />
                    <circle cx="13" cy="-32" r="7.5" fill="#1C1917" />
                    <circle cx="-10.5" cy="-34.5" r="2.4" fill="#FFFFFF" />
                    <circle cx="15.5" cy="-34.5" r="2.4" fill="#FFFFFF" />
                  </>
                )}

                {/* Golden curved owl beak */}
                <path d="M -6 -22 L 6 -22 L 0 -10 Z" fill="#EAB308" stroke="#92400E" strokeWidth="1.5" />

                {/* Dirty dust smudges vs gleaming sparkles */}
                {!isClean ? (
                  <g opacity="0.78">
                    <ellipse cx="-16" cy="24" rx="11" ry="6.5" fill="#6E4623" />
                    <ellipse cx="18" cy="14" rx="10" ry="6" fill="#5C3A1E" />
                  </g>
                ) : (
                  <g>
                    <SparkleStar x={-48} y={-38} size={justCleaned ? 12 : 8} />
                    <SparkleStar x={46} y={-44} size={justCleaned ? 13 : 9} delay="0.3s" />
                    <SparkleStar x={0} y={-68} size={justCleaned ? 11 : 7} delay="0.6s" />
                  </g>
                )}
              </g>
            )}

            {/* Floating Hoot Speech Bubble clamped safely inside the loft viewBox */}
            {!owlTucked && hootBubble && (
              <g transform={`translate(${bubbleX} ${bubbleY})`} pointerEvents="none">
                <rect
                  x="-68"
                  y="-16"
                  width="136"
                  height="24"
                  rx="12"
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="1.8"
                />
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#78350F"
                  fontSize="10.5"
                  fontWeight="800"
                >
                  {hootBubble}
                </text>
              </g>
            )}

            {/* Floating golden stars, hearts & soft feathers when interacting inside the owl pen */}
            <g pointerEvents="none">
              {particles.map((p) =>
                p.kind === 'star' ? (
                  <path
                    key={p.id}
                    d={`M${p.x} ${p.y - p.r} L${p.x + p.r * 0.35} ${p.y - p.r * 0.35} L${p.x + p.r} ${p.y} L${p.x + p.r * 0.35} ${p.y + p.r * 0.35} L${p.x} ${p.y + p.r} L${p.x - p.r * 0.35} ${p.y + p.r * 0.35} L${p.x - p.r} ${p.y} L${p.x - p.r * 0.35} ${p.y - p.r * 0.35} Z`}
                    fill={p.color}
                    opacity={p.opacity}
                  />
                ) : p.kind === 'heart' ? (
                  <path
                    key={p.id}
                    d={`M${p.x} ${p.y + p.r * 0.7} C${p.x - p.r * 1.1} ${p.y - p.r * 0.1} ${p.x - p.r * 0.8} ${p.y - p.r * 1.1} ${p.x} ${p.y - p.r * 0.3} C${p.x + p.r * 0.8} ${p.y - p.r * 1.1} ${p.x + p.r * 1.1} ${p.y - p.r * 0.1} ${p.x} ${p.y + p.r * 0.7} Z`}
                    fill={p.color}
                    opacity={p.opacity}
                  />
                ) : (
                  <ellipse
                    key={p.id}
                    cx={p.x}
                    cy={p.y}
                    rx={p.r * 1.1}
                    ry={p.r * 0.48}
                    transform={`rotate(-22 ${p.x} ${p.y})`}
                    fill={p.color}
                    opacity={p.opacity}
                  />
                )
              )}
            </g>
          </svg>

          {/* Calm bottom cue inside the owl pen */}
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 max-w-[92%] rounded-xl bg-[#2B1D14]/82 border border-[#E6BE78]/70 px-3 py-1 text-[11px] sm:text-xs font-bold text-[#FEF3C7] whitespace-nowrap truncate shadow-sm">
            {owlTucked
              ? `Tap anywhere in the loft to call ${owlName} out!`
              : `Tap ${owlName} to hoot & play, or tap anywhere in the pen to swoop!`}
          </div>

          {/* Animated Sweeping Brush directly across the owl's feathers */}
          {isBrushing && (
            <div className="pointer-events-none absolute left-[30%] right-[30%] top-[40%] h-[36%] z-20 flex items-center justify-center">
              <div className="hen-brush-sweep">
                <CowBrushPropSvg
                  uid={`sweep-owl-${owlIndex}`}
                  clean
                  className="w-24 sm:w-28 h-16 sm:h-20 drop-shadow-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Feed, Water & Clean buttons directly under the owl */}
        {careControls && <div className="mt-2.5">{careControls}</div>}

        {/* One-Click Barn Patrol Button underneath Feed, Water, Clean */}
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handlePatrol}
            className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all shadow-sm ${
              doneToday
                ? 'bg-[#E7F3E4] border border-[#9FD096] text-[#15803D] hover:bg-[#DCF0D7]'
                : 'bg-[#B45309] hover:bg-[#92400E] text-white'
            }`}
          >
            {doneToday ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
            <span>
              {doneToday
                ? `Hoot with ${owlName} (Patrol Complete!)`
                : `Send ${owlName} on Barn Patrol`}
            </span>
          </button>
        </div>

        {/* Notification & Prev/Next Switcher Banner placed cleanly BELOW action button */}
        <div
          className={`mt-2.5 w-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
            doneToday && owlNeeds.length === 0
              ? 'border-[#B7DFB0] bg-[#ECF8E9]'
              : doneToday
              ? 'border-[#B7DFB0] bg-[#F2FAF0]'
              : 'border-[#D8C5A0]/85 bg-[#FFFDF7]/88'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            {doneToday ? (
              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  doneToday ? 'text-[#15803D]' : 'text-[#263A1F]'
                }`}
              >
                {owlHeadline}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#5C4B3A] leading-snug mt-0.5">
                {owlDetail}
                {doneToday && nextReadyName ? ` · Next ready: ${nextReadyName}` : ''}
              </div>
            </div>
          </div>

          {totalAnimals > 1 && prevAnimalIndex !== null && nextAnimalIndex !== null && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('owl', 0.92 + (prevAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(prevAnimalIndex);
                }}
                aria-label={`Previous barn owl: ${prevAnimalName}`}
                className="min-h-[42px] px-2.5 py-1 rounded-xl border border-[#C9B38A] bg-white hover:bg-[#F5ECD9] text-[#3F2E1E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="w-7 h-7 rounded-lg bg-[#FAF4E8] border border-[#E5D5B8] flex items-center justify-center shrink-0">
                  <AnimalIcon type="owls" variant={prevAnimalIndex} className="w-6 h-6" />
                </span>
                <span className="hidden sm:inline">{prevAnimalName}</span>
              </button>

              <span className="px-1.5 text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums whitespace-nowrap">
                {owlIndex + 1}/{totalAnimals}
              </span>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('owl', 0.92 + (nextAnimalIndex % 4) * 0.06);
                  onSwitchAnimal(nextAnimalIndex);
                }}
                aria-label={`Next barn owl: ${nextAnimalName}`}
                className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0 shadow-2xs">
                  <AnimalIcon type="owls" variant={nextAnimalIndex} className="w-6 h-6" />
                </span>
                <span>Next: {nextAnimalName}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const BULL_COAT_PALETTES = [
  {
    coat: '#292524',
    coatDark: '#171413',
    belly: '#3F3A37',
    muzzle: '#574B45',
    outline: '#0C0A09',
    horn: '#F5EFE2',
    hornTip: '#57534E',
    label: 'Black Rodeo Bull',
  },
  {
    coat: '#8C3B1F',
    coatDark: '#5C2411',
    belly: '#A65332',
    muzzle: '#C48A6A',
    outline: '#361308',
    horn: '#FBF5E6',
    hornTip: '#6B4C35',
    label: 'Red Brahman Bull',
  },
  {
    coat: '#6E4526',
    coatDark: '#472B16',
    belly: '#8B5D3B',
    muzzle: '#A67C5E',
    outline: '#29170B',
    horn: '#F5EAD6',
    hornTip: '#574330',
    label: 'Brindle Longhorn',
  },
  {
    coat: '#443D38',
    coatDark: '#2B2623',
    belly: '#615851',
    muzzle: '#85786F',
    outline: '#181513',
    horn: '#F7F1E5',
    hornTip: '#524B45',
    label: 'Smoky Bucking Bull',
  },
];

const BULL_DUST_SPOTS = [
  { id: 1, cx: 158, cy: 90 },
  { id: 2, cx: 196, cy: 86 },
  { id: 3, cx: 230, cy: 102 },
  { id: 4, cx: 178, cy: 118 },
];

const BULL_MUD_SPOTS = [
  { id: 1, cx: 138, cy: 158 },
  { id: 2, cx: 162, cy: 168 },
  { id: 3, cx: 214, cy: 162 },
  { id: 4, cx: 238, cy: 152 },
];

type BullCareTool = 'brush' | 'wash' | 'feed';

const BullCorralStation: React.FC<{
  bullIndex: number;
  bullName: string;
  totalAnimals: number;
  animalNames: string[];
  alreadyCleanedToday: boolean;
  alreadyFedToday: boolean;
  alreadyWateredToday: boolean;
  isBrushing?: boolean;
  health: number;
  bullBucklesCount: number;
  bullPursesLeft: number;
  bullRideBestSeconds?: number;
  onCleaned: () => void;
  onFed: () => void;
  onSwitchAnimal: (idx: number) => void;
  onSound: () => void;
  onOpenBullRiding?: () => void;
  careControls?: React.ReactNode;
}> = ({
  bullIndex,
  bullName,
  totalAnimals,
  animalNames,
  alreadyCleanedToday,
  alreadyFedToday,
  alreadyWateredToday,
  isBrushing = false,
  health,
  bullBucklesCount,
  bullPursesLeft,
  bullRideBestSeconds,
  onCleaned,
  onFed,
  onSwitchAnimal,
  onSound,
  onOpenBullRiding,
  careControls,
}) => {
  const [activeTool, setActiveTool] = useState<BullCareTool>(alreadyCleanedToday ? 'feed' : 'brush');
  const [brushedIds, setBrushedIds] = useState<number[]>(
    alreadyCleanedToday ? BULL_DUST_SPOTS.map((s) => s.id) : []
  );
  const [washedIds, setWashedIds] = useState<number[]>(
    alreadyCleanedToday ? BULL_MUD_SPOTS.map((s) => s.id) : []
  );
  const [toolCursor, setToolCursor] = useState<{ x: number; y: number } | null>(null);
  const [happyWiggle, setHappyWiggle] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const cleanSyncedRef = useRef(alreadyCleanedToday);
  const wiggleTimerRef = useRef<number | null>(null);

  const palette = BULL_COAT_PALETTES[bullIndex % BULL_COAT_PALETTES.length];
  const isBrushed = brushedIds.length >= BULL_DUST_SPOTS.length;
  const isWashed = washedIds.length >= BULL_MUD_SPOTS.length;
  const isFullyClean = alreadyCleanedToday || (isBrushed && isWashed);

  const triggerWiggle = useCallback(() => {
    setHappyWiggle(true);
    if (wiggleTimerRef.current) window.clearTimeout(wiggleTimerRef.current);
    wiggleTimerRef.current = window.setTimeout(() => setHappyWiggle(false), 520);
  }, []);

  useEffect(() => {
    setBrushedIds(alreadyCleanedToday ? BULL_DUST_SPOTS.map((s) => s.id) : []);
    setWashedIds(alreadyCleanedToday ? BULL_MUD_SPOTS.map((s) => s.id) : []);
    setActiveTool(alreadyCleanedToday ? 'feed' : 'brush');
    setToolCursor(null);
    cleanSyncedRef.current = alreadyCleanedToday;
  }, [bullIndex, alreadyCleanedToday]);

  useEffect(() => {
    return () => {
      if (wiggleTimerRef.current) window.clearTimeout(wiggleTimerRef.current);
    };
  }, []);

  // Sync official farm cleaning state once dust & mud spots are rubbed clean!
  useEffect(() => {
    if (isBrushed && isWashed && !alreadyCleanedToday && !cleanSyncedRef.current) {
      cleanSyncedRef.current = true;
      farmAudio.playSfx('bull', 0.96 + (bullIndex % 3) * 0.05);
      triggerWiggle();
      onCleaned();
    }
  }, [isBrushed, isWashed, alreadyCleanedToday, bullIndex, onCleaned, triggerWiggle]);

  // Smoothly auto-advance Brush -> Wash -> Feed
  useEffect(() => {
    if (activeTool === 'brush' && isBrushed && !isWashed) {
      setActiveTool('wash');
    } else if (activeTool === 'wash' && isWashed && !alreadyFedToday) {
      setActiveTool('feed');
    }
  }, [activeTool, isBrushed, isWashed, alreadyFedToday]);

  const handleBullPointer = (clientX: number, clientY: number, isClick = false) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 240;
    setToolCursor({ x, y });

    let cleanedSpot = false;
    if (!isBrushed && (activeTool === 'brush' || activeTool === 'wash')) {
      BULL_DUST_SPOTS.forEach((s) => {
        if (Math.hypot(x - s.cx, y - s.cy) <= 30) {
          setBrushedIds((prev) => {
            if (prev.includes(s.id)) return prev;
            cleanedSpot = true;
            farmAudio.playSfx('click');
            triggerWiggle();
            return [...prev, s.id];
          });
        }
      });
    }
    if (!isWashed && (activeTool === 'wash' || isBrushed)) {
      BULL_MUD_SPOTS.forEach((s) => {
        if (Math.hypot(x - s.cx, y - s.cy) <= 30) {
          setWashedIds((prev) => {
            if (prev.includes(s.id)) return prev;
            cleanedSpot = true;
            farmAudio.playSfx('water');
            triggerWiggle();
            return [...prev, s.id];
          });
        }
      });
    }

    if (activeTool === 'feed' && !alreadyFedToday && Math.hypot(x - 84, y - 92) <= 52) {
      draggingRef.current = false;
      setToolCursor(null);
      triggerWiggle();
      onFed();
      return;
    }

    // Friendly bull snort/lowing when directly tapping the bull
    if (isClick && !cleanedSpot && x >= 60 && x <= 290 && y >= 48 && y <= 195) {
      triggerWiggle();
      onSound();
    }
  };

  const cleanNextSpot = () => {
    const nextDust = BULL_DUST_SPOTS.find((s) => !brushedIds.includes(s.id));
    if (nextDust) {
      setActiveTool('brush');
      farmAudio.playSfx('click');
      triggerWiggle();
      setBrushedIds((prev) => [...prev, nextDust.id]);
      return;
    }
    const nextMud = BULL_MUD_SPOTS.find((s) => !washedIds.includes(s.id));
    if (nextMud) {
      setActiveTool('wash');
      farmAudio.playSfx('water');
      triggerWiggle();
      setWashedIds((prev) => [...prev, nextMud.id]);
    }
  };

  const prevAnimalIndex = totalAnimals > 1 ? (bullIndex - 1 + totalAnimals) % totalAnimals : null;
  const nextAnimalIndex = totalAnimals > 1 ? (bullIndex + 1) % totalAnimals : null;
  const prevAnimalName =
    prevAnimalIndex !== null ? animalNames[prevAnimalIndex] || `Bull #${prevAnimalIndex + 1}` : null;
  const nextAnimalName =
    nextAnimalIndex !== null ? animalNames[nextAnimalIndex] || `Bull #${nextAnimalIndex + 1}` : null;

  const bullNeeds: string[] = [];
  if (!alreadyFedToday) bullNeeds.push('hay');
  if (!alreadyWateredToday) bullNeeds.push('water');
  if (!isFullyClean) bullNeeds.push('cleaning');

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/62 backdrop-blur-[2px] p-3.5 sm:p-4 shadow-lg space-y-3">
        {/* Compact Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/84 border border-[#D8C5A0]/80 px-3 py-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#9A3412]">
              Rodeo Bull Corral · Bull #{bullIndex + 1} · {palette.label}
            </div>
            <div className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight">
              Tend &amp; Clean {bullName}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold font-[var(--font-mono)] tabular-nums px-2 py-1 rounded-lg border border-[#BBD9B4] bg-[#E7F3E4] text-[#15803D]">
              HP {health}%
            </span>
            <button
              type="button"
              onClick={() => {
                triggerWiggle();
                onSound();
              }}
              className="min-h-[36px] px-3 py-1 rounded-xl border border-[#DFD2B8] bg-[#FAF4E8] hover:bg-[#F3E9D2] text-xs font-bold text-[#7C2D12] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Hear Bull</span>
            </button>
          </div>
        </div>

        {/* Living Interactive Rodeo Bull Corral Stage */}
        <div className="relative rounded-2xl border-2 border-[#FFFDF7]/55 bg-[#FFFDF7]/18 p-2 sm:p-3 overflow-hidden">
          <div className="relative w-full max-w-[460px] mx-auto">
            <svg
              ref={svgRef}
              viewBox="0 0 360 240"
              onPointerDown={(e) => {
                draggingRef.current = true;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore synthetic pointer capture errors
                }
                handleBullPointer(e.clientX, e.clientY, true);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                handleBullPointer(e.clientX, e.clientY, false);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
                setToolCursor(null);
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
                setToolCursor(null);
              }}
              className="w-full block select-none touch-none cursor-pointer drop-shadow-[0_4px_10px_rgba(32,20,8,0.26)]"
              role="img"
              aria-label={`Interactive Rodeo Bull corral for ${bullName}. Rub across ${bullName} to brush dust and wash mud off.`}
            >
              {/* Sheer sandy corral ground & wooden split-rail fence so real bull corral scenery shines behind */}
              <rect x="8" y="158" width="344" height="74" rx="10" fill="#D4B27A" fillOpacity="0.46" />
              <line x1="8" y1="112" x2="352" y2="112" stroke="#8C582B" strokeOpacity="0.38" strokeWidth="6" />
              <line x1="8" y1="138" x2="352" y2="138" stroke="#8C582B" strokeOpacity="0.38" strokeWidth="6" />
              <rect x="30" y="88" width="12" height="88" rx="3" fill="#6B4120" fillOpacity="0.42" />
              <rect x="314" y="88" width="12" height="88" rx="3" fill="#6B4120" fillOpacity="0.42" />

              {/* Ground shadow beneath bull */}
              <ellipse cx="186" cy="196" rx="84" ry="13" fill="#2B1B0E" fillOpacity="0.28" />

              {/* Full Animated Rodeo Bull */}
              <g
                transform={
                  happyWiggle || isBrushing
                    ? 'translate(186, 126) rotate(-2) scale(1.02) translate(-186, -126)'
                    : undefined
                }
                style={{ transition: 'transform 180ms ease-out' }}
              >
                {/* Swishing bull tail with dark tuft */}
                <path
                  d="M258 96 Q292 110 284 152"
                  fill="none"
                  stroke={palette.coatDark}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <ellipse cx="283" cy="158" rx="6" ry="10" transform="rotate(14 283 158)" fill={palette.outline} />

                {/* Sturdy Bull Legs & Cloven Hooves */}
                <g>
                  <rect x="130" y="128" width="16" height="62" rx="6" fill={palette.coatDark} stroke={palette.outline} strokeWidth="2" />
                  <rect x="154" y="132" width="16" height="58" rx="6" fill={palette.coat} stroke={palette.outline} strokeWidth="2" />
                  <rect x="208" y="132" width="16" height="58" rx="6" fill={palette.coatDark} stroke={palette.outline} strokeWidth="2" />
                  <rect x="230" y="128" width="16" height="62" rx="6" fill={palette.coat} stroke={palette.outline} strokeWidth="2" />
                  {[129, 153, 207, 229].map((hx) => (
                    <rect key={hx} x={hx} y="184" width="18" height="9" rx="3" fill="#1C1917" />
                  ))}
                </g>

                {/* Broad Muscular Bull Barrel & Hindquarters */}
                <ellipse cx="192" cy="112" rx="74" ry="40" fill={palette.coat} stroke={palette.outline} strokeWidth="2.6" />
                {/* Lighter sunlit belly shading */}
                <ellipse cx="194" cy="130" rx="54" ry="18" fill={palette.belly} opacity="0.55" />

                {/* Prominent Muscular Rodeo Bull Shoulder Hump & Deep Chest */}
                <ellipse cx="146" cy="96" rx="40" ry="34" fill={palette.coat} stroke={palette.outline} strokeWidth="2.5" />
                <path
                  d="M124 72 Q146 50 172 72"
                  fill={palette.coatDark}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                />
                {/* Soft coat highlight */}
                <path
                  d="M168 82 Q204 72 242 86"
                  fill="none"
                  stroke="#FFFDF7"
                  strokeOpacity="0.18"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Strong Sculpted Bull Head, Curved Ivory Horns & Brass Nose Ring */}
                <g transform="translate(96, 86)">
                  {/* Back Ear & Front Ear */}
                  <ellipse cx="18" cy="-22" rx="11" ry="5.5" transform="rotate(-24 18 -22)" fill={palette.coatDark} stroke={palette.outline} strokeWidth="1.8" />
                  <ellipse cx="-14" cy="-18" rx="11" ry="5.5" transform="rotate(24 -14 -18)" fill={palette.coat} stroke={palette.outline} strokeWidth="1.8" />

                  {/* Curved Western Bull Horns */}
                  <path
                    d="M-6 -24 Q-32 -30 -30 -52 Q-20 -38 2 -30 Z"
                    fill={palette.horn}
                    stroke={palette.outline}
                    strokeWidth="2"
                  />
                  <path d="M-28 -44 Q-31 -49 -30 -52 Q-25 -46 -22 -42 Z" fill={palette.hornTip} />

                  <path
                    d="M16 -24 Q42 -30 40 -52 Q30 -38 8 -30 Z"
                    fill={palette.horn}
                    stroke={palette.outline}
                    strokeWidth="2"
                  />
                  <path d="M38 -44 Q41 -49 40 -52 Q35 -46 32 -42 Z" fill={palette.hornTip} />

                  {/* Broad Forehead & Cheeks */}
                  <path
                    d="M-24 -16 Q-28 8 -14 26 L18 26 Q32 8 28 -16 Q4 -32 -24 -16 Z"
                    fill={palette.coat}
                    stroke={palette.outline}
                    strokeWidth="2.4"
                  />

                  {/* Fluffy Forehead Curl */}
                  <path d="M-10 -20 Q2 -28 14 -20 Q6 -12 -10 -20 Z" fill={palette.coatDark} />

                  {/* Expressive Eyes */}
                  <circle cx="-11" cy="-3" r="3.4" fill="#0C0A09" />
                  <circle cx="-9.8" cy="-4.3" r="1.1" fill="#FFFFFF" />
                  <circle cx="15" cy="-3" r="3.4" fill="#0C0A09" />
                  <circle cx="16.2" cy="-4.3" r="1.1" fill="#FFFFFF" />

                  {/* Wide Soft Muzzle & Nostrils */}
                  <ellipse cx="2" cy="18" rx="20" ry="13" fill={palette.muzzle} stroke={palette.outline} strokeWidth="2" />
                  <ellipse cx="-6" cy="15" rx="3.4" ry="2.2" transform="rotate(-14 -6 15)" fill="#1C1917" />
                  <ellipse cx="10" cy="15" rx="3.4" ry="2.2" transform="rotate(14 10 15)" fill="#1C1917" />

                  {/* Gleaming Golden Brass Nose Ring */}
                  <circle cx="2" cy="28" r="7.5" fill="none" stroke="#F59E0B" strokeWidth="3.2" />
                  <circle cx="2" cy="28" r="7.5" fill="none" stroke="#FEF08A" strokeWidth="1.1" strokeDasharray="7 16" />

                  {/* Gentle Snort Steam when tapped or happy */}
                  {happyWiggle && (
                    <g opacity="0.82">
                      <circle cx="-16" cy="24" r="4" fill="#FFFDF7" />
                      <circle cx="-24" cy="28" r="5.5" fill="#FFFDF7" opacity="0.7" />
                      <circle cx="20" cy="24" r="4" fill="#FFFDF7" />
                      <circle cx="28" cy="28" r="5.5" fill="#FFFDF7" opacity="0.7" />
                    </g>
                  )}
                </g>
              </g>

              {/* 1. Dusty Coat Spots to Brush Away */}
              {BULL_DUST_SPOTS.map((spot) => {
                if (brushedIds.includes(spot.id) || alreadyCleanedToday) {
                  return (
                    <SparkleStar
                      key={`bull-dust-ok-${spot.id}`}
                      x={spot.cx}
                      y={spot.cy}
                      size={10}
                      fill="#FEF08A"
                      delay={`${spot.id * 0.25}s`}
                    />
                  );
                }
                return (
                  <g key={`bull-dust-${spot.id}`} opacity={activeTool === 'brush' ? 1 : 0.65}>
                    <circle
                      cx={spot.cx}
                      cy={spot.cy}
                      r="14"
                      fill="#C9A87C"
                      opacity="0.78"
                      stroke="#785A32"
                      strokeWidth="1.6"
                      strokeDasharray="3 2"
                    />
                    <circle cx={spot.cx - 4} cy={spot.cy - 2} r="2.4" fill="#785A32" />
                    <circle cx={spot.cx + 4} cy={spot.cy + 3} r="2.2" fill="#785A32" />
                  </g>
                );
              })}

              {/* 2. Muddy Leg & Flank Spots to Wash Clean */}
              {BULL_MUD_SPOTS.map((spot) => {
                if (washedIds.includes(spot.id) || alreadyCleanedToday) {
                  return (
                    <g key={`bull-mud-ok-${spot.id}`} opacity="0.92">
                      <circle cx={spot.cx} cy={spot.cy} r="5.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.4" />
                      <circle cx={spot.cx + 7} cy={spot.cy - 5} r="3.2" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
                    </g>
                  );
                }
                return (
                  <g key={`bull-mud-${spot.id}`} opacity={activeTool === 'wash' || isBrushed ? 1 : 0.72}>
                    <ellipse
                      cx={spot.cx}
                      cy={spot.cy}
                      rx="13"
                      ry="9"
                      fill="#6B4423"
                      opacity="0.9"
                      stroke="#3E2511"
                      strokeWidth="1.4"
                    />
                    <circle cx={spot.cx + 5} cy={spot.cy - 3} r="2.5" fill="#3E2511" />
                  </g>
                );
              })}

              {/* Full Clean Sparkle Crown */}
              {isFullyClean && (
                <g pointerEvents="none">
                  <SparkleStar x={132} y={56} size={11} fill="#FFFFFF" delay="0s" />
                  <SparkleStar x={198} y={58} size={13} fill="#FEF08A" delay="0.45s" />
                  <SparkleStar x={252} y={82} size={11} fill="#FDE047" delay="0.85s" />
                </g>
              )}

              {/* Interactive Hay Feed Trough on Left */}
              <g
                transform="translate(18, 174)"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!alreadyFedToday) {
                    triggerWiggle();
                    onFed();
                  } else {
                    triggerWiggle();
                    onSound();
                  }
                }}
              >
                <rect x="0" y="14" width="72" height="32" rx="7" fill="#9A6838" stroke="#5C3A1E" strokeWidth="2" />
                {!alreadyFedToday && (
                  <g>
                    <ellipse cx="22" cy="14" rx="14" ry="8" fill="#EAB308" stroke="#A16207" strokeWidth="1.5" />
                    <ellipse cx="48" cy="13" rx="15" ry="9" fill="#FACC15" stroke="#A16207" strokeWidth="1.5" />
                  </g>
                )}
                <text x="36" y="34" textAnchor="middle" fill="#FFFDF7" fontSize="9.5" fontWeight="700">
                  {alreadyFedToday ? 'Hay Eaten!' : 'Tap Hay!'}
                </text>
              </g>

              {/* Happy hearts when brushed, fed, or tapped */}
              {(happyWiggle || isBrushing) && (
                <g fill="#DC2626" fontSize="18" pointerEvents="none">
                  <text x="58" y="42">♥</text>
                  <text x="118" y="34">♥</text>
                  <text x="208" y="52">♥</text>
                </g>
              )}

              {/* Moving Brush or Wash Sponge following finger/mouse while rubbing the bull! */}
              {toolCursor && (
                <g transform={`translate(${toolCursor.x}, ${toolCursor.y})`} pointerEvents="none">
                  {activeTool === 'wash' || isBrushed ? (
                    <g>
                      <rect x="-15" y="-10" width="30" height="20" rx="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
                      <circle cx="-6" cy="-2" r="2.2" fill="#E0F2FE" />
                      <circle cx="5" cy="3" r="2.5" fill="#E0F2FE" />
                      <circle cx="14" cy="-12" r="4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.2" />
                    </g>
                  ) : (
                    <g transform="rotate(-18)">
                      <rect x="-18" y="-9" width="36" height="12" rx="5" fill="#9A5B25" stroke="#5C3312" strokeWidth="1.8" />
                      <rect x="-16" y="3" width="32" height="8" rx="2" fill="#FDE68A" stroke="#B45309" strokeWidth="1.4" />
                    </g>
                  )}
                </g>
              )}
            </svg>
          </div>

          {/* Interactive Grooming Progress Strip right inside the corral */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7]/88 border border-[#D8C5A0]/80 px-3 py-2">
            <div className="text-xs font-bold text-[#4A3D2C]">
              {isFullyClean
                ? bullNeeds.length === 0
                  ? `${bullName} is fed, watered, and sparkling clean!`
                  : `${bullName} is sparkling clean! Still needs ${bullNeeds.join(' & ')}.`
                : `Rub your finger or mouse across ${bullName} to clean (${brushedIds.length}/${BULL_DUST_SPOTS.length} dust · ${washedIds.length}/${BULL_MUD_SPOTS.length} mud)`}
            </div>
            {!isFullyClean && (
              <button
                type="button"
                onClick={cleanNextSpot}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-[#92400E] hover:bg-[#78350F] text-[#FEF3C7] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{!isBrushed ? 'Brush Spot' : 'Wash Mud'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Feed, Water & Brush Prop Controls right below the Bull */}
        {careControls}

        {/* 1st-Person Bull Riding Arena Challenge Banner */}
        {onOpenBullRiding && (
          <div className="rounded-2xl border-2 border-[#EA580C] bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#B45309] p-4 sm:p-5 text-white shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FEF08A]">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>1st-Person Rodeo Arena Challenge</span>
                </div>
                <h3 className="font-[var(--font-display)] text-lg sm:text-xl font-bold leading-tight">
                  Ride {bullName} in the Bull Riding Arena!
                </h3>
                <p className="text-xs text-[#FFEDD5] leading-relaxed">
                  Keep your cursor or finger on the bucking bull as {bullName} spins and leaps around the arena for 8.0 seconds to win coins, XP &amp; Rodeo Buckles!
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-bold font-[var(--font-mono)] text-[#FEF08A] tabular-nums">
                  <span>
                    Buckles: {bullBucklesCount}/{BULL_RIDE_BUCKLES.length}
                  </span>
                  <span>·</span>
                  <span>
                    Purses Today: {bullPursesLeft}/{BULL_RIDE_DAILY_PURSE_LIMIT}
                  </span>
                  {bullRideBestSeconds ? (
                    <>
                      <span>·</span>
                      <span>Best Ride: {bullRideBestSeconds.toFixed(1)}s</span>
                    </>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenBullRiding}
                className="min-h-[52px] px-5 py-3 rounded-xl bg-[#FEF08A] hover:bg-[#FDE047] text-[#7C2D12] font-[var(--font-display)] text-sm sm:text-base font-extrabold shadow-lg inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-5 h-5 shrink-0" />
                <span>Ride {bullName}!</span>
              </button>
            </div>
          </div>
        )}

        {/* Prev / Next Bull Navigation */}
        {prevAnimalIndex !== null && nextAnimalIndex !== null && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EFE6D5]">
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('bull', 0.95);
                onSwitchAnimal(prevAnimalIndex);
              }}
              className="min-h-[42px] pl-2.5 pr-3 py-1 rounded-xl border border-[#DFD2B8] bg-white hover:bg-[#FAF4E8] text-xs font-bold text-[#4A3D2C] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="w-6 h-6 rounded-md bg-[#FFFDF7] border border-[#E5D7BC] flex items-center justify-center shrink-0">
                <AnimalIcon type="bulls" variant={prevAnimalIndex} className="w-5 h-5" />
              </span>
              <span>Prev: {prevAnimalName}</span>
            </button>

            <span className="text-xs font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums">
              {bullIndex + 1}/{totalAnimals}
            </span>

            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('bull', 1.02);
                onSwitchAnimal(nextAnimalIndex);
              }}
              className="min-h-[42px] pl-2 pr-3 py-1 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0">
                <AnimalIcon type="bulls" variant={nextAnimalIndex} className="w-6 h-6" />
              </span>
              <span>Next: {nextAnimalName}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * FULL-SCREEN HABITAT SHELL FOR DUCKS, COWS, GOATS, SHEEP, HORSES, PIGS, BULLS, SHEEPDOG & BARN OWLS
 * ========================================================================== */
export const AnimalHabitatScreen: React.FC<AnimalHabitatScreenProps> = ({
  state,
  nowMs,
  habitatType,
  initialAnimalIndex = null,
  onCompleteCowMilk,
  onCompleteGoatMilk,
  onCompleteSheepShear,
  onCompleteHorseGroom,
  onCompletePigBristle,
  onCraftHorseBrush,
  onBuyHorseBrush,
  onShovelHorseManure,
  onMakeManureCompostSoil,
  onCompleteSheepdogPlay,
  onCollectDuckEgg,
  onPatrolWithOwl,
  onIndividualCareAction,
  onCraftWoolItem,
  onBreedAnimal,
  onCareForBaby,
  onCareAction,
  onUpgradePen,
  onSwitchHabitat,
  onOpenCareHut,
  onAutoCarePen,
  onRunFarrierPrep,
  onOpenAssistant,
  onOpenRodeo,
  onOpenBullRiding,
  onGoToMarket,
  onGoToFields,
  onClose,
  nextStepBanner,
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [activeSoundBubble, setActiveSoundBubble] = useState<string | null>(null);
  const [justCleanedKey, setJustCleanedKey] = useState<string | null>(null);
  const [cowFeedingKey, setCowFeedingKey] = useState<string | null>(null);
  const [cowWateringKey, setCowWateringKey] = useState<string | null>(null);
  const [cowBrushingKey, setCowBrushingKey] = useState<string | null>(null);
  const [pigTool, setPigTool] = useState<'brush' | 'clippers'>('brush');
  const soundTimerRef = useRef<number | null>(null);
  const cleanBurstTimerRef = useRef<number | null>(null);
  const cowFeedTimerRef = useRef<number | null>(null);
  const cowWaterTimerRef = useRef<number | null>(null);
  const cowBrushTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setBackdropFailed(false);
    setActiveSoundBubble(null);
    setJustCleanedKey(null);
    setCowFeedingKey(null);
    setCowWateringKey(null);
    setCowBrushingKey(null);
    setPigTool('brush');
  }, [habitatType]);

  useEffect(() => {
    return () => {
      if (soundTimerRef.current) window.clearTimeout(soundTimerRef.current);
      if (cleanBurstTimerRef.current) window.clearTimeout(cleanBurstTimerRef.current);
      if (cowFeedTimerRef.current) window.clearTimeout(cowFeedTimerRef.current);
      if (cowWaterTimerRef.current) window.clearTimeout(cowWaterTimerRef.current);
      if (cowBrushTimerRef.current) window.clearTimeout(cowBrushTimerRef.current);
    };
  }, []);

  const triggerCleanSparkleBurst = (idx: number) => {
    const key = `${habitatType}-${idx}`;
    setJustCleanedKey(key);
    if (cleanBurstTimerRef.current) window.clearTimeout(cleanBurstTimerRef.current);
    cleanBurstTimerRef.current = window.setTimeout(() => {
      setJustCleanedKey((curr) => (curr === key ? null : curr));
    }, 1850);
  };

  const triggerCowFeedDissipate = (idx: number) => {
    const key = `${habitatType}-${idx}`;
    setCowFeedingKey(key);
    if (cowFeedTimerRef.current) window.clearTimeout(cowFeedTimerRef.current);
    cowFeedTimerRef.current = window.setTimeout(() => {
      setCowFeedingKey((curr) => (curr === key ? null : curr));
    }, 900);
  };

  const triggerCowWaterDissipate = (idx: number) => {
    const key = `${habitatType}-${idx}`;
    setCowWateringKey(key);
    if (cowWaterTimerRef.current) window.clearTimeout(cowWaterTimerRef.current);
    cowWaterTimerRef.current = window.setTimeout(() => {
      setCowWateringKey((curr) => (curr === key ? null : curr));
    }, 900);
  };

  const triggerCowBrushSweep = (idx: number) => {
    const key = `${habitatType}-${idx}`;
    setCowBrushingKey(key);
    if (cowBrushTimerRef.current) window.clearTimeout(cowBrushTimerRef.current);
    cowBrushTimerRef.current = window.setTimeout(() => {
      setCowBrushingKey((curr) => (curr === key ? null : curr));
    }, 980);
  };

  const pen = state.animals[habitatType];
  const spec = ANIMAL_SPECS[habitatType];
  const meta = HABITAT_META[habitatType];
  const currentTier = getPenCurrentTierSpec(habitatType, pen);
  const nextUpgrade = getNextPenUpgrade(habitatType, pen);
  const maxAdults = getPenMaxCount(habitatType, pen);
  const valuation = getAnimalSellPrice(habitatType, pen);
  const animalHealths = useMemo(() => getAnimalHealths(pen), [pen]);
  const illSet = useMemo(() => new Set(getIllIndices(pen)), [pen]);
  const { fedSet, wateredSet } = useMemo(() => getIndividualCareSets(pen), [pen]);
  const avgPenHealth = useMemo(() => getPenAverageHealth(pen), [pen]);
  const productId = spec.productId;
  const listing = productId ? hydrateMarketListing(state.market[productId]) : null;
  const barnQty = productId ? state.barn[productId] || 0 : 0;
  const singleFeedCost = getIndividualAnimalFeedCost(habitatType);
  const hasSingleHomegrownFeed = (state.barn[spec.feedCrop] || 0) >= 1;

  const pendingIndices = useMemo(() => {
    if (habitatType === 'ducks') return getUncollectedDuckIndices(pen);
    if (habitatType === 'owls') return getUnpatrolledOwlIndices(pen);
    if (habitatType === 'cows') return getUnmilkedCowIndices(pen);
    if (habitatType === 'goats') return getUnmilkedGoatIndices(pen);
    if (habitatType === 'sheep') return getUnshornSheepIndices(pen);
    if (habitatType === 'pigs') return getUnbristledPigIndices(pen);
    if (habitatType === 'sheepdog') return getUnplayedSheepdogIndices(pen);
    if (habitatType === 'bulls') {
      const { fedSet: bFed, wateredSet: bWater } = getIndividualCareSets(pen);
      return Array.from({ length: pen.count }, (_, idx) => idx).filter(
        (idx) => !bFed.has(idx) || !bWater.has(idx)
      );
    }
    return getUngroomedHorseIndices(pen);
  }, [habitatType, pen]);

  const doneSet = useMemo(() => {
    if (habitatType === 'ducks') {
      return new Set(pen.collectedDuckIndicesToday ?? []);
    }
    if (habitatType === 'owls') {
      return new Set(pen.patrolledIndicesToday ?? []);
    }
    if (habitatType === 'cows' || habitatType === 'goats') {
      return new Set(pen.milkedIndicesToday ?? []);
    }
    if (habitatType === 'sheep') {
      return new Set(pen.shornIndicesToday ?? []);
    }
    if (habitatType === 'pigs') {
      return new Set(pen.bristledIndicesToday ?? []);
    }
    if (habitatType === 'sheepdog') {
      return new Set(pen.playedIndicesToday ?? []);
    }
    if (habitatType === 'bulls') {
      const { fedSet: bFed, wateredSet: bWater } = getIndividualCareSets(pen);
      const completed = Array.from({ length: pen.count }, (_, idx) => idx).filter(
        (idx) => bFed.has(idx) && bWater.has(idx)
      );
      return new Set(completed);
    }
    return new Set(pen.groomedIndicesToday ?? []);
  }, [habitatType, pen]);

  const [selectedIndex, setSelectedIndex] = useState<number>(() => {
    if (initialAnimalIndex !== null && initialAnimalIndex >= 0 && initialAnimalIndex < pen.count) {
      return initialAnimalIndex;
    }
    return pendingIndices.length > 0 ? pendingIndices[0] : 0;
  });

  useEffect(() => {
    setSelectedIndex(pendingIndices.length > 0 ? pendingIndices[0] : 0);
  }, [habitatType]);

  useEffect(() => {
    if (selectedIndex >= pen.count && pen.count > 0) {
      setSelectedIndex(0);
    }
  }, [pen.count, selectedIndex]);

  useEffect(() => {
    if (habitatType === 'pigs') {
      setPigTool('brush');
    }
  }, [habitatType, selectedIndex]);

  const nextReadyIndex = useMemo(() => {
    const others = pendingIndices.filter((idx) => idx !== selectedIndex);
    return others.length > 0 ? others[0] : null;
  }, [pendingIndices, selectedIndex]);

  const nextReadyName =
    nextReadyIndex !== null ? meta.names[nextReadyIndex] || `${spec.singular} #${nextReadyIndex + 1}` : null;

  const selectedName = meta.names[selectedIndex] || `${spec.singular} #${selectedIndex + 1}`;
  const selectedIsIll = illSet.has(selectedIndex);
  const selectedFed = fedSet.has(selectedIndex);
  const selectedWatered = wateredSet.has(selectedIndex);
  const selectedCared = isAnimalCleanNow(pen, selectedIndex, nowMs);
  const selectedCleanMinsLeft = getCleanMinutesRemaining(pen, selectedIndex, nowMs);
  const isRichBonus =
    ((selectedFed && selectedWatered) || (pen.fedToday && pen.wateredToday)) && pen.happiness >= 85;

  const playHabitatSound = (idx: number) => {
    const pitchScale = 0.92 + (idx % 4) * 0.06;
    farmAudio.playSfx(meta.sound, pitchScale);
    const name = meta.names[idx] || `${spec.singular} #${idx + 1}`;
    setActiveSoundBubble(`${name}: "${meta.soundPhrase}"`);
    if (soundTimerRef.current) window.clearTimeout(soundTimerRef.current);
    soundTimerRef.current = window.setTimeout(() => setActiveSoundBubble(null), 2600);
  };

  const marketDelta = listing ? listing.price - listing.basePrice : 0;
  const marketDemandLabel = listing
    ? listing.trend === 'high'
      ? `High Demand (+$${marketDelta} extra)`
      : listing.trend === 'low'
      ? `Surplus (-$${Math.abs(marketDelta)})`
      : 'Steady Market Price'
    : '';

  // Inline individual Feed, Water & Clean controls placed directly inside each animal's station
  const isDairyMilkingHabitat = habitatType === 'cows' || habitatType === 'goats';
  const hasInteractiveCareProps = true;
  const dairyFeedName =
    habitatType === 'ducks'
      ? 'Duck Feed'
      : habitatType === 'owls'
      ? 'Owl Feed'
      : habitatType === 'cows'
      ? 'Cow Feed'
      : habitatType === 'goats'
      ? 'Goat Feed'
      : habitatType === 'sheep'
      ? 'Sheep Feed'
      : habitatType === 'horses'
      ? 'Horse Feed'
      : habitatType === 'bulls'
      ? 'Bull Feed'
      : habitatType === 'sheepdog'
      ? 'Dog Feed'
      : 'Pig Feed';
  const cowAnimKey = `${habitatType}-${selectedIndex}`;
  const isCowFeeding = cowFeedingKey === cowAnimKey;
  const isCowWatering = cowWateringKey === cowAnimKey;
  const isCowBrushing = cowBrushingKey === cowAnimKey;

  const individualCareControls =
    pen.count > 0 && !selectedIsIll ? (
      hasInteractiveCareProps ? (
        <div className="rounded-xl border border-[#D8C5A0]/85 bg-[#FFFDF7]/82 backdrop-blur-xs px-2.5 sm:px-3 py-2.5">
          <div
            className={
              habitatType === 'pigs'
                ? 'grid grid-cols-4 gap-1.5 sm:gap-2.5 max-w-xl mx-auto items-end'
                : 'grid grid-cols-3 gap-2.5 max-w-md mx-auto items-end'
            }
          >
            {/* 1. Touch Feed Trough — feed visibly dissipates when eaten */}
            <button
              type="button"
              disabled={selectedFed && !isCowFeeding}
              onClick={() => {
                if (selectedFed) return;
                const canAffordFeed = hasSingleHomegrownFeed || state.coins >= singleFeedCost;
                onIndividualCareAction(selectedIndex, 'feed');
                if (canAffordFeed) {
                  triggerCowFeedDissipate(selectedIndex);
                }
              }}
              aria-label={
                selectedFed
                  ? `${selectedName} ate the ${dairyFeedName.toLowerCase()}`
                  : hasSingleHomegrownFeed
                  ? `Touch ${dairyFeedName.toLowerCase()} to feed ${selectedName} (1 ${CROPS[spec.feedCrop].name})`
                  : `Touch ${dairyFeedName.toLowerCase()} to feed ${selectedName} ($${singleFeedCost})`
              }
              title={
                selectedFed
                  ? `${selectedName} was fed today`
                  : hasSingleHomegrownFeed
                  ? `Tap ${dairyFeedName.toLowerCase()} to feed ${selectedName} (1 ${CROPS[spec.feedCrop].name})`
                  : `Tap ${dairyFeedName.toLowerCase()} to feed ${selectedName} ($${singleFeedCost})`
              }
              className={`group rounded-2xl px-1.5 sm:px-2 pt-1.5 pb-1.5 flex flex-col items-center justify-end transition-all ${
                selectedFed && !isCowFeeding
                  ? 'bg-[#E7F3E4]/85 border border-[#BBD9B4] cursor-default'
                  : 'bg-[#FFF7E6]/90 hover:bg-[#FEF3C7] border border-[#E6BE78] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-xs'
              }`}
            >
              <CowFeedPropSvg
                uid={`${habitatType}-feed-${selectedIndex}`}
                fed={selectedFed}
                dissipating={isCowFeeding}
                className={
                  habitatType === 'pigs'
                    ? 'w-full max-w-[70px] h-[40px] sm:h-[48px] drop-shadow-sm overflow-visible'
                    : undefined
                }
              />
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold leading-tight whitespace-nowrap ${
                  selectedFed && !isCowFeeding
                    ? 'bg-[#2D5A27] text-white'
                    : 'bg-[#B45309] text-white group-hover:bg-[#92400E]'
                }`}
              >
                {selectedFed && !isCowFeeding ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>Fed</span>
                  </>
                ) : (
                  <span>{hasSingleHomegrownFeed ? dairyFeedName : `Feed $${singleFeedCost}`}</span>
                )}
              </span>
            </button>

            {/* 2. Touch Water Bucket — blue water visibly drains & dissipates */}
            <button
              type="button"
              disabled={selectedWatered && !isCowWatering}
              onClick={() => {
                if (selectedWatered) return;
                onIndividualCareAction(selectedIndex, 'water');
                triggerCowWaterDissipate(selectedIndex);
              }}
              aria-label={
                selectedWatered
                  ? `${selectedName} drank her fresh water`
                  : `Touch water bucket to give ${selectedName} fresh water`
              }
              title={
                selectedWatered
                  ? `${selectedName} was watered today`
                  : `Tap water bucket to water ${selectedName}`
              }
              className={`group rounded-2xl px-1.5 sm:px-2 pt-1 pb-1.5 flex flex-col items-center justify-end transition-all ${
                selectedWatered && !isCowWatering
                  ? 'bg-[#E7F3E4]/85 border border-[#BBD9B4] cursor-default'
                  : 'bg-[#F0F9FF]/90 hover:bg-[#E0F2FE] border border-[#7DD3FC] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-xs'
              }`}
            >
              <CowWaterBucketPropSvg
                uid={`${habitatType}-water-${selectedIndex}`}
                watered={selectedWatered}
                draining={isCowWatering}
                className={
                  habitatType === 'pigs'
                    ? 'w-full max-w-[70px] h-[42px] sm:h-[50px] drop-shadow-sm overflow-visible'
                    : undefined
                }
              />
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold leading-tight whitespace-nowrap ${
                  selectedWatered && !isCowWatering
                    ? 'bg-[#2D5A27] text-white'
                    : 'bg-[#0284C7] text-white group-hover:bg-[#0369A1]'
                }`}
              >
                {selectedWatered && !isCowWatering ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>Watered</span>
                  </>
                ) : (
                  <span>Water</span>
                )}
              </span>
            </button>

            {/* 3. Touch Grooming Brush — for pigs, activates manual back-and-forth brushing; for other animals, sweeps clean */}
            <button
              type="button"
              disabled={habitatType !== 'pigs' && selectedCared && !isCowBrushing}
              onClick={() => {
                if (habitatType === 'pigs') {
                  farmAudio.playSfx(pigTool === 'brush' ? 'pig' : 'click');
                  setPigTool('brush');
                  return;
                }
                if (selectedCared) return;
                triggerCowBrushSweep(selectedIndex);
                triggerCleanSparkleBurst(selectedIndex);
                onIndividualCareAction(selectedIndex, 'brush');
              }}
              aria-label={
                habitatType === 'pigs'
                  ? selectedCared
                    ? `${selectedName} is brushed clean. Tap to use the manual wooden brush.`
                    : `Select wooden brush to rub back and forth across ${selectedName}`
                  : selectedCared
                  ? `${selectedName} is brushed and sparkling clean`
                  : `Touch brush to clean ${selectedName}`
              }
              title={
                habitatType === 'pigs'
                  ? `Select Brush, then rub back and forth across ${selectedName}`
                  : selectedCared
                  ? `${selectedName} is sparkling clean`
                  : `Tap wooden brush to clean ${selectedName}`
              }
              className={`group rounded-2xl px-1.5 sm:px-2 pt-1.5 pb-1.5 flex flex-col items-center justify-end transition-all ${
                habitatType === 'pigs'
                  ? pigTool === 'brush'
                    ? selectedCared
                      ? 'bg-[#E7F3E4]/95 border-2 border-[#2D5A27] ring-2 ring-[#2D5A27]/25 cursor-pointer shadow-sm'
                      : 'bg-[#FEF3C7] border-2 border-[#92400E] ring-2 ring-[#F59E0B]/35 cursor-pointer shadow-sm'
                    : 'bg-[#FFFBEB]/90 hover:bg-[#FEF3C7] border border-[#F5D08A] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-xs'
                  : selectedCared && !isCowBrushing
                  ? 'bg-[#E7F3E4]/85 border border-[#BBD9B4] cursor-default'
                  : 'bg-[#FFFBEB]/90 hover:bg-[#FEF3C7] border border-[#F5D08A] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-xs'
              }`}
            >
              <CowBrushPropSvg
                uid={`${habitatType}-brush-${selectedIndex}`}
                clean={selectedCared}
                className={
                  habitatType === 'pigs'
                    ? 'w-full max-w-[70px] h-[40px] sm:h-[48px] drop-shadow-sm overflow-visible'
                    : undefined
                }
              />
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold leading-tight whitespace-nowrap ${
                  selectedCared && !isCowBrushing
                    ? 'bg-[#2D5A27] text-white'
                    : 'bg-[#78350F] text-[#FEF3C7] group-hover:bg-[#92400E]'
                }`}
              >
                {selectedCared && !isCowBrushing ? (
                  <>
                    <Sparkles className="w-3 h-3 text-[#FDE047] shrink-0" />
                    <span>
                      {selectedCleanMinsLeft > 0 ? `Clean ${selectedCleanMinsLeft}m` : 'Clean'}
                    </span>
                  </>
                ) : (
                  <span>{habitatType === 'pigs' && pigTool === 'brush' ? 'Rub Pig' : 'Brush'}</span>
                )}
              </span>
            </button>

            {/* 4. Pig Clippers right next to Brush — 1 easy tap for young kids to switch from brushing to trimming bristles */}
            {habitatType === 'pigs' && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  setPigTool('clippers');
                }}
                aria-label={
                  doneSet.has(selectedIndex)
                    ? `${selectedName}'s bristles are trimmed today`
                    : `Select clippers to trim bristles on ${selectedName}`
                }
                title={
                  doneSet.has(selectedIndex)
                    ? `${selectedName}'s bristles are trimmed today`
                    : `Tap clippers to trim bristles on ${selectedName}`
                }
                className={`group rounded-2xl px-1.5 sm:px-2 pt-1.5 pb-1.5 flex flex-col items-center justify-end transition-all cursor-pointer ${
                  pigTool === 'clippers'
                    ? doneSet.has(selectedIndex)
                      ? 'bg-[#E7F3E4]/95 border-2 border-[#2D5A27] ring-2 ring-[#2D5A27]/25 shadow-sm'
                      : 'bg-[#FDF2F8] border-2 border-[#BE185D] ring-2 ring-[#EC4899]/35 shadow-sm'
                    : doneSet.has(selectedIndex)
                    ? 'bg-[#E7F3E4]/85 hover:bg-[#DCF0D7] border border-[#BBD9B4] shadow-xs'
                    : 'bg-[#FFF5F9]/90 hover:bg-[#FCE7F3] border border-[#F9A8D4] hover:-translate-y-0.5 active:scale-95 shadow-xs'
                }`}
              >
                <PigClippersPropSvg
                  uid={`pigs-clippers-${selectedIndex}`}
                  done={doneSet.has(selectedIndex)}
                  active={pigTool === 'clippers'}
                  className="w-full max-w-[70px] h-[40px] sm:h-[48px] drop-shadow-sm overflow-visible"
                />
                <span
                  className={`mt-1 inline-flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold leading-tight whitespace-nowrap ${
                    doneSet.has(selectedIndex)
                      ? 'bg-[#2D5A27] text-white'
                      : 'bg-[#BE185D] text-white group-hover:bg-[#9D174D]'
                  }`}
                >
                  {doneSet.has(selectedIndex) ? (
                    <>
                      <Check className="w-3 h-3 shrink-0" />
                      <span>Trimmed</span>
                    </>
                  ) : (
                    <span>{pigTool === 'clippers' ? 'Clippers ✓' : 'Clippers'}</span>
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#D8C5A0]/80 bg-[#FFFDF7]/80 backdrop-blur-xs px-3 py-2 flex flex-wrap items-center justify-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#5C4B3A] mr-1">
            Care for {selectedName}:
          </span>
          <button
            type="button"
            disabled={selectedFed}
            onClick={() => onIndividualCareAction(selectedIndex, 'feed')}
            className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              selectedFed
                ? 'bg-[#E7F3E4] text-[#2D5A27] border border-[#BBD9B4] cursor-default'
                : 'bg-[#D97706] text-white hover:bg-[#B45309] cursor-pointer shadow-xs'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 shrink-0" />
            <span>
              {selectedFed
                ? `${selectedName} Fed`
                : hasSingleHomegrownFeed
                ? `Feed ${selectedName} (1 ${CROPS[spec.feedCrop].name})`
                : `Feed ${selectedName} ($${singleFeedCost})`}
            </span>
          </button>

          <button
            type="button"
            disabled={selectedWatered}
            onClick={() => onIndividualCareAction(selectedIndex, 'water')}
            className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              selectedWatered
                ? 'bg-[#E7F3E4] text-[#2D5A27] border border-[#BBD9B4] cursor-default'
                : 'bg-[#0284C7] text-white hover:bg-[#0369A1] cursor-pointer shadow-xs'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 shrink-0" />
            <span>{selectedWatered ? `${selectedName} Watered` : `Water ${selectedName}`}</span>
          </button>

          <button
            type="button"
            disabled={selectedCared}
            onClick={() => {
              triggerCleanSparkleBurst(selectedIndex);
              onIndividualCareAction(selectedIndex, 'brush');
            }}
            className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              selectedCared
                ? 'bg-[#E7F3E4] text-[#2D5A27] border border-[#BBD9B4] cursor-default'
                : 'border border-[#38BDF8] bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer shadow-xs'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 shrink-0 ${selectedCared ? 'text-[#D97706]' : 'text-[#0284C7]'}`} />
            <span>{selectedCared ? `${selectedName} Clean` : `Clean ${selectedName}`}</span>
          </button>
        </div>
      )
    ) : null;

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#3A2818] text-[#2B241A] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      {/* Full-Screen Atmospheric Barn / Barnyard Backdrop (Airy light scrim so the scenery shines!) */}
      {!backdropFailed && (
        <img
          src={meta.backdropSrc}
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
            'linear-gradient(180deg, rgba(30, 20, 10, 0.06) 0%, rgba(30, 20, 10, 0.14) 55%, rgba(25, 16, 8, 0.24) 100%)',
        }}
      />

      {/* Compact Translucent Top Navigation Header */}
      <header className="relative z-10 shrink-0 border-b border-[#FFFDF7]/60 bg-[#FBF7EE]/76 backdrop-blur-sm px-3 sm:px-6 py-2">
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
              <span>Back to Barnyard</span>
            </button>

            <div className="min-w-0">
              <h1 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight truncate">
                {currentTier.name}
              </h1>
              <div className="text-xs font-semibold text-[#6B5B4A] truncate font-[var(--font-mono)] tabular-nums">
                {pen.count}/{maxAdults} {spec.name} · Avg Health {avgPenHealth}% · Happiness {pen.happiness}% · {valuation.grade}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            {(() => {
              const assistant = getFarmAssistant(state);
              if (assistant.tier < 1) {
                if (!onOpenAssistant) return null;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onOpenAssistant();
                    }}
                    title="Hire a Barn Assistant & design their look"
                    className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl border border-[#D97706]/60 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-xs sm:text-sm font-bold text-[#92400E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <FarmhandIcon className="w-6 h-6 shrink-0" />
                    <span>Hire Assistant</span>
                  </button>
                );
              }
              if (!onAutoCarePen || pen.count <= 0) return null;
              const penNeeds = getPenAutoCareNeeds(pen, assistant.tier >= 2, nowMs);
              return (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={penNeeds.totalPending === 0}
                    onClick={() => {
                      if (!selectedIsIll) {
                        if (!selectedFed && (hasSingleHomegrownFeed || state.coins >= singleFeedCost)) {
                          triggerCowFeedDissipate(selectedIndex);
                        }
                        if (!selectedWatered) {
                          triggerCowWaterDissipate(selectedIndex);
                        }
                        if (assistant.tier >= 2 && !selectedCared) {
                          triggerCowBrushSweep(selectedIndex);
                          triggerCleanSparkleBurst(selectedIndex);
                        }
                      }
                      onAutoCarePen();
                    }}
                    title={
                      assistant.tier >= 2
                        ? `${assistant.name}: feed, water & brush every healthy animal in this pen`
                        : `${assistant.name}: feed & water every healthy animal in this pen`
                    }
                    className={`min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors ${
                      penNeeds.totalPending > 0
                        ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white cursor-pointer'
                        : 'border border-[#BBD9B4] bg-[#ECF8E9] text-[#1E4E24] cursor-default'
                    }`}
                  >
                    <div className="w-6 h-7 rounded-md bg-[#EBF6E7] border border-white/70 flex items-center justify-center shrink-0 overflow-hidden">
                      <CustomFarmerPortrait farmer={assistant.avatar} className="w-6 h-7" showBackdrop={false} />
                    </div>
                    <span>
                      {penNeeds.totalPending > 0
                        ? `${assistant.name}: ${assistant.tier >= 2 ? 'Feed, Water & Brush' : 'Feed & Water'} (${penNeeds.totalPending})`
                        : `${assistant.name}: Pen Cared ✓`}
                    </span>
                  </button>
                  {onOpenAssistant && (
                    <button
                      type="button"
                      onClick={() => {
                        farmAudio.playSfx('click');
                        onOpenAssistant();
                      }}
                      aria-label={`Customize or upgrade ${assistant.name}`}
                      title={`Customize or upgrade ${assistant.name}`}
                      className="min-h-[40px] px-2.5 py-1 rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] text-xs font-bold text-[#4A3D2C] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              );
            })()}

            {(habitatType === 'sheep' || habitatType === 'horses' || habitatType === 'pigs') &&
              hasHiredWorker(state, 'shearer_farrier') &&
              onRunFarrierPrep &&
              (() => {
                const farrier = getFarmWorkerProfile(state, 'shearer_farrier');
                const farrierStaff = getWorkerStaffingOverview(state).roles.shearer_farrier;
                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedIsIll) {
                        triggerCowBrushSweep(selectedIndex);
                        triggerCleanSparkleBurst(selectedIndex);
                      }
                      onRunFarrierPrep();
                    }}
                    title={`${farrier.name}: Clean & brush sheep, horses, and pigs and craft Horse Brushes (${farrierStaff.hired}/${farrierStaff.needed} staffed)`}
                    className="min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl border border-[#7C3AED]/45 bg-[#F5F3FF] hover:bg-[#EDE9FE] text-xs sm:text-sm font-bold text-[#5B21B6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <div className="w-6 h-7 rounded-md bg-[#F4ECDC] overflow-hidden shrink-0">
                      <CustomFarmerPortrait farmer={farrier.avatar} className="w-6 h-7" showBackdrop={false} />
                    </div>
                    <span>
                      {farrier.name}: Farrier Prep
                      {farrierStaff.needed > 1 ? ` (${farrierStaff.hired}/${farrierStaff.needed})` : ''}
                    </span>
                  </button>
                );
              })()}

            {/* Hear Active Animal Sound Button right in Header */}
            {pen.count > 0 && (
              <button
                type="button"
                onClick={() => playHabitatSound(selectedIndex)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#D97706]/45 text-xs sm:text-sm font-bold text-[#78350F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Volume2 className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>
                  Hear {selectedName} ({meta.soundButtonLabel})
                </span>
              </button>
            )}

            {productId && listing ? (
              <>
                <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#4A3D2C] font-[var(--font-mono)] tabular-nums">
                  <ProductIcon id={productId} className="w-5 h-5" />
                  <span>{barnQty} in Barn</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2D5A27]">${listing.price} today</span>
                </div>

                {barnQty > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onClose();
                      onGoToMarket(productId);
                    }}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#2D5A27] text-xs sm:text-sm font-bold text-white hover:bg-[#23481E] shadow-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>
                      {isDairyMilkingHabitat
                        ? `Sell Milk (${barnQty})`
                        : habitatType === 'ducks'
                        ? `Sell Duck Eggs (${barnQty})`
                        : habitatType === 'sheep'
                        ? `Sell Wool (${barnQty})`
                        : habitatType === 'horses'
                        ? `Sell Passes (${barnQty})`
                        : `Sell at Market (${barnQty})`}
                    </span>
                  </button>
                )}
              </>
            ) : habitatType === 'pigs' ? (
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#4A3D2C] font-[var(--font-mono)] tabular-nums">
                <span>Bristles: {state.pigBristles}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#2D5A27]">Brushes: {state.horseBrushes}</span>
              </div>
            ) : habitatType === 'owls' ? (
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#2D5A27] font-[var(--font-mono)] tabular-nums">
                <span>Barn Guardian Active</span>
              </div>
            ) : habitatType === 'bulls' ? (
              <div className="flex items-center gap-2">
                {onOpenBullRiding && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('bull');
                      onClose();
                      onOpenBullRiding(selectedIndex);
                    }}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs sm:text-sm font-bold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Enter Bull Riding!</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#2D5A27] font-[var(--font-mono)] tabular-nums">
                <span>Flock Guardian Active</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {nextStepBanner && <div className="relative z-10 shrink-0">{nextStepBanner}</div>}

      {/* Main Scrollable Habitat Content — Individual Animal Stall Lineup + Interactive Station */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll">
        <div className="max-w-5xl mx-auto p-3.5 sm:p-5 space-y-4">
          {/* Individual Animal Showcase Strip (Hen-House style individual cards so every animal is visible at a glance!) */}
          {pen.count > 0 && (
            <section aria-label={`Your ${spec.name} in ${meta.title}`} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-xs font-bold text-[#FFFDF7] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                  Your {spec.name} ({pen.count}/{maxAdults}) — tap any {spec.singular.toLowerCase()} to visit
                </span>
                <span className="text-[11px] font-bold font-[var(--font-mono)] tabular-nums text-[#FEF3C7] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                  {doneSet.size}/{pen.count} done today
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {Array.from({ length: pen.count }).map((_, idx) => {
                  const name = meta.names[idx] || `${spec.singular} #${idx + 1}`;
                  const isDone = doneSet.has(idx);
                  const isSelected = selectedIndex === idx;
                  const hp = animalHealths[idx] ?? 90;
                  const isIll = illSet.has(idx);
                  const isFed = fedSet.has(idx);
                  const isWatered = wateredSet.has(idx);
                  const isClean = isAnimalCleanNow(pen, idx, nowMs);

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        playHabitatSound(idx);
                        setSelectedIndex(idx);
                      }}
                      className={`min-h-[68px] rounded-xl border-2 px-2.5 py-2 text-left transition-all flex items-center gap-2.5 cursor-pointer backdrop-blur-xs ${
                        isIll
                          ? isSelected
                            ? 'border-[#DC2626] bg-[#FEF2F2]/95 ring-2 ring-[#EF4444]/40 shadow-md'
                            : 'border-[#FCA5A5] bg-[#FEF2F2]/88 hover:bg-[#FEF2F2]'
                          : isSelected
                          ? 'border-[#D97706] bg-[#FFFBEB]/96 ring-2 ring-[#F59E0B]/45 shadow-md'
                          : isDone
                          ? 'border-[#A7D49E] bg-[#F1F9EF]/86 hover:bg-white/95'
                          : 'border-[#FFFDF7]/75 bg-[#FFFDF7]/84 hover:bg-white/95'
                      }`}
                    >
                      <span
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${
                          isSelected
                            ? 'bg-[#FEF3C7] border-[#F59E0B]'
                            : habitatType === 'ducks'
                            ? 'bg-[#E0F2FE] border-[#BAE6FD]'
                            : 'bg-[#FAF4E8] border-[#E3D5BA]'
                        }`}
                      >
                        <AnimalIcon type={habitatType} variant={idx} className="w-9 h-9" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-[var(--font-display)] text-sm font-bold text-[#263A1F] truncate">
                            {name}
                          </span>
                          <span
                            className={`text-[10px] font-bold font-[var(--font-mono)] tabular-nums shrink-0 ${
                              isIll ? 'text-[#B91C1C]' : hp < 75 ? 'text-[#B45309]' : 'text-[#15803D]'
                            }`}
                          >
                            {hp}%
                          </span>
                        </div>
                        <div
                          className={`text-[11px] font-bold truncate inline-flex items-center gap-1 ${
                            isIll ? 'text-[#B91C1C]' : isDone ? 'text-[#15803D]' : 'text-[#B45309]'
                          }`}
                        >
                          {isIll ? (
                            <HeartPulse className="w-3 h-3 shrink-0" />
                          ) : isDone ? (
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                          ) : (
                            <Sparkles className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">
                            {isIll ? 'In Care Hut' : isDone ? meta.doneLabel : meta.actionLabel}
                          </span>
                        </div>
                        {!isIll && (
                          <div className="text-[10px] font-bold font-[var(--font-mono)] text-[#6B5B4A] truncate">
                            <span className={isFed ? 'text-[#15803D]' : 'text-[#B45309]'}>
                              {isFed ? '✓Fed' : '•Fed'}
                            </span>
                            {' · '}
                            <span className={isWatered ? 'text-[#15803D]' : 'text-[#0369A1]'}>
                              {isWatered ? '✓H₂O' : '•H₂O'}
                            </span>
                            {' · '}
                            <span className={isClean ? 'text-[#15803D]' : 'text-[#92400E]'}>
                              {isClean ? '✦Clean' : '•Mud'}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}

                {pen.count < maxAdults && (
                  <button
                    type="button"
                    disabled={state.coins < spec.extraAnimalCost}
                    onClick={() => onCareAction('buy')}
                    className="min-h-[68px] rounded-xl border-2 border-dashed border-[#FFFDF7]/85 bg-[#2B2014]/55 hover:bg-[#2B2014]/70 backdrop-blur-xs px-2.5 py-2 text-left flex items-center gap-2.5 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#FAF4E8]/90 border border-[#DFC9A4] flex items-center justify-center shrink-0 text-[#2D5A27]">
                      <Plus className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#FFFDF7] truncate">
                        Open Stall
                      </div>
                      <div className="text-[11px] font-bold text-[#FDE68A] font-[var(--font-mono)] tabular-nums truncate">
                        + Adopt (${spec.extraAnimalCost})
                      </div>
                    </div>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Active Individual Interactive Activity Station FIRST for immediate viewage */}
          {pen.count > 0 && (
            <section aria-label="Interactive Barn Activity">
              {illSet.has(selectedIndex) ? (
                <div className="rounded-2xl border-2 border-[#FCA5A5] bg-[#FFFDF7]/96 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                      <HeartPulse className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-[var(--font-display)] text-lg font-bold text-[#991B1B]">
                        {selectedName} is Resting in the Cozy Animal Care Hut ({animalHealths[selectedIndex] ?? 35}% HP)
                      </h3>
                      <p className="text-xs sm:text-sm text-[#574938] leading-relaxed">
                        {selectedName}&apos;s health dipped low from missing food, water, or care. Visit the Care Hut to give warm broth, cool herbal water, and gentle hugs until {selectedName} reaches 75% HP!
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {hasInteractiveCareProps && pen.count > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = (selectedIndex + 1) % pen.count;
                          farmAudio.playSfx(meta.sound, 0.92 + (nextIdx % 4) * 0.06);
                          setSelectedIndex(nextIdx);
                        }}
                        className="min-h-[46px] pl-2.5 pr-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[#FFFDF7] border border-white/80 flex items-center justify-center shrink-0">
                          <AnimalIcon type={habitatType} variant={(selectedIndex + 1) % pen.count} className="w-6 h-6" />
                        </span>
                        <span>
                          Next: {meta.names[(selectedIndex + 1) % pen.count] || `${spec.singular} #${((selectedIndex + 1) % pen.count) + 1}`}
                        </span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        farmAudio.playSfx('click');
                        onClose();
                        onOpenCareHut?.();
                      }}
                      className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <HeartPulse className="w-4 h-4" />
                      <span>Visit Cozy Care Hut</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
              {(habitatType === 'cows' || habitatType === 'goats') && (
                <MilkingBarnStation
                  species={habitatType}
                  animalIndex={selectedIndex}
                  animalName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyDoneToday={doneSet.has(selectedIndex)}
                  isFed={selectedFed}
                  isWatered={selectedWatered}
                  isClean={selectedCared}
                  justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  barnQty={barnQty}
                  isRichBonus={isRichBonus}
                  nextReadyIndex={nextReadyIndex}
                  nextReadyName={nextReadyName}
                  onComplete={habitatType === 'cows' ? onCompleteCowMilk : onCompleteGoatMilk}
                  onSwitchAnimal={setSelectedIndex}
                  onGoToMarket={() => {
                    onClose();
                    onGoToMarket(productId);
                  }}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'sheep' && (
                <div className="space-y-4">
                  <ShearingBarnStation
                    sheepIndex={selectedIndex}
                    sheepName={selectedName}
                    totalAnimals={pen.count}
                    animalNames={meta.names}
                    alreadyDoneToday={doneSet.has(selectedIndex)}
                    isFed={selectedFed}
                    isWatered={selectedWatered}
                    isClean={selectedCared}
                    justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                    isBrushing={isCowBrushing}
                    health={animalHealths[selectedIndex] ?? 90}
                    barnQty={barnQty}
                    isLushBonus={isRichBonus}
                    nextReadyIndex={nextReadyIndex}
                    nextReadyName={nextReadyName}
                    onComplete={onCompleteSheepShear}
                    onSwitchAnimal={setSelectedIndex}
                    onGoToMarket={() => {
                      onClose();
                      onGoToMarket(productId);
                    }}
                    careControls={individualCareControls}
                  />

                  {onCraftWoolItem && (
                    <div className="max-w-3xl mx-auto">
                      <WoolWorkshopPanel
                        state={state}
                        onCraftWoolItem={onCraftWoolItem}
                      />
                    </div>
                  )}
                </div>
              )}

              {habitatType === 'horses' && (
                <HorseGroomingStation
                  horseIndex={selectedIndex}
                  horseName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyRewardedToday={doneSet.has(selectedIndex)}
                  alreadyCleanedToday={selectedCared}
                  alreadyFedToday={selectedFed}
                  alreadyWateredToday={selectedWatered}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  barnQty={barnQty}
                  horseBrushes={state.horseBrushes ?? 0}
                  coins={state.coins}
                  manurePilesToday={pen.manurePilesToday ?? 0}
                  horseManure={state.horseManure ?? 0}
                  compostBags={state.compostBags ?? 0}
                  hasComposter={state.machinery.composter}
                  pigsUnlocked={state.animals.pigs.unlocked}
                  nextReadyIndex={nextReadyIndex}
                  nextReadyName={nextReadyName}
                  onComplete={onCompleteHorseGroom}
                  onCleaned={() => onIndividualCareAction(selectedIndex, 'brush')}
                  onFed={() => onIndividualCareAction(selectedIndex, 'feed')}
                  onWater={() => onIndividualCareAction(selectedIndex, 'water')}
                  onBuyHorseBrush={onBuyHorseBrush}
                  onSwitchAnimal={setSelectedIndex}
                  onGoToPigBarn={() => onSwitchHabitat('pigs')}
                  onShovelManure={onShovelHorseManure}
                  onMakeCompostSoil={onMakeManureCompostSoil}
                  rodeoBucklesCount={(state.rodeoBuckles ?? []).length}
                  rodeoPursesLeft={getRodeoDailyPursesLeft(state)}
                  onOpenRodeo={
                    onOpenRodeo
                      ? () => {
                          onClose();
                          onOpenRodeo(selectedIndex);
                        }
                      : undefined
                  }
                  onGoToMarket={() => {
                    onClose();
                    onGoToMarket(productId);
                  }}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'pigs' && (
                <PigBristleStation
                  pigIndex={selectedIndex}
                  pigName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyDoneToday={doneSet.has(selectedIndex)}
                  isFed={selectedFed}
                  isWatered={selectedWatered}
                  isClean={selectedCared}
                  justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                  health={animalHealths[selectedIndex] ?? 90}
                  isHappyBonus={isRichBonus}
                  pigBristles={state.pigBristles ?? 0}
                  horseBrushes={state.horseBrushes ?? 0}
                  coins={state.coins}
                  horsesUnlocked={state.animals.horses.unlocked}
                  nextReadyIndex={nextReadyIndex}
                  nextReadyName={nextReadyName}
                  activeTool={pigTool}
                  onCompleteBrush={(idx) => {
                    triggerCleanSparkleBurst(idx);
                    onIndividualCareAction(idx, 'brush');
                  }}
                  onComplete={onCompletePigBristle}
                  onCraftHorseBrush={onCraftHorseBrush}
                  onBuyHorseBrush={onBuyHorseBrush}
                  onSwitchAnimal={setSelectedIndex}
                  onGoToHorses={() => onSwitchHabitat('horses')}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'sheepdog' && (
                <SheepdogPlayStation
                  dogIndex={selectedIndex}
                  dogName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyPlayedToday={doneSet.has(selectedIndex)}
                  isFed={selectedFed}
                  isWatered={selectedWatered}
                  isClean={selectedCared}
                  justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  sheepHappiness={state.animals.sheep.happiness}
                  goatHappiness={state.animals.goats.happiness}
                  nextReadyName={nextReadyName}
                  onComplete={onCompleteSheepdogPlay}
                  onSwitchAnimal={setSelectedIndex}
                  onBark={() => playHabitatSound(selectedIndex)}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'ducks' && (
                <DuckPondStation
                  duckIndex={selectedIndex}
                  duckName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyCollectedToday={doneSet.has(selectedIndex)}
                  isFed={selectedFed}
                  isWatered={selectedWatered}
                  isClean={selectedCared}
                  justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  barnQty={barnQty}
                  isRichBonus={isRichBonus}
                  nextReadyName={nextReadyName}
                  onCollect={onCollectDuckEgg}
                  onSwitchAnimal={setSelectedIndex}
                  onQuack={() => playHabitatSound(selectedIndex)}
                  onGoToMarket={() => {
                    onClose();
                    onGoToMarket(productId);
                  }}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'owls' && (
                <BarnOwlLoftStation
                  owlIndex={selectedIndex}
                  owlName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyPatrolledToday={doneSet.has(selectedIndex)}
                  isFed={selectedFed}
                  isWatered={selectedWatered}
                  isClean={selectedCared}
                  justCleaned={justCleanedKey === `${habitatType}-${selectedIndex}`}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  guardedBarnsCount={
                    (['chickens', 'ducks', 'cows', 'goats', 'pigs', 'sheep', 'horses', 'bulls', 'sheepdog'] as const).filter(
                      (k) => state.animals[k]?.unlocked && state.animals[k].count > 0
                    ).length
                  }
                  nextReadyName={nextReadyName}
                  onPatrol={onPatrolWithOwl}
                  onSwitchAnimal={setSelectedIndex}
                  onHoot={() => playHabitatSound(selectedIndex)}
                  careControls={individualCareControls}
                />
              )}

              {habitatType === 'bulls' && (
                <BullCorralStation
                  bullIndex={selectedIndex}
                  bullName={selectedName}
                  totalAnimals={pen.count}
                  animalNames={meta.names}
                  alreadyCleanedToday={selectedCared}
                  alreadyFedToday={selectedFed}
                  alreadyWateredToday={selectedWatered}
                  isBrushing={isCowBrushing}
                  health={animalHealths[selectedIndex] ?? 90}
                  bullBucklesCount={(state.bullRideBuckles ?? []).length}
                  bullPursesLeft={getBullRideDailyPursesLeft(state)}
                  bullRideBestSeconds={state.bullRideBestSeconds}
                  onCleaned={() => onIndividualCareAction(selectedIndex, 'brush')}
                  onFed={() => onIndividualCareAction(selectedIndex, 'feed')}
                  onSwitchAnimal={setSelectedIndex}
                  onSound={() => playHabitatSound(selectedIndex)}
                  onOpenBullRiding={
                    onOpenBullRiding
                      ? () => {
                          farmAudio.playSfx('bull');
                          onClose();
                          onOpenBullRiding(selectedIndex);
                        }
                      : undefined
                  }
                  careControls={individualCareControls}
                />
              )}
                </>
              )}
            </section>
          )}

          {/* Baby Animals Nursery & Breeding */}
          <div className="max-w-3xl mx-auto">
            <BabyNurserySection
              animalType={habitatType}
              pen={pen}
              partnerPen={
                habitatType === 'cows'
                  ? state.animals.bulls
                  : habitatType === 'bulls'
                  ? state.animals.cows
                  : undefined
              }
              coins={state.coins}
              onBreed={onBreedAnimal}
              onCareForBaby={onCareForBaby}
              onAdoptParent={pen.count < maxAdults ? () => onCareAction('buy') : undefined}
              onOpenPartnerPen={
                habitatType === 'cows'
                  ? () => {
                      if (state.animals.bulls.unlocked) {
                        onSwitchHabitat('bulls');
                      } else {
                        onClose();
                      }
                    }
                  : habitatType === 'bulls'
                  ? () => {
                      if (state.animals.cows.unlocked) {
                        onSwitchHabitat('cows');
                      } else {
                        onClose();
                      }
                    }
                  : undefined
              }
              onUpgradePen={nextUpgrade ? onUpgradePen : undefined}
            />
          </div>

          {/* Individual Animal Picker Cards & Guide Banner (Hidden in Cow, Goat & Pig Barns since toggling sits at the top below care buttons) */}
          {(!hasInteractiveCareProps || pen.count === 0) && (
            <section aria-label={`Choose individual ${spec.singular}`} className="space-y-2.5">
              {pen.count > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {Array.from({ length: pen.count }).map((_, idx) => {
                    const name = meta.names[idx] || `${spec.singular} #${idx + 1}`;
                    const isDone = doneSet.has(idx);
                    const isSelected = selectedIndex === idx;
                    const hp = animalHealths[idx] ?? 90;
                    const isIll = illSet.has(idx);
                    const isFed = fedSet.has(idx);
                    const isWatered = wateredSet.has(idx);
                    const isCared = isAnimalCleanNow(pen, idx, nowMs);
                    return (
                      <div
                        key={idx}
                        className={`min-h-[86px] rounded-2xl border-2 px-2.5 py-2 transition-all flex flex-col justify-between gap-1.5 backdrop-blur-xs ${
                          isIll
                            ? 'border-[#EF4444] bg-[#FEF2F2]/80 shadow-sm'
                            : isSelected
                            ? 'border-[#D97706] bg-[#FFFBEB]/80 ring-2 ring-[#F59E0B]/40 shadow-md'
                            : isDone && isFed && isWatered
                            ? 'border-[#BBD9B4] bg-[#F1F9EF]/74 hover:bg-white/85'
                            : 'border-[#FFFDF7]/65 bg-[#FFFDF7]/72 hover:bg-white/85'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              playHabitatSound(idx);
                              setSelectedIndex(idx);
                            }}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] truncate">
                              {name}
                            </div>
                            <div
                              className={`text-[11px] font-bold truncate inline-flex items-center gap-1 ${
                                isIll ? 'text-[#B91C1C]' : isDone ? 'text-[#15803D]' : 'text-[#B45309]'
                              }`}
                            >
                              {isIll ? (
                                <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                              ) : isDone ? (
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span className="truncate">
                                {isIll ? 'In Care Hut' : isDone ? meta.doneLabel : meta.actionLabel}
                              </span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => playHabitatSound(idx)}
                            aria-label={`Hear ${name} ${meta.soundButtonLabel.toLowerCase()}`}
                            title={`Hear ${name} say ${meta.soundPhrase}`}
                            className="min-h-[36px] min-w-[36px] rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#E2B974] text-[#92400E] flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Individual Daily Care Status (Feed / Water / Clean) */}
                        {!isIll && (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold font-[var(--font-mono)]">
                            <span className={isFed ? 'text-[#15803D]' : 'text-[#B45309]'}>
                              {isFed ? '✓Fed' : '•Feed'}
                            </span>
                            <span className="text-[#C9B38A]" aria-hidden="true">·</span>
                            <span className={isWatered ? 'text-[#15803D]' : 'text-[#0369A1]'}>
                              {isWatered ? '✓Water' : '•Water'}
                            </span>
                            <span className="text-[#C9B38A]" aria-hidden="true">·</span>
                            <span className={isCared ? 'text-[#15803D]' : 'text-[#92400E]'}>
                              {isCared ? '✦Clean' : '•Dirty'}
                            </span>
                          </div>
                        )}

                        {/* Individual Animal Health Bar */}
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between text-[10px] font-bold font-[var(--font-mono)] tabular-nums">
                            <span className="text-[#574938]">HP {hp}%</span>
                            <span
                              className={
                                isIll
                                  ? 'text-[#B91C1C]'
                                  : hp < 75
                                  ? 'text-[#B45309]'
                                  : 'text-[#15803D]'
                              }
                            >
                              {isIll ? 'Care Hut' : hp < 75 ? 'Low' : 'Healthy'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E5DAC4] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${
                                isIll ? 'bg-[#DC2626]' : hp < 75 ? 'bg-[#D97706]' : 'bg-[#16A34A]'
                              }`}
                              style={{ width: `${Math.max(6, hp)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#FFFDF7]/60 bg-[#FFFDF7]/74 backdrop-blur-xs p-4 text-center text-sm font-semibold text-[#5C4B3A]">
                  Your {meta.title} is clean and ready — adopt a {spec.singular} below to begin!
                </div>
              )}

              {!hasInteractiveCareProps && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBF7EE]/74 backdrop-blur-xs border border-[#FFFDF7]/60 px-3.5 py-2 shadow-xs">
                  <p className="text-xs sm:text-sm font-semibold text-[#3A2F23]">{meta.subtitle}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeSoundBubble && (
                      <span className="rounded-lg bg-[#FEF3C7] border border-[#D97706] px-2.5 py-0.5 text-xs font-extrabold text-[#78350F] inline-flex items-center gap-1 shadow-xs">
                        <Volume2 className="w-3.5 h-3.5 text-[#D97706]" />
                        <span>{activeSoundBubble}</span>
                      </span>
                    )}
                    <span className="text-xs font-bold font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
                      {pen.count - pendingIndices.length}/{pen.count} done today
                    </span>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Market / Resourcefulness Summary */}
          <section className="max-w-2xl mx-auto">
            {productId && listing ? (
              <div className="rounded-2xl border border-[#FFFDF7]/60 bg-[#FBF7EE]/74 backdrop-blur-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl border border-[#DFD2B8] bg-white flex items-center justify-center shrink-0">
                    <ProductIcon id={productId} className="w-7 h-7" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                      {spec.productName} for the Market
                    </h3>
                    <div className="text-xs font-semibold text-[#574938] font-[var(--font-mono)] tabular-nums mt-0.5">
                      In Barn: <strong className="text-[#263A1F]">{barnQty}</strong> · Today: ${listing.price} ·{' '}
                      <span className={listing.trend === 'high' ? 'text-[#15803D] font-bold' : ''}>
                        {marketDemandLabel}
                      </span>
                    </div>
                  </div>
                </div>
                {barnQty > 0 && !hasInteractiveCareProps && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onClose();
                      onGoToMarket(productId);
                    }}
                    className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-4 h-4" />
                    <span>
                      {`Go Sell ${barnQty} ${spec.productName} ($${barnQty * listing.price})`}
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#FFFDF7]/60 bg-[#FBF7EE]/74 backdrop-blur-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl border border-[#DFD2B8] bg-white flex items-center justify-center shrink-0">
                    <AnimalIcon type={habitatType} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                      {habitatType === 'pigs' ? 'Resourceful Farm Supplies' : 'Loyal Flock Guardian'}
                    </h3>
                    <p className="text-xs font-medium text-[#574938] mt-0.5">{spec.farmFact}</p>
                  </div>
                </div>
                {habitatType === 'pigs' && state.animals.horses.unlocked ? (
                  <button
                    type="button"
                    onClick={() => onSwitchHabitat('horses')}
                    className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>Take {state.horseBrushes ?? 0} Brushes to Horse Barnyard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => playHabitatSound(selectedIndex)}
                    className="shrink-0 min-h-[42px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Hear {selectedName} {meta.soundButtonLabel}!</span>
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Slim Translucent Barn Utility Footer (Individual Feed/Water/Clean live right inside each station!) */}
      <div className="relative z-10 shrink-0 border-t border-[#FFFDF7]/60 bg-[#F4ECDC]/74 backdrop-blur-sm px-3 sm:px-6 py-2">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {pen.count < maxAdults ? (
              <>
                <button
                  type="button"
                  disabled={state.coins < spec.extraAnimalCost}
                  onClick={() => onCareAction('buy')}
                  className="min-h-[34px] px-3 py-1 rounded-xl border border-[#C9B798] bg-white/90 text-xs font-bold text-[#263A1F] hover:bg-[#EFE6D4] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                  <span>Adopt {spec.singular} (${spec.extraAnimalCost})</span>
                </button>
                {nextUpgrade && (
                  <button
                    type="button"
                    disabled={state.coins < nextUpgrade.cost}
                    onClick={onUpgradePen}
                    title={`${nextUpgrade.description} (Holds ${nextUpgrade.maxAdults} ${spec.name} & ${nextUpgrade.maxBabies} babies)`}
                    className="min-h-[34px] px-3 py-1 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white shadow-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Upgrade: {nextUpgrade.name} (${nextUpgrade.cost})</span>
                  </button>
                )}
              </>
            ) : nextUpgrade ? (
              <button
                type="button"
                disabled={state.coins < nextUpgrade.cost}
                onClick={onUpgradePen}
                title={`Pen full (${pen.count}/${maxAdults}). ${nextUpgrade.description} Fits up to ${nextUpgrade.maxAdults} ${spec.name} & ${nextUpgrade.maxBabies} babies!`}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ArrowUpCircle className="w-4 h-4 shrink-0" />
                <span>
                  Full ({pen.count}/{maxAdults}) · Expand to {nextUpgrade.name} (${nextUpgrade.cost})
                </span>
              </button>
            ) : (
              <span
                title={
                  illSet.size > 0
                    ? `All ${maxAdults} stalls are full (including ${illSet.size} resting in the Care Hut)`
                    : `All ${maxAdults} stalls are full — upgraded to largest ${currentTier.name}!`
                }
                className="min-h-[34px] px-3 py-1 rounded-xl border border-[#C9B798]/80 bg-[#EFE8D8]/90 text-xs font-bold text-[#5C4B3A] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>
                  Max Size ({pen.count}/{maxAdults})
                </span>
              </span>
            )}
            <span className="text-xs font-bold font-[var(--font-mono)] text-[#2D5A27] tabular-nums">
              Fed {fedSet.size}/{pen.count} · Watered {wateredSet.size}/{pen.count}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold font-[var(--font-mono)] text-[#4A3D2C] tabular-nums">
              <ProductIcon id={spec.feedCrop} className="w-4 h-4" />
              <span>
                {CROPS[spec.feedCrop].name}: {state.barn[spec.feedCrop]}
              </span>
            </div>

            {onOpenCareHut && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onClose();
                  onOpenCareHut();
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  illSet.size > 0
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs'
                    : 'border border-[#BBD9B4] bg-[#ECF8E9]/92 text-[#1E4E24] hover:bg-[#DFF1DA]'
                }`}
              >
                <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                <span>{illSet.size > 0 ? `Care Hut (${illSet.size} Ill)` : 'Care Hut'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
