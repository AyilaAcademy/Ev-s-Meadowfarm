import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  HeartPulse,
  Pencil,
  Plus,
  Sparkles,
  Store,
  Volume2,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { ANIMAL_SPECS, HEN_NAMES } from '../game/data';
import {
  getAnimalHealths,
  getAnimalSellPrice,
  getCleanMinutesRemaining,
  getFarmAssistant,
  getHenEggCounts,
  getIllIndices,
  getNextPenUpgrade,
  getPenAutoCareNeeds,
  getPenAverageHealth,
  getPenCurrentTierSpec,
  getPenMaxCount,
  hydrateMarketListing,
  isAnimalCleanNow,
} from '../game/engine';
import { FarmState } from '../game/types';
import { BabyNurserySection } from './BabyNurserySection';
import { CustomFarmerPortrait } from './CustomFarmerAvatar';
import { FarmhouseIcon, FarmhandIcon, ProductIcon } from './FarmIcons';

interface HenHouseScreenProps {
  state: FarmState;
  nowMs: number;
  onGrabEggs: (count: number, henIndex?: number) => void;
  onCareIndividualHen: (henIndex: number, action: 'feed' | 'water' | 'brush') => void;
  onBreedChick: () => void;
  onCareForBaby: (babyId: string, action: 'pet' | 'feed') => void;
  onAdoptHen: () => void;
  onUpgradePen: () => void;
  onOpenCareHut?: () => void;
  onAutoCarePen?: () => void;
  onOpenAssistant?: () => void;
  onGoToMarket: () => void;
  onGoToFields?: () => void;
  onClose: () => void;
  nextStepBanner?: React.ReactNode;
}

interface HenBreedInfo {
  breed: string;
  imageSrc: string;
  eggLight: string;
  eggMid: string;
  eggDeep: string;
  eggStroke: string;
  eggSpeckle: string;
}

const HEN_BREEDS: HenBreedInfo[] = [
  {
    breed: 'Rhode Island Red',
    imageSrc: '/src/assets/images/hen_nest_rhode_island_1795486709440.jpg',
    eggLight: '#F4D4B5',
    eggMid: '#DC9F6B',
    eggDeep: '#AA6B3B',
    eggStroke: '#7C4820',
    eggSpeckle: '#783D18',
  },
  {
    breed: 'Buff Orpington',
    imageSrc: '/src/assets/images/hen_nest_buff_orpington_1795486709252.jpg',
    eggLight: '#FFF6E8',
    eggMid: '#F0D5B2',
    eggDeep: '#CCA578',
    eggStroke: '#9B754B',
    eggSpeckle: '#8C6239',
  },
  {
    breed: 'Speckled Sussex',
    imageSrc: '/src/assets/images/hen_nest_speckled_sussex_1795486709616.jpg',
    eggLight: '#FBE5CF',
    eggMid: '#E3B489',
    eggDeep: '#B57F52',
    eggStroke: '#83542F',
    eggSpeckle: '#6E3F1C',
  },
  {
    breed: 'Plymouth Rock',
    imageSrc: '/src/assets/images/hen_nest_plymouth_rock_1795486710303.jpg',
    eggLight: '#EDF7FA',
    eggMid: '#C5E1EC',
    eggDeep: '#8FB9CB',
    eggStroke: '#577E91',
    eggSpeckle: '#486E80',
  },
  {
    breed: 'Golden Wyandotte',
    imageSrc: '/src/assets/images/hen_nest_golden_wyandotte_1795486710270.jpg',
    eggLight: '#F7D7B4',
    eggMid: '#D89E68',
    eggDeep: '#A66936',
    eggStroke: '#78461E',
    eggSpeckle: '#663814',
  },
  {
    breed: 'Cream Legbar',
    imageSrc: '/src/assets/images/hen_nest_cream_legbar_1795486710442.jpg',
    eggLight: '#EBF8EE',
    eggMid: '#C2E3CA',
    eggDeep: '#8FBE9B',
    eggStroke: '#558462',
    eggSpeckle: '#436E4F',
  },
];

const RealisticEggSvg: React.FC<{ breed: HenBreedInfo; uid: string; className?: string }> = ({
  breed,
  uid,
  className,
}) => (
  <svg viewBox="0 0 46 56" className={className || 'w-10 h-12'} aria-hidden="true">
    <defs>
      <radialGradient id={`egg-grad-${uid}`} cx="34%" cy="28%" r="68%">
        <stop offset="0%" stopColor={breed.eggLight} />
        <stop offset="55%" stopColor={breed.eggMid} />
        <stop offset="100%" stopColor={breed.eggDeep} />
      </radialGradient>
    </defs>
    {/* Soft warm straw shadow beneath egg */}
    <ellipse cx="23" cy="51" rx="14" ry="3.5" fill="rgba(45, 25, 8, 0.38)" />
    {/* Organic 3D shaded farm egg */}
    <path
      d="M23 4 C12 4 6 19 6 33 C6 45 13.5 51 23 51 C32.5 51 40 45 40 33 C40 19 34 4 23 4 Z"
      fill={`url(#egg-grad-${uid})`}
      stroke={breed.eggStroke}
      strokeWidth="1.5"
    />
    {/* Warm sunlit glossy highlight */}
    <ellipse
      cx="16"
      cy="19"
      rx="3.8"
      ry="8"
      transform="rotate(-14 16 19)"
      fill="rgba(255,255,255,0.48)"
    />
    {/* Natural farm shell speckles */}
    <circle cx="29" cy="21" r="1.4" fill={breed.eggSpeckle} opacity="0.52" />
    <circle cx="32" cy="31" r="1.1" fill={breed.eggSpeckle} opacity="0.46" />
    <circle cx="18" cy="37" r="1.3" fill={breed.eggSpeckle} opacity="0.44" />
    <circle cx="26" cy="41" r="1" fill={breed.eggSpeckle} opacity="0.45" />
    <circle cx="24" cy="14" r="0.9" fill={breed.eggSpeckle} opacity="0.4" />
  </svg>
);

const ChickenFeedPropSvg: React.FC<{
  uid: string;
  fed: boolean;
  dissipating: boolean;
}> = ({ uid, fed, dissipating }) => {
  const showFeed = !fed || dissipating;
  const grains: Array<{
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
    { cx: 24, cy: 31, rx: 3.4, ry: 2.2, fill: '#FACC15', rot: -18, dx: '-12px', dy: '-14px', delay: '0s' },
    { cx: 31, cy: 26, rx: 3.6, ry: 2.3, fill: '#FDE047', rot: 12, dx: '-7px', dy: '-18px', delay: '0.05s' },
    { cx: 38, cy: 23, rx: 3.8, ry: 2.4, fill: '#F59E0B', rot: -6, dx: '0px', dy: '-20px', delay: '0.02s' },
    { cx: 45, cy: 26, rx: 3.5, ry: 2.2, fill: '#FDE047', rot: 22, dx: '8px', dy: '-17px', delay: '0.08s' },
    { cx: 52, cy: 31, rx: 3.4, ry: 2.1, fill: '#FACC15', rot: -14, dx: '13px', dy: '-13px', delay: '0.04s' },
    { cx: 29, cy: 33, rx: 3.2, ry: 2.0, fill: '#EAB308', rot: 15, dx: '-9px', dy: '-11px', delay: '0.1s' },
    { cx: 37, cy: 30, rx: 3.5, ry: 2.2, fill: '#FEF08A', rot: -10, dx: '-2px', dy: '-15px', delay: '0.07s' },
    { cx: 44, cy: 32, rx: 3.3, ry: 2.1, fill: '#D97706', rot: 18, dx: '7px', dy: '-12px', delay: '0.12s' },
    { cx: 34, cy: 22, rx: 2.4, ry: 1.5, fill: '#78350F', rot: -25, dx: '-5px', dy: '-21px', delay: '0.06s' },
    { cx: 42, cy: 22, rx: 2.4, ry: 1.5, fill: '#78350F', rot: 24, dx: '5px', dy: '-20px', delay: '0.09s' },
    { cx: 48, cy: 29, rx: 2.6, ry: 1.7, fill: '#FEF08A', rot: -8, dx: '11px', dy: '-15px', delay: '0.14s' },
    { cx: 26, cy: 28, rx: 2.6, ry: 1.7, fill: '#F59E0B', rot: 20, dx: '-11px', dy: '-16px', delay: '0.11s' },
  ];

  return (
    <svg viewBox="0 0 76 56" className="w-[62px] h-[46px] drop-shadow-md overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`feed-bowl-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B86B2F" />
          <stop offset="100%" stopColor="#6E3A13" />
        </linearGradient>
        <radialGradient id={`feed-mound-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Soft nest shadow */}
      <ellipse cx="38" cy="49" rx="28" ry="5" fill="rgba(22, 11, 3, 0.48)" />

      {/* Rustic wooden feed dish body */}
      <path
        d="M11 33 C11 45 22 50 38 50 C54 50 65 45 65 33 Z"
        fill={`url(#feed-bowl-${uid})`}
        stroke="#4D260A"
        strokeWidth="1.8"
      />
      {/* Dish rim & empty dark wooden interior */}
      <ellipse
        cx="38"
        cy="33"
        rx="27"
        ry="8.5"
        fill="#4A270D"
        stroke="#C88242"
        strokeWidth="2"
      />

      {/* Leftover tiny crumbs when already fed */}
      {!showFeed && (
        <g opacity="0.85">
          <ellipse cx="32" cy="34" rx="2.1" ry="1.2" fill="#FDE047" />
          <ellipse cx="44" cy="35" rx="1.8" ry="1.1" fill="#F59E0B" />
          <circle cx="38" cy="33" r="1.1" fill="#FEF08A" />
        </g>
      )}

      {/* Golden chicken feed pile + individual kernels that dissipate when touched */}
      {showFeed && (
        <g>
          <path
            d="M16 33 Q24 15 38 15 Q52 15 60 33 Q49 38 38 38 Q27 38 16 33 Z"
            fill={`url(#feed-mound-${uid})`}
            stroke="#92400E"
            strokeWidth="1.2"
            className={dissipating ? 'hen-feed-mound-drain' : undefined}
          />
          {grains.map((g, idx) => (
            <ellipse
              key={idx}
              cx={g.cx}
              cy={g.cy}
              rx={g.rx}
              ry={g.ry}
              fill={g.fill}
              stroke="#92400E"
              strokeWidth="0.65"
              transform={`rotate(${g.rot} ${g.cx} ${g.cy})`}
              className={dissipating ? 'hen-grain-dissipate' : undefined}
              style={
                dissipating
                  ? ({
                      '--dx': g.dx,
                      '--dy': g.dy,
                      animationDelay: g.delay,
                    } as React.CSSProperties)
                  : undefined
              }
            />
          ))}
        </g>
      )}

      {/* Wooden dish front lip gleam */}
      <path
        d="M17 41 Q38 47 59 41"
        fill="none"
        stroke="rgba(255, 232, 194, 0.35)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

const WaterBucketPropSvg: React.FC<{
  uid: string;
  watered: boolean;
  draining: boolean;
}> = ({ uid, watered, draining }) => {
  const showWater = !watered || draining;
  const splashDrops = [
    { cx: 28, cy: 20, r: 3.2, dx: '-10px', delay: '0s' },
    { cx: 36, cy: 17, r: 3.8, dx: '-2px', delay: '0.06s' },
    { cx: 44, cy: 18, r: 3.4, dx: '6px', delay: '0.03s' },
    { cx: 50, cy: 21, r: 2.8, dx: '12px', delay: '0.1s' },
    { cx: 33, cy: 22, r: 2.5, dx: '-7px', delay: '0.13s' },
    { cx: 41, cy: 22, r: 2.7, dx: '4px', delay: '0.16s' },
  ];

  return (
    <svg viewBox="0 0 76 60" className="w-[62px] h-[48px] drop-shadow-md overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`bucket-metal-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="30%" stopColor="#E2E8F0" />
          <stop offset="62%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`bucket-water-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <clipPath id={`bucket-rim-clip-${uid}`}>
          <ellipse cx="38" cy="23" rx="20.5" ry="7.2" />
        </clipPath>
      </defs>

      {/* Soft nest shadow */}
      <ellipse cx="38" cy="54" rx="22" ry="4.5" fill="rgba(22, 11, 3, 0.48)" />

      {/* Wire bucket handle arcing over top */}
      <path
        d="M17 24 C17 5 59 5 59 24"
        fill="none"
        stroke="#CBD5E1"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M17 24 C17 5 59 5 59 24"
        fill="none"
        stroke="#475569"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Wooden grip on top of handle */}
      <rect x="31" y="7" width="14" height="5" rx="2.5" fill="#B45309" stroke="#78350F" strokeWidth="1" />

      {/* Galvanized tapered bucket body */}
      <path
        d="M16 23 L22 51 C24 54.5 52 54.5 54 51 L60 23 Z"
        fill={`url(#bucket-metal-${uid})`}
        stroke="#334155"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Embossed horizontal metal bands */}
      <path d="M18.5 34 Q38 39 57.5 34" fill="none" stroke="#64748B" strokeWidth="1.2" opacity="0.65" />
      <path d="M20.2 43 Q38 47.5 55.8 43" fill="none" stroke="#64748B" strokeWidth="1.2" opacity="0.65" />

      {/* Bucket interior opening (dry dark galvanized metal when empty) */}
      <ellipse cx="38" cy="23" rx="22" ry="8.2" fill="#334155" stroke="#E2E8F0" strokeWidth="2.2" />
      <ellipse cx="38" cy="23.5" rx="19.5" ry="6.2" fill="#1E293B" />

      {/* Sparkling blue water inside bucket — drains downward & disappears when tapped */}
      {showWater && (
        <g clipPath={`url(#bucket-rim-clip-${uid})`}>
          <g className={draining ? 'hen-water-level-drain' : undefined}>
            <ellipse cx="38" cy="24" rx="21" ry="7.8" fill={`url(#bucket-water-${uid})`} />
            <ellipse cx="38" cy="23.2" rx="15" ry="3.8" fill="rgba(224, 242, 254, 0.45)" />
            <path
              d="M27 22.5 Q34 20.5 41 22.2"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx="48" cy="23.5" r="1.5" fill="#FFFFFF" opacity="0.8" />
          </g>
        </g>
      )}

      {/* Tiny glistening drop on rim once emptied */}
      {!showWater && (
        <circle cx="48" cy="27" r="1.4" fill="#7DD3FC" opacity="0.85" />
      )}

      {/* Rising dissipating water droplets when watered */}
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

      {/* Side handle rivets */}
      <circle cx="17.5" cy="24.5" r="2" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
      <circle cx="58.5" cy="24.5" r="2" fill="#94A3B8" stroke="#334155" strokeWidth="1" />
    </svg>
  );
};

const HenBrushPropSvg: React.FC<{
  uid: string;
  clean: boolean;
  className?: string;
}> = ({ uid, clean, className }) => (
  <svg
    viewBox="0 0 76 56"
    className={className || 'w-[62px] h-[46px] drop-shadow-md overflow-visible'}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`brush-wood-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#D98A46" />
        <stop offset="55%" stopColor="#A65E24" />
        <stop offset="100%" stopColor="#6E3B12" />
      </linearGradient>
      <linearGradient id={`brush-bristles-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FEF3C7" />
        <stop offset="100%" stopColor="#E6B86A" />
      </linearGradient>
    </defs>

    {/* Soft nest shadow */}
    <ellipse cx="38" cy="49" rx="25" ry="4.5" fill="rgba(22, 11, 3, 0.45)" />

    <g transform="rotate(-11 38 30)">
      {/* Soft cream-gold grooming bristles */}
      <path
        d="M15 31 L61 31 L59 44 C59 46 56 47 52 47 L24 47 C20 47 17 46 17 44 Z"
        fill={`url(#brush-bristles-${uid})`}
        stroke="#9A6B2F"
        strokeWidth="1.5"
      />
      {[21, 26, 31, 36, 41, 46, 51, 55].map((x) => (
        <line
          key={x}
          x1={x}
          y1="32"
          x2={x}
          y2="46"
          stroke="#B47A32"
          strokeWidth="1.1"
          opacity="0.7"
        />
      ))}

      {/* Carved wooden brush back */}
      <rect
        x="12"
        y="19"
        width="52"
        height="14"
        rx="7"
        fill={`url(#brush-wood-${uid})`}
        stroke="#522B0D"
        strokeWidth="1.8"
      />
      {/* Wood highlight */}
      <path
        d="M19 23.5 Q38 20.5 57 23.5"
        fill="none"
        stroke="rgba(255, 236, 204, 0.45)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Cozy red-barn canvas hand strap */}
      <path
        d="M25 19 C28 9 48 9 51 19"
        fill="none"
        stroke="#B91C1C"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M25 19 C28 9 48 9 51 19"
        fill="none"
        stroke="#FCA5A5"
        strokeWidth="1.1"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
    </g>

    {/* Twinkling clean stars beside brush once hen is clean */}
    {clean && (
      <g>
        <path
          d="M62 8 Q63.2 12.8 68 14 Q63.2 15.2 62 20 Q60.8 15.2 56 14 Q60.8 12.8 62 8 Z"
          fill="#FEF08A"
          stroke="#F59E0B"
          strokeWidth="0.7"
          className="sparkle-twinkle"
        />
        <path
          d="M14 10 Q14.8 13.2 18 14 Q14.8 14.8 14 18 Q13.2 14.8 10 14 Q13.2 13.2 14 10 Z"
          fill="#FFFFFF"
          stroke="#F59E0B"
          strokeWidth="0.6"
          className="sparkle-twinkle"
          style={{ animationDelay: '0.6s' }}
        />
      </g>
    )}
  </svg>
);

export const HenHouseScreen: React.FC<HenHouseScreenProps> = ({
  state,
  nowMs,
  onGrabEggs,
  onCareIndividualHen,
  onBreedChick,
  onCareForBaby,
  onAdoptHen,
  onUpgradePen,
  onOpenCareHut,
  onAutoCarePen,
  onOpenAssistant,
  onGoToMarket,
  onGoToFields,
  onClose,
  nextStepBanner,
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [grabbedThisVisit, setGrabbedThisVisit] = useState(0);
  const [lastPopBox, setLastPopBox] = useState<number | null>(null);
  const [careFeedback, setCareFeedback] = useState<Record<number, string>>({});
  const [feedingAnimBox, setFeedingAnimBox] = useState<Record<number, boolean>>({});
  const [wateringAnimBox, setWateringAnimBox] = useState<Record<number, boolean>>({});
  const [brushingAnimBox, setBrushingAnimBox] = useState<Record<number, boolean>>({});
  const [justCleanedBox, setJustCleanedBox] = useState<Record<number, boolean>>({});
  const [soundBubble, setSoundBubble] = useState<Record<number, string>>({});
  const [roosterImgFailed, setRoosterImgFailed] = useState(false);
  const [roosterBubble, setRoosterBubble] = useState<string | null>(null);
  const [roosterCrowCount, setRoosterCrowCount] = useState(0);

  const ROOSTER_CROWS = [
    'Cock-a-doodle-doo! Good morning, hens!',
    'Cock-a-doodle-doo! Time to gather fresh eggs!',
    'Cock-a-doodle-doo! Sunny watches over the flock!',
  ];

  const HEN_SOUNDS = [
    'Cluck! Cluck!',
    'Bawk-bawk!',
    'Cluck-a-doodle!',
    'Buk-buk-bawk!',
    'Puk-puk-puk!',
    'Happy cluck!',
  ];

  const pen = state.animals.chickens;
  const spec = ANIMAL_SPECS.chickens;
  const currentTier = getPenCurrentTierSpec('chickens', pen);
  const nextUpgrade = getNextPenUpgrade('chickens', pen);
  const maxAdults = getPenMaxCount('chickens', pen);
  const valuation = getAnimalSellPrice('chickens', pen);
  const eggListing = hydrateMarketListing(state.market.eggs);
  const barnEggs = state.barn.eggs || 0;
  const barnWheat = state.barn.wheat || 0;

  const perHenEggs = useMemo(() => getHenEggCounts(pen), [pen]);
  const totalEggsInNests = useMemo(
    () => perHenEggs.reduce((sum, n) => sum + n, 0),
    [perHenEggs]
  );

  const fedSet = useMemo(
    () =>
      new Set(
        pen.fedIndicesToday ?? (pen.fedToday ? Array.from({ length: pen.count }, (_, i) => i) : [])
      ),
    [pen.fedIndicesToday, pen.fedToday, pen.count]
  );
  const wateredSet = useMemo(
    () =>
      new Set(
        pen.wateredIndicesToday ??
          (pen.wateredToday ? Array.from({ length: pen.count }, (_, i) => i) : [])
      ),
    [pen.wateredIndicesToday, pen.wateredToday, pen.count]
  );

  const henHealths = useMemo(() => getAnimalHealths(pen), [pen]);
  const illHenSet = useMemo(() => new Set(getIllIndices(pen)), [pen]);
  const avgHenHealth = useMemo(() => getPenAverageHealth(pen), [pen]);
  const assistant = getFarmAssistant(state);
  const penCareNeeds = useMemo(
    () => getPenAutoCareNeeds(pen, assistant.tier >= 2, nowMs),
    [pen, assistant.tier, nowMs]
  );

  const nestingBoxes = useMemo(() => {
    const boxCount = Math.max(0, pen.count);
    return Array.from({ length: boxCount }, (_, idx) => ({
      index: idx,
      henName: HEN_NAMES[idx] || `Hen #${idx + 1}`,
      breedInfo: HEN_BREEDS[idx % HEN_BREEDS.length],
      eggCount: perHenEggs[idx] || 0,
      health: henHealths[idx] ?? 90,
      isIll: illHenSet.has(idx),
      fed: fedSet.has(idx),
      watered: wateredSet.has(idx),
      cared: isAnimalCleanNow(pen, idx, nowMs),
      cleanMinsLeft: getCleanMinutesRemaining(pen, idx, nowMs),
    }));
  }, [pen, perHenEggs, henHealths, illHenSet, fedSet, wateredSet, nowMs]);

  const showNestFeedback = (boxIndex: number, text: string) => {
    setCareFeedback((prev) => ({ ...prev, [boxIndex]: text }));
    window.setTimeout(() => {
      setCareFeedback((prev) => {
        if (prev[boxIndex] !== text) return prev;
        const next = { ...prev };
        delete next[boxIndex];
        return next;
      });
    }, 1100);
  };

  const handlePlayRoosterCrow = () => {
    const nextCount = roosterCrowCount + 1;
    setRoosterCrowCount(nextCount);
    farmAudio.playSfx('rooster', 0.96 + (nextCount % 3) * 0.04);
    const phrase = ROOSTER_CROWS[(nextCount - 1) % ROOSTER_CROWS.length];
    setRoosterBubble(phrase);
    window.setTimeout(() => {
      setRoosterBubble((curr) => (curr === phrase ? null : curr));
    }, 2400);
  };

  const handlePlayHenSound = (boxIndex: number) => {
    const pitchScale = 0.88 + (boxIndex % 6) * 0.06;
    farmAudio.playSfx('chicken', pitchScale);
    const phrase = HEN_SOUNDS[boxIndex % HEN_SOUNDS.length];
    setSoundBubble((prev) => ({ ...prev, [boxIndex]: phrase }));
    window.setTimeout(() => {
      setSoundBubble((prev) => {
        if (prev[boxIndex] !== phrase) return prev;
        const next = { ...prev };
        delete next[boxIndex];
        return next;
      });
    }, 1250);
  };

  const handleGrabOneEgg = (boxIndex: number) => {
    if ((perHenEggs[boxIndex] || 0) <= 0) return;
    farmAudio.playSfx('chicken', 0.88 + (boxIndex % 6) * 0.06);
    onGrabEggs(1, boxIndex);
    setGrabbedThisVisit((prev) => prev + 1);
    setLastPopBox(boxIndex);
    window.setTimeout(() => {
      setLastPopBox((curr) => (curr === boxIndex ? null : curr));
    }, 800);
  };

  const handleGrabAllEggs = () => {
    if (totalEggsInNests <= 0) return;
    const amount = totalEggsInNests;
    farmAudio.playSfx('harvest');
    onGrabEggs(amount);
    setGrabbedThisVisit((prev) => prev + amount);
  };

  const handleIndividualCare = (boxIndex: number, action: 'feed' | 'water' | 'brush') => {
    const canFeedNow = barnWheat > 0 || state.coins >= 2;
    onCareIndividualHen(boxIndex, action);
    if (action === 'feed') {
      if (canFeedNow) {
        showNestFeedback(boxIndex, 'Peck, peck! Yum!');
        setFeedingAnimBox((prev) => ({ ...prev, [boxIndex]: true }));
        window.setTimeout(() => {
          setFeedingAnimBox((prev) => {
            if (!prev[boxIndex]) return prev;
            const next = { ...prev };
            delete next[boxIndex];
            return next;
          });
        }, 900);
      }
    } else if (action === 'water') {
      showNestFeedback(boxIndex, 'Sip, sip! Cool water!');
      setWateringAnimBox((prev) => ({ ...prev, [boxIndex]: true }));
      window.setTimeout(() => {
        setWateringAnimBox((prev) => {
          if (!prev[boxIndex]) return prev;
          const next = { ...prev };
          delete next[boxIndex];
          return next;
        });
      }, 900);
    } else {
      showNestFeedback(boxIndex, 'Sparkling clean!');
      setBrushingAnimBox((prev) => ({ ...prev, [boxIndex]: true }));
      setJustCleanedBox((prev) => ({ ...prev, [boxIndex]: true }));
      window.setTimeout(() => {
        setBrushingAnimBox((prev) => {
          if (!prev[boxIndex]) return prev;
          const next = { ...prev };
          delete next[boxIndex];
          return next;
        });
      }, 980);
      window.setTimeout(() => {
        setJustCleanedBox((prev) => {
          if (!prev[boxIndex]) return prev;
          const next = { ...prev };
          delete next[boxIndex];
          return next;
        });
      }, 1750);
    }
  };

  const marketDelta = eggListing.price - eggListing.basePrice;
  const marketDemandLabel =
    eggListing.trend === 'high'
      ? `High Demand (+$${marketDelta} extra/carton)`
      : eggListing.trend === 'low'
      ? `Surplus (-$${Math.abs(marketDelta)}/carton)`
      : 'Steady Market Price';

  const basketVisualCount = Math.min(10, Math.max(grabbedThisVisit, Math.min(barnEggs, 8)));

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-[#2E1D0F] text-[#2B241A] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Cozy Hen House"
    >
      {/* Full-Screen Atmospheric Hen House Interior Background */}
      {!backdropFailed && (
        <img
          src="/src/assets/images/hen_house_interior_1795402304038.jpg"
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
            'linear-gradient(180deg, rgba(30, 20, 10, 0.10) 0%, rgba(30, 20, 10, 0.18) 55%, rgba(25, 16, 8, 0.30) 100%)',
        }}
      />

      {/* Full-Screen Hen House Header Bar */}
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
                {pen.count}/{maxAdults} Hens · Avg Health {avgHenHealth}% · Happiness {pen.happiness}% · Wheat: {barnWheat}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#4A3D2C] font-[var(--font-mono)] tabular-nums">
              <ProductIcon id="eggs" className="w-5 h-5" />
              <span>{barnEggs} in Barn</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#2D5A27]">${eggListing.price}/carton</span>
            </div>

            {nextUpgrade && (
              <button
                type="button"
                disabled={state.coins < nextUpgrade.cost}
                onClick={onUpgradePen}
                title={`${nextUpgrade.description} (Holds ${nextUpgrade.maxAdults} hens & ${nextUpgrade.maxBabies} chicks)`}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs sm:text-sm font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <ArrowUpCircle className="w-4 h-4 shrink-0" />
                <span>Upgrade Coop (${nextUpgrade.cost})</span>
              </button>
            )}

            {assistant.tier < 1 && onOpenAssistant && (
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
            )}

            {assistant.tier >= 1 && onAutoCarePen && pen.count > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={penCareNeeds.totalPending === 0}
                  onClick={() => onAutoCarePen()}
                  title={
                    assistant.tier >= 2
                      ? `${assistant.name}: feed, water & brush every healthy hen at once`
                      : `${assistant.name}: feed & water every healthy hen at once`
                  }
                  className={`min-h-[40px] pl-1.5 pr-3 py-1 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-colors ${
                    penCareNeeds.totalPending > 0
                      ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white cursor-pointer'
                      : 'border border-[#BBD9B4] bg-[#ECF8E9] text-[#1E4E24] cursor-default'
                  }`}
                >
                  <div className="w-6 h-7 rounded-md bg-[#EBF6E7] border border-white/70 flex items-center justify-center shrink-0 overflow-hidden">
                    <CustomFarmerPortrait farmer={assistant.avatar} className="w-6 h-7" showBackdrop={false} />
                  </div>
                  <span>
                    {penCareNeeds.totalPending > 0
                      ? `${assistant.name}: ${assistant.tier >= 2 ? 'Feed, Water & Brush' : 'Feed & Water'} (${penCareNeeds.totalPending})`
                      : `${assistant.name}: Coop Cared ✓`}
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
            )}

            {onOpenCareHut && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onClose();
                  onOpenCareHut();
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  illHenSet.size > 0
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs'
                    : 'border border-[#BBD9B4] bg-[#ECF8E9] text-[#1E4E24] hover:bg-[#DFF1DA]'
                }`}
              >
                <HeartPulse className="w-4 h-4 shrink-0" />
                <span>{illHenSet.size > 0 ? `Care Hut (${illHenSet.size} Ill)` : 'Care Hut'}</span>
              </button>
            )}

            {totalEggsInNests > 0 && (
              <button
                type="button"
                onClick={handleGrabAllEggs}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs sm:text-sm font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Grab All ({totalEggsInNests})</span>
              </button>
            )}

            {barnEggs > 0 && (
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  onClose();
                  onGoToMarket();
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#2D5A27] text-xs sm:text-sm font-bold text-white hover:bg-[#23481E] shadow-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>Sell Eggs ({barnEggs})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {nextStepBanner && <div className="relative z-10 shrink-0">{nextStepBanner}</div>}

      {/* Scrollable Sunlit Hen House Play Area — Hen Nesting Boxes First, Rooster & Info Banners Below */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll">
        <div className="max-w-6xl mx-auto p-3.5 sm:p-5 space-y-4">
          {/* Wooden Nesting Cubbies Grid FIRST so hen photos & Feed/Water/Brush buttons appear immediately */}
          <section aria-label="Wooden Straw Nesting Boxes">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {nestingBoxes.map((box) => {
                const hasEggs = box.eggCount > 0;
                const justPopped = lastPopBox === box.index;
                const feedbackMsg = careFeedback[box.index];
                const allCaredToday = box.fed && box.watered && box.cared;
                const imgBroken = Boolean(failedImages[box.index]);

                return (
                  <article
                    key={box.index}
                    className={`relative rounded-2xl border-[3px] overflow-hidden flex flex-col shadow-xl transition-transform ${
                      hasEggs
                        ? 'border-[#8C5828] bg-[#4A2E17]'
                        : 'border-[#6E4929] bg-[#3E2715]'
                    }`}
                    style={{
                      boxShadow:
                        'inset 0 2px 12px rgba(20, 10, 2, 0.55), 0 10px 24px rgba(15, 8, 2, 0.38)',
                    }}
                  >
                    {/* Top Wooden Coop Beam Nameplate */}
                    <div
                      className="px-3.5 py-2 flex items-center justify-between gap-2 border-b-2 border-[#361F0D]"
                      style={{
                        background:
                          'linear-gradient(180deg, #6E4420 0%, #583416 100%)',
                      }}
                    >
                      <div className="min-w-0">
                        <h3 className="font-[var(--font-display)] text-base font-bold text-[#FFF7E6] leading-tight truncate">
                          {box.henName}&apos;s Nest
                        </h3>
                        <div className="text-[11px] font-medium text-[#E8CFA6] truncate">
                          {box.breedInfo.breed}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePlayHenSound(box.index)}
                          aria-label={`Hear ${box.henName} cluck`}
                          title={`Hear ${box.henName} cluck!`}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FEF3C7] hover:bg-white text-[#6E3B10] border border-[#E2B974] text-[11px] font-bold inline-flex items-center gap-1 shadow-xs active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                          <span>Cluck</span>
                        </button>
                        <div className="text-right">
                          {hasEggs ? (
                            <span className="text-xs font-bold font-[var(--font-mono)] text-[#FDE68A] tabular-nums">
                              {box.eggCount} {box.eggCount === 1 ? 'Egg' : 'Eggs'}
                            </span>
                          ) : allCaredToday ? (
                            <span className="text-[11px] font-bold text-[#A7F3D0] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Cozy</span>
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#D6BA8E]">
                              Gathered
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Recessed Wooden Nesting Cubby Window with Realistic Hen + Close-Up Interactive Feed, Water Bucket & Brush */}
                    <div className="relative aspect-[5/4] w-full bg-[#2B1A0D] overflow-hidden">
                      {!imgBroken ? (
                        <img
                          src={box.breedInfo.imageSrc}
                          alt={`${box.henName}, a ${box.breedInfo.breed} hen nestled in golden straw inside a wooden nesting box`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [box.index]: true }))
                          }
                          className="w-full h-full object-cover object-[center_28%]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#5A381C] to-[#3B220F] text-[#FDE68A] p-4 text-center">
                          <span className="font-[var(--font-display)] text-lg font-bold">
                            {box.henName}
                          </span>
                          <span className="text-xs text-[#E8CFA6] mt-1">
                            {box.breedInfo.breed} in straw nest
                          </span>
                        </div>
                      )}

                      {/* Subtle wooden inner-cubby vignette */}
                      <div
                        className="pointer-events-none absolute inset-0"
                        aria-hidden="true"
                        style={{
                          boxShadow: 'inset 0 0 24px rgba(24, 12, 3, 0.65)',
                        }}
                      />

                      {/* Dirty / Dusty Nest Overlay when hen hasn't been cleaned today */}
                      {!box.cared && !box.isIll && (
                        <>
                          <svg
                            viewBox="0 0 200 160"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                            aria-hidden="true"
                          >
                            {/* Warm earthy mud & dust smudges */}
                            <ellipse cx="46" cy="76" rx="14" ry="8" fill="#5C3A1E" opacity="0.58" transform="rotate(-14 46 76)" />
                            <circle cx="58" cy="68" r="4.5" fill="#6E4726" opacity="0.56" />
                            <ellipse cx="144" cy="72" rx="15" ry="9" fill="#5C3A1E" opacity="0.55" transform="rotate(12 144 72)" />
                            <circle cx="132" cy="82" r="4" fill="#7A4E2A" opacity="0.55" />
                            <ellipse cx="96" cy="88" rx="12" ry="6.5" fill="#6B4423" opacity="0.52" transform="rotate(-8 96 88)" />
                            <circle cx="82" cy="58" r="3.5" fill="#7C5331" opacity="0.52" />
                            <circle cx="118" cy="48" r="3" fill="#7C5331" opacity="0.48" />
                            {/* Dusty straw flecks */}
                            <line x1="36" y1="62" x2="50" y2="56" stroke="#D4B07A" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
                            <line x1="150" y1="56" x2="164" y2="62" stroke="#D4B07A" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
                            <line x1="90" y1="48" x2="102" y2="44" stroke="#C8A068" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
                          </svg>
                          {!soundBubble[box.index] && (
                            <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-lg bg-[#5C3A1E]/88 border border-[#C69C6D]/75 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] shadow-xs">
                              Dusty · Tap Brush!
                            </div>
                          )}
                        </>
                      )}

                      {/* Sparkling Clean Overlay when hen is cleaned today */}
                      {box.cared && (
                        <svg
                          viewBox="0 0 200 160"
                          className="pointer-events-none absolute inset-0 w-full h-full"
                          aria-hidden="true"
                        >
                          {[
                            { x: 34, y: 32, s: 10, delay: '0s', fill: '#FEF08A' },
                            { x: 164, y: 34, s: 11, delay: '0.45s', fill: '#FFFFFF' },
                            { x: 102, y: 22, s: 9, delay: '0.9s', fill: '#FDE047' },
                            { x: 46, y: 76, s: 8, delay: '1.3s', fill: '#FFFFFF' },
                            { x: 154, y: 74, s: 9, delay: '0.7s', fill: '#FEF08A' },
                          ].map((sp, i) => (
                            <g
                              key={i}
                              transform={`translate(${sp.x}, ${sp.y})`}
                            >
                              <path
                                d={`M 0 ${-sp.s} Q ${sp.s * 0.18} ${-sp.s * 0.18} ${sp.s} 0 Q ${sp.s * 0.18} ${sp.s * 0.18} 0 ${sp.s} Q ${-sp.s * 0.18} ${sp.s * 0.18} ${-sp.s} 0 Q ${-sp.s * 0.18} ${-sp.s * 0.18} 0 ${-sp.s} Z`}
                                fill={sp.fill}
                                stroke="#F59E0B"
                                strokeWidth="0.9"
                                className="sparkle-twinkle"
                                style={{ animationDelay: sp.delay }}
                              />
                            </g>
                          ))}

                          {justCleanedBox[box.index] && (
                            <g>
                              {[
                                { x: 70, y: 54, s: 14, delay: '0s' },
                                { x: 128, y: 50, s: 15, delay: '0.12s' },
                                { x: 100, y: 70, s: 13, delay: '0.22s' },
                              ].map((b, bi) => (
                                <g key={bi} transform={`translate(${b.x}, ${b.y})`}>
                                  <path
                                    d={`M 0 ${-b.s} Q ${b.s * 0.2} ${-b.s * 0.2} ${b.s} 0 Q ${b.s * 0.2} ${b.s * 0.2} 0 ${b.s} Q ${-b.s * 0.2} ${b.s * 0.2} ${-b.s} 0 Q ${-b.s * 0.2} ${-b.s * 0.2} 0 ${-b.s} Z`}
                                    fill="#FEF08A"
                                    stroke="#FFFFFF"
                                    strokeWidth="1.2"
                                    className="sparkle-burst"
                                    style={{ animationDelay: b.delay }}
                                  />
                                </g>
                              ))}
                              <circle cx="84" cy="72" r="5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.2" className="sparkle-burst" style={{ animationDelay: '0.08s' }} />
                              <circle cx="116" cy="66" r="4" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" className="sparkle-burst" style={{ animationDelay: '0.18s' }} />
                            </g>
                          )}
                        </svg>
                      )}

                      {/* Animated Sweeping Brush Across the Hen when child taps the Brush */}
                      {brushingAnimBox[box.index] && (
                        <div className="pointer-events-none absolute inset-x-0 top-6 bottom-20 flex items-center justify-center z-20">
                          <div className="hen-brush-sweep">
                            <HenBrushPropSvg
                              uid={`sweep-${box.index}`}
                              clean
                              className="w-24 h-18 drop-shadow-xl"
                            />
                          </div>
                        </div>
                      )}

                      {/* Floating sound speech bubble when child clicks Cluck */}
                      {soundBubble[box.index] && (
                        <div className="pointer-events-none absolute top-2.5 left-2.5 z-20 rounded-xl bg-[#FFFBEB]/96 border-2 border-[#D97706] px-2.5 py-1 text-xs font-extrabold text-[#78350F] shadow-md inline-flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 text-[#D97706]" />
                          <span>&ldquo;{soundBubble[box.index]}&rdquo;</span>
                        </div>
                      )}

                      {/* Floating joyful feedback pop */}
                      {(justPopped || feedbackMsg) && (
                        <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 rounded-lg bg-[#1F3A1B]/92 border border-[#A7D7A0] px-2.5 py-1 text-xs font-bold text-[#ECFDF5] shadow-md">
                          {justPopped ? '+1 Egg in Basket!' : feedbackMsg}
                        </div>
                      )}

                      {/* Clickable Fresh Eggs tucked right beside the hen in her warm straw */}
                      {hasEggs && (
                        <div className="absolute right-2 bottom-[84px] z-10 flex items-end gap-1">
                          {Array.from({ length: box.eggCount }).map((_, eggIdx) => (
                            <button
                              key={eggIdx}
                              type="button"
                              onClick={() => handleGrabOneEgg(box.index)}
                              aria-label={`Grab fresh egg from ${box.henName}'s straw nest`}
                              title={`Tap to grab fresh egg from ${box.henName}'s nest!`}
                              className="group relative min-h-[46px] min-w-[40px] px-1 py-0.5 rounded-xl bg-[#FFF8E7]/30 hover:bg-[#FFF9EB]/55 border border-[#F5D79E]/75 backdrop-blur-[2px] shadow-md hover:-translate-y-1 active:scale-95 transition-transform flex flex-col items-center justify-center cursor-pointer"
                            >
                              <RealisticEggSvg
                                breed={box.breedInfo}
                                uid={`${box.index}-${eggIdx}`}
                                className="w-8 h-10 drop-shadow-sm group-hover:scale-105 transition-transform"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Close-Up Tactile Farm Care Props Sitting Directly Beside Each Hen in the Straw */}
                      {!box.isIll && (
                        <div
                          className="absolute inset-x-0 bottom-0 z-10 px-2 pt-5 pb-2"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(32, 18, 6, 0) 0%, rgba(38, 22, 8, 0.58) 45%, rgba(32, 18, 6, 0.88) 100%)',
                          }}
                        >
                          <div className="grid grid-cols-3 gap-1.5 items-end">
                            {/* 1. Touch Chicken Feed — grains visibly dissipate when fed */}
                            <button
                              type="button"
                              disabled={box.fed && !feedingAnimBox[box.index]}
                              onClick={() => {
                                if (!box.fed) handleIndividualCare(box.index, 'feed');
                              }}
                              aria-label={
                                box.fed
                                  ? `${box.henName} ate her chicken feed`
                                  : barnWheat > 0
                                  ? `Touch chicken feed to feed ${box.henName} using 1 Wheat`
                                  : `Touch chicken feed to feed ${box.henName} for $2`
                              }
                              title={
                                box.fed
                                  ? `${box.henName} was fed today`
                                  : barnWheat > 0
                                  ? `Tap feed bowl to feed ${box.henName} (uses 1 Wheat)`
                                  : `Tap feed bowl to feed ${box.henName} ($2)`
                              }
                              className={`group relative rounded-xl px-1 pt-1 pb-1 flex flex-col items-center justify-end transition-all ${
                                box.fed && !feedingAnimBox[box.index]
                                  ? 'bg-[#1D361A]/55 border border-[#6BBF62]/45 cursor-default'
                                  : 'bg-[#FFF6E0]/16 hover:bg-[#FFF6E0]/32 border border-[#F5D391]/55 hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm'
                              }`}
                            >
                              <ChickenFeedPropSvg
                                uid={`hen-${box.index}`}
                                fed={box.fed}
                                dissipating={Boolean(feedingAnimBox[box.index])}
                              />
                              <span
                                className={`mt-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold leading-none tracking-tight whitespace-nowrap ${
                                  box.fed && !feedingAnimBox[box.index]
                                    ? 'bg-[#1F4A20]/90 text-[#BBF7D0]'
                                    : 'bg-[#78350F]/88 text-[#FEF3C7] group-hover:bg-[#B45309]'
                                }`}
                              >
                                {box.fed && !feedingAnimBox[box.index] ? (
                                  <>
                                    <Check className="w-2.5 h-2.5 shrink-0" />
                                    <span>Fed</span>
                                  </>
                                ) : (
                                  <span>{barnWheat > 0 ? 'Feed' : 'Feed $2'}</span>
                                )}
                              </span>
                            </button>

                            {/* 2. Touch Water Bucket — blue water drains & dissipates when watered */}
                            <button
                              type="button"
                              disabled={box.watered && !wateringAnimBox[box.index]}
                              onClick={() => {
                                if (!box.watered) handleIndividualCare(box.index, 'water');
                              }}
                              aria-label={
                                box.watered
                                  ? `${box.henName} drank her fresh water`
                                  : `Touch water bucket to give ${box.henName} fresh water`
                              }
                              title={
                                box.watered
                                  ? `${box.henName} was watered today`
                                  : `Tap water bucket so ${box.henName} can drink`
                              }
                              className={`group relative rounded-xl px-1 pt-0.5 pb-1 flex flex-col items-center justify-end transition-all ${
                                box.watered && !wateringAnimBox[box.index]
                                  ? 'bg-[#1D361A]/55 border border-[#6BBF62]/45 cursor-default'
                                  : 'bg-[#E0F2FE]/16 hover:bg-[#E0F2FE]/32 border border-[#7DD3FC]/55 hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm'
                              }`}
                            >
                              <WaterBucketPropSvg
                                uid={`hen-${box.index}`}
                                watered={box.watered}
                                draining={Boolean(wateringAnimBox[box.index])}
                              />
                              <span
                                className={`mt-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold leading-none tracking-tight whitespace-nowrap ${
                                  box.watered && !wateringAnimBox[box.index]
                                    ? 'bg-[#1F4A20]/90 text-[#BBF7D0]'
                                    : 'bg-[#075985]/90 text-[#E0F2FE] group-hover:bg-[#0284C7]'
                                }`}
                              >
                                {box.watered && !wateringAnimBox[box.index] ? (
                                  <>
                                    <Check className="w-2.5 h-2.5 shrink-0" />
                                    <span>Watered</span>
                                  </>
                                ) : (
                                  <span>Water</span>
                                )}
                              </span>
                            </button>

                            {/* 3. Touch Grooming Brush — sweeps hen clean with sparkles */}
                            <button
                              type="button"
                              disabled={box.cared && !brushingAnimBox[box.index]}
                              onClick={() => {
                                if (!box.cared) handleIndividualCare(box.index, 'brush');
                              }}
                              aria-label={
                                box.cared
                                  ? `${box.henName} is brushed and sparkling clean`
                                  : `Touch brush to brush and clean ${box.henName}`
                              }
                              title={
                                box.cared
                                  ? `${box.henName} is sparkling clean`
                                  : `Tap wooden brush to clean ${box.henName}`
                              }
                              className={`group relative rounded-xl px-1 pt-1 pb-1 flex flex-col items-center justify-end transition-all ${
                                box.cared && !brushingAnimBox[box.index]
                                  ? 'bg-[#1D361A]/55 border border-[#6BBF62]/45 cursor-default'
                                  : 'bg-[#FEF3C7]/16 hover:bg-[#FEF3C7]/32 border border-[#FDE68A]/55 hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm'
                              }`}
                            >
                              <HenBrushPropSvg
                                uid={`hen-${box.index}`}
                                clean={box.cared}
                              />
                              <span
                                className={`mt-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold leading-none tracking-tight whitespace-nowrap ${
                                  box.cared && !brushingAnimBox[box.index]
                                    ? 'bg-[#1F4A20]/90 text-[#BBF7D0]'
                                    : 'bg-[#5B3414]/90 text-[#FEF3C7] group-hover:bg-[#92400E]'
                                }`}
                              >
                                {box.cared && !brushingAnimBox[box.index] ? (
                                  <>
                                    <Sparkles className="w-2.5 h-2.5 text-[#FDE047] shrink-0" />
                                    <span>
                                      {box.cleanMinsLeft > 0 ? `Clean ${box.cleanMinsLeft}m` : 'Clean'}
                                    </span>
                                  </>
                                ) : (
                                  <span>Brush</span>
                                )}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Slim Lower Wooden Perch Bar — Individual Health Bar & Status */}
                    <div
                      className="px-3 py-2 border-t-2 border-[#331D0C] space-y-1.5"
                      style={{
                        background:
                          'linear-gradient(180deg, #5B3719 0%, #482B12 100%)',
                      }}
                    >
                      {/* Individual Hen Health Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold font-[var(--font-mono)] tabular-nums">
                          <span className="text-[#FDE68A] inline-flex items-center gap-1">
                            <HeartPulse className="w-3.5 h-3.5 text-[#FCA5A5] shrink-0" />
                            <span>Health: {box.health}%</span>
                          </span>
                          <span
                            className={
                              box.isIll
                                ? 'text-[#FCA5A5]'
                                : box.health < 75
                                ? 'text-[#FDE047]'
                                : 'text-[#86EFAC]'
                            }
                          >
                            {box.isIll ? 'In Care Hut' : box.health < 75 ? 'Needs Care' : 'Healthy'}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#2E1A0B] overflow-hidden border border-[#7C4F2B]">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              box.isIll
                                ? 'bg-[#EF4444]'
                                : box.health < 75
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#22C55E]'
                            }`}
                            style={{ width: `${Math.max(6, box.health)}%` }}
                          />
                        </div>
                      </div>

                      {box.isIll ? (
                        <button
                          type="button"
                          onClick={() => {
                            farmAudio.playSfx('click');
                            onClose();
                            onOpenCareHut?.();
                          }}
                          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <HeartPulse className="w-4 h-4 shrink-0" />
                          <span>Resting in Care Hut · Visit to Nurse</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#EBD6B2]">
                          {hasEggs ? (
                            <button
                              type="button"
                              onClick={() => handleGrabOneEgg(box.index)}
                              className="font-bold text-[#FDE68A] hover:text-white underline underline-offset-2 cursor-pointer"
                            >
                              Tap egg above to gather ({box.eggCount})
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-[#DFC499]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#86EFAC] shrink-0" />
                              <span>Nest gathered · New egg tomorrow</span>
                            </span>
                          )}
                          {box.fed && box.watered && (
                            <span className="font-bold text-[#FDE68A] whitespace-nowrap">
                              +2 Bonus!
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Empty Wooden Nest Box Slot to Adopt Another Hen OR Expand Hen House when full */}
              {pen.count < maxAdults ? (
                <div className="rounded-2xl border-[3px] border-dashed border-[#B68D58]/80 bg-[#3B2412]/82 backdrop-blur-xs p-5 flex flex-col items-center justify-center text-center gap-3 min-h-[260px] shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-[#5C3A1E] border border-[#9C7242] flex items-center justify-center text-[#FDE68A]">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[#FFF7E6]">
                      Open Wooden Nest Box
                    </h3>
                    <p className="text-xs text-[#E4CBA3] mt-1 max-w-[230px]">
                      Welcome another heritage hen to lay fresh eggs every day in this cozy straw nest!
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.coins < spec.extraAnimalCost}
                    onClick={onAdoptHen}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adopt Another Hen (${spec.extraAnimalCost})</span>
                  </button>
                </div>
              ) : nextUpgrade ? (
                <div className="rounded-2xl border-[3px] border-dashed border-[#F59E0B]/85 bg-[#462912]/88 backdrop-blur-xs p-5 flex flex-col items-center justify-center text-center gap-3 min-h-[260px] shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-[#B45309] border border-[#FCD34D]/70 flex items-center justify-center text-[#FEF3C7]">
                    <ArrowUpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-bold text-[#FFF7E6]">
                      Coop Full ({pen.count}/{maxAdults}) — Expand!
                    </h3>
                    <p className="text-xs text-[#FDE68A] font-semibold mt-1">
                      {nextUpgrade.name}
                    </p>
                    <p className="text-xs text-[#E4CBA3] mt-1 max-w-[240px]">
                      {nextUpgrade.description} Fits up to {nextUpgrade.maxAdults} hens &amp; {nextUpgrade.maxBabies} baby chicks!
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.coins < nextUpgrade.cost}
                    onClick={onUpgradePen}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>Expand Hen House (${nextUpgrade.cost})</span>
                  </button>
                </div>
              ) : null}
            </div>
          </section>

          {/* Woven Egg Basket & Direct-to-Market Counter */}
          <section
            aria-label="Egg Basket for Market"
            className="rounded-2xl border border-[#C9B38A] bg-[#FBF7EE]/94 backdrop-blur-xs p-4 sm:p-5 shadow-md"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {/* Illustrated Woven Egg Basket filling up with collected eggs */}
                <div className="w-24 h-20 rounded-xl border border-[#DFD2B8] bg-[#F4ECDC] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 110 88" className="w-22 h-18" aria-hidden="true">
                    <path
                      d="M24 44 Q55 6 86 44"
                      fill="none"
                      stroke="#8D5B2B"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    {Array.from({ length: basketVisualCount }).map((_, idx) => {
                      const pal = HEN_BREEDS[idx % HEN_BREEDS.length];
                      const col = idx % 5;
                      const row = Math.floor(idx / 5);
                      const cx = 31 + col * 12 + (row === 1 ? 5 : 0);
                      const cy = 44 - row * 9;
                      return (
                        <ellipse
                          key={idx}
                          cx={cx}
                          cy={cy}
                          rx="7.5"
                          ry="10"
                          fill={pal.eggMid}
                          stroke={pal.eggStroke}
                          strokeWidth="1.5"
                        />
                      );
                    })}
                    <path
                      d="M16 44 L94 44 L84 78 Q55 83 26 78 Z"
                      fill="#C68B49"
                      stroke="#7A4C1E"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                    <line x1="20" y1="54" x2="90" y2="54" stroke="#9B662D" strokeWidth="2" />
                    <line x1="23" y1="65" x2="87" y2="65" stroke="#9B662D" strokeWidth="2" />
                    <line x1="38" y1="45" x2="41" y2="79" stroke="#9B662D" strokeWidth="1.8" />
                    <line x1="55" y1="45" x2="55" y2="80" stroke="#9B662D" strokeWidth="1.8" />
                    <line x1="72" y1="45" x2="69" y2="79" stroke="#9B662D" strokeWidth="1.8" />
                    <rect
                      x="13"
                      y="40"
                      width="84"
                      height="8"
                      rx="4"
                      fill="#B27636"
                      stroke="#7A4C1E"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <div className="min-w-0 space-y-1">
                  <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                    Your Egg Basket for the Farmers Market
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#574938] font-[var(--font-mono)] tabular-nums">
                    <span>Grabbed now: {grabbedThisVisit}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#263A1F] font-bold">
                      Ready to sell in Barn: {barnEggs} {barnEggs === 1 ? 'carton' : 'cartons'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        eggListing.trend === 'high'
                          ? 'text-[#15803D] font-bold'
                          : eggListing.trend === 'low'
                          ? 'text-[#B45309]'
                          : 'text-[#4A3D2C]'
                      }
                    >
                      Market: ${eggListing.price}/carton · {marketDemandLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B4A]">
                    Feed and water each hen in her nest box so she stays happy and lays 2 bonus eggs tomorrow morning!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {totalEggsInNests > 0 && (
                  <button
                    type="button"
                    onClick={handleGrabAllEggs}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Grab All ({totalEggsInNests})</span>
                  </button>
                )}

                {barnEggs > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      onClose();
                      onGoToMarket();
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs sm:text-sm font-bold text-white shadow-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-4 h-4" />
                    <span>
                      {`Go Sell ${barnEggs} Eggs at Market ($${barnEggs * eggListing.price})`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Baby Chicks Hatching & Nursery */}
          <BabyNurserySection
            animalType="chickens"
            pen={pen}
            coins={state.coins}
            onBreed={onBreedChick}
            onCareForBaby={onCareForBaby}
            onAdoptParent={pen.count < maxAdults ? onAdoptHen : undefined}
            onUpgradePen={nextUpgrade ? onUpgradePen : undefined}
          />

          {/* Sunny the Morning Rooster Perch Card (Moved Below Hen Nesting Boxes for Immediate Viewage) */}
          <section
            aria-label="Sunny the Farm Rooster"
            className="rounded-2xl border-[3px] border-[#8C5828] bg-[#4A2E17] overflow-hidden shadow-xl"
            style={{
              boxShadow: 'inset 0 2px 10px rgba(20, 10, 2, 0.5), 0 10px 24px rgba(15, 8, 2, 0.35)',
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="relative md:col-span-4 aspect-[4/3] md:aspect-auto md:min-h-[168px] bg-[#2B1A0D] overflow-hidden">
                {!roosterImgFailed ? (
                  <img
                    src="/src/assets/images/farm_rooster_perch_1795569838500.jpg"
                    alt="Sunny, a colorful heritage barnyard rooster perched proudly on a sunlit wooden hen house beam"
                    referrerPolicy="no-referrer"
                    onError={() => setRoosterImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#6B3E1C] to-[#3B220F] text-[#FDE68A] p-4 text-center">
                    <span className="font-[var(--font-display)] text-lg font-bold">
                      Sunny the Rooster
                    </span>
                    <span className="text-xs text-[#E8CFA6] mt-1">Morning Flock Protector</span>
                  </div>
                )}

                {roosterBubble && (
                  <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 rounded-xl bg-[#FFFBEB]/96 border-2 border-[#D97706] px-3 py-1.5 text-xs font-extrabold text-[#78350F] shadow-md inline-flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span className="truncate">&ldquo;{roosterBubble}&rdquo;</span>
                  </div>
                )}
              </div>

              <div
                className="md:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-3"
                style={{
                  background: 'linear-gradient(135deg, #5D3819 0%, #462811 100%)',
                }}
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#FDE68A]">
                    Coop Alarm Clock &amp; Flock Protector
                  </div>
                  <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#FFF8EB] leading-tight">
                    Sunny the Heritage Rooster
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EFE0C6] leading-relaxed">
                    Every morning at sunrise, Sunny crows <strong>&ldquo;Cock-a-doodle-doo!&rdquo;</strong> from his wooden beam to wake up the farm and keep watch while the hens lay fresh eggs in their warm straw nests.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePlayRoosterCrow}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-xs sm:text-sm font-bold text-white shadow-md inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Cock-a-doodle-doo! Hear Sunny Crow</span>
                  </button>
                  <span className="text-xs font-semibold text-[#E8CFA6]">
                    Tap anytime to hear your rooster!
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Wooden Straw Nesting Info Banner (Placed at Bottom) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBF7EE]/92 backdrop-blur-xs border border-[#D8C5A0] px-3.5 py-2 shadow-xs">
            <div>
              <h2 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F]">
                Wooden Straw Nesting Boxes
              </h2>
              <p className="text-xs font-medium text-[#574938]">
                Every hen lays fresh eggs every day! Tap warm eggs in her straw nest, and touch the chicken feed, water bucket, and wooden brush right beside each hen.
              </p>
            </div>
            <div className="text-xs font-bold font-[var(--font-mono)] text-[#78350F] tabular-nums">
              {totalEggsInNests} {totalEggsInNests === 1 ? 'egg' : 'eggs'} in nests
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
