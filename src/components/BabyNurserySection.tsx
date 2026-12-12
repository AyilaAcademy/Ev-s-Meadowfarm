import React, { useState } from 'react';
import { ArrowUpCircle, CheckCircle2, Heart, Plus, Sparkles, Utensils, Volume2 } from 'lucide-react';
import { farmAudio, FarmSfxType } from '../game/audio';
import { ANIMAL_SPECS, BABY_ANIMAL_SPECS } from '../game/data';
import {
  getIllIndices,
  getNextPenUpgrade,
  getPenMaxBabies,
  getPenMaxCount,
} from '../game/engine';
import { AnimalPenState, AnimalType } from '../game/types';

const BABY_SOUND_MAP: Record<AnimalType, FarmSfxType> = {
  chickens: 'chick',
  ducks: 'duckling',
  cows: 'cow',
  goats: 'goatKid',
  sheep: 'sheep',
  horses: 'horse',
  bulls: 'bull',
  pigs: 'pig',
  sheepdog: 'puppy',
  owls: 'owl',
};

export const BabyAnimalSvg: React.FC<{
  type: AnimalType;
  excited?: boolean;
  className?: string;
}> = ({ type, excited = false, className = 'w-20 h-20' }) => {
  return (
    <svg
      viewBox="0 0 110 100"
      className={`${className} select-none transition-transform duration-200 ${
        excited ? '-translate-y-1.5 scale-105' : ''
      }`}
      aria-hidden="true"
    >
      {/* Soft ground shadow */}
      <ellipse cx="55" cy="88" rx="28" ry="6" fill="rgba(45, 70, 32, 0.18)" />

      {type === 'chickens' && (
        <g>
          {/* Tiny orange feet */}
          <path d="M46 77 L44 85 M44 85 L39 87 M44 85 L47 88" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
          <path d="M64 77 L66 85 M66 85 L62 88 M66 85 L71 87" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
          {/* Fluffy golden chick body */}
          <ellipse cx="55" cy="60" rx="24" ry="22" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          {/* Fluffy wing tufts */}
          <path
            d={excited ? 'M32 54 Q18 40 28 60 Z' : 'M33 56 Q22 58 31 68 Z'}
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.6"
          />
          <path
            d={excited ? 'M78 54 Q92 40 82 60 Z' : 'M77 56 Q88 58 79 68 Z'}
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.6"
          />
          {/* Big round chick head */}
          <circle cx="55" cy="39" r="19" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          {/* Cute tuft of feathers on top */}
          <path d="M52 21 Q50 12 56 18 Q60 11 60 21" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.6" strokeLinecap="round" />
          {/* Big shiny eyes */}
          <circle cx="47" cy="37" r="3.4" fill="#1C1917" />
          <circle cx="48" cy="35.8" r="1.1" fill="#FFFFFF" />
          <circle cx="63" cy="37" r="3.4" fill="#1C1917" />
          <circle cx="64" cy="35.8" r="1.1" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="41" cy="43" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="69" cy="43" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.7" />
          {/* Tiny orange beak */}
          <polygon points="50,42 60,42 55,49" fill="#F97316" stroke="#C2410C" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      )}

      {type === 'cows' && (
        <g>
          {/* Little wobbly calf legs */}
          <rect x="36" y="68" width="7" height="17" rx="3.5" fill="#F5F5F4" stroke="#44403C" strokeWidth="1.6" />
          <rect x="65" y="68" width="7" height="17" rx="3.5" fill="#F5F5F4" stroke="#44403C" strokeWidth="1.6" />
          <rect x="36" y="81" width="7" height="5" rx="2" fill="#292524" />
          <rect x="65" y="81" width="7" height="5" rx="2" fill="#292524" />
          {/* Cute calf body with black spot */}
          <ellipse cx="54" cy="60" rx="25" ry="18" fill="#FFFDF9" stroke="#44403C" strokeWidth="2" />
          <path d="M40 46 Q52 43 56 54 Q47 62 36 56 Z" fill="#292524" />
          <circle cx="68" cy="61" r="6" fill="#292524" />
          {/* Little swishing tail */}
          <path d="M78 58 Q88 54 86 67" fill="none" stroke="#44403C" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="86" cy="68" r="3" fill="#292524" />
          {/* Big floppy calf ears */}
          <ellipse cx="32" cy="34" rx="11" ry="5.5" transform="rotate(-22 32 34)" fill="#292524" />
          <ellipse cx="33" cy="35" rx="6.5" ry="2.8" transform="rotate(-22 33 35)" fill="#FBCFE8" />
          <ellipse cx="78" cy="34" rx="11" ry="5.5" transform="rotate(22 78 34)" fill="#292524" />
          <ellipse cx="77" cy="35" rx="6.5" ry="2.8" transform="rotate(22 77 35)" fill="#FBCFE8" />
          {/* Big sweet calf head */}
          <ellipse cx="55" cy="39" rx="20" ry="17" fill="#FFFDF9" stroke="#44403C" strokeWidth="2" />
          <path d="M38 29 Q47 22 52 33 Q44 37 37 34 Z" fill="#292524" />
          {/* Soft pink muzzle */}
          <ellipse cx="55" cy="48" rx="13" ry="8.5" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.4" />
          <circle cx="50" cy="47" r="1.8" fill="#831843" />
          <circle cx="60" cy="47" r="1.8" fill="#831843" />
          <path d="M51 52 Q55 55 59 52" fill="none" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
          {/* Big soulful eyes */}
          <circle cx="46" cy="36" r="3.4" fill="#1C1917" />
          <circle cx="47" cy="34.8" r="1.2" fill="#FFFFFF" />
          <circle cx="64" cy="36" r="3.4" fill="#1C1917" />
          <circle cx="65" cy="34.8" r="1.2" fill="#FFFFFF" />
        </g>
      )}

      {type === 'goats' && (
        <g>
          {/* Springy little kid legs */}
          <rect x="38" y="66" width="6" height="19" rx="3" fill="#E7D7BE" stroke="#785A3A" strokeWidth="1.5" />
          <rect x="65" y="66" width="6" height="19" rx="3" fill="#E7D7BE" stroke="#785A3A" strokeWidth="1.5" />
          <rect x="38" y="81" width="6" height="4.5" rx="1.5" fill="#44403C" />
          <rect x="65" y="81" width="6" height="4.5" rx="1.5" fill="#44403C" />
          {/* Bouncy goat kid body */}
          <ellipse cx="55" cy="59" rx="23" ry="16" fill="#FAF3E6" stroke="#785A3A" strokeWidth="2" />
          <ellipse cx="64" cy="58" rx="9" ry="7" fill="#D4A373" opacity="0.65" />
          {/* Perky tiny tail */}
          <path d="M77 54 Q85 45 83 56 Z" fill="#FAF3E6" stroke="#785A3A" strokeWidth="1.5" />
          {/* Floppy caramel ears */}
          <ellipse cx="33" cy="36" rx="10" ry="4.5" transform="rotate(-35 33 36)" fill="#C89666" stroke="#785A3A" strokeWidth="1.4" />
          <ellipse cx="77" cy="36" rx="10" ry="4.5" transform="rotate(35 77 36)" fill="#C89666" stroke="#785A3A" strokeWidth="1.4" />
          {/* Tiny baby horn buds */}
          <ellipse cx="47" cy="22" rx="2.6" ry="4.2" fill="#D6C2A3" stroke="#785A3A" strokeWidth="1.3" />
          <ellipse cx="63" cy="22" rx="2.6" ry="4.2" fill="#D6C2A3" stroke="#785A3A" strokeWidth="1.3" />
          {/* Sweet goat kid head */}
          <ellipse cx="55" cy="39" rx="17" ry="15.5" fill="#FAF3E6" stroke="#785A3A" strokeWidth="2" />
          <ellipse cx="55" cy="48" rx="9" ry="6" fill="#FDE8D7" />
          {/* Eyes & happy mouth */}
          <circle cx="47" cy="36" r="3.2" fill="#1C1917" />
          <circle cx="48" cy="34.8" r="1.1" fill="#FFFFFF" />
          <circle cx="63" cy="36" r="3.2" fill="#1C1917" />
          <circle cx="64" cy="34.8" r="1.1" fill="#FFFFFF" />
          <ellipse cx="55" cy="46.5" rx="3" ry="2" fill="#785A3A" />
          <path d="M51 50.5 Q55 53.5 59 50.5" fill="none" stroke="#785A3A" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {type === 'sheep' && (
        <g>
          {/* Little dark lamb legs */}
          <rect x="39" y="68" width="6" height="17" rx="3" fill="#44403C" />
          <rect x="65" y="68" width="6" height="17" rx="3" fill="#44403C" />
          {/* Cloud-soft fluffy wool puffballs */}
          <circle cx="40" cy="58" r="15" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.8" />
          <circle cx="55" cy="54" r="17" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.8" />
          <circle cx="70" cy="58" r="15" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.8" />
          <circle cx="55" cy="64" r="15" fill="#FFFDF9" />
          {/* Drooping soft ears */}
          <ellipse cx="35" cy="39" rx="9" ry="4.5" transform="rotate(-24 35 39)" fill="#44403C" />
          <ellipse cx="75" cy="39" rx="9" ry="4.5" transform="rotate(24 75 39)" fill="#44403C" />
          {/* Sweet charcoal lamb face */}
          <ellipse cx="55" cy="42" rx="15.5" ry="14" fill="#44403C" stroke="#292524" strokeWidth="1.8" />
          {/* Fluffy white wool crown on forehead */}
          <circle cx="48" cy="28" r="6.5" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.3" />
          <circle cx="55" cy="26" r="7.5" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.3" />
          <circle cx="62" cy="28" r="6.5" fill="#FFFDF9" stroke="#B8ADA0" strokeWidth="1.3" />
          {/* Big bright eyes & pink nose */}
          <circle cx="48.5" cy="40" r="3.2" fill="#FFFFFF" />
          <circle cx="49" cy="40" r="1.9" fill="#1C1917" />
          <circle cx="61.5" cy="40" r="3.2" fill="#FFFFFF" />
          <circle cx="62" cy="40" r="1.9" fill="#1C1917" />
          <ellipse cx="55" cy="47.5" rx="3.4" ry="2.2" fill="#FDA4AF" />
          <path d="M51.5 51 Q55 53.5 58.5 51" fill="none" stroke="#F5D0D8" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {type === 'horses' && (
        <g>
          {/* Extra-long wobbly foal legs */}
          <rect x="37" y="61" width="6" height="25" rx="3" fill="#B45309" stroke="#6B2F08" strokeWidth="1.5" />
          <rect x="66" y="61" width="6" height="25" rx="3" fill="#B45309" stroke="#6B2F08" strokeWidth="1.5" />
          <rect x="37" y="81" width="6" height="5" rx="1.5" fill="#292524" />
          <rect x="66" y="81" width="6" height="5" rx="1.5" fill="#292524" />
          {/* Fluffy little chestnut tail */}
          <path d="M75 56 Q88 53 85 69 Q79 68 75 61 Z" fill="#5C280C" />
          {/* Warm chestnut foal body */}
          <ellipse cx="55" cy="56" rx="22" ry="14" fill="#C26A27" stroke="#6B2F08" strokeWidth="2" />
          {/* Little fluffy mane tuft */}
          <path d="M48 22 Q55 14 62 22 Q56 26 48 22 Z" fill="#5C280C" />
          {/* Perky foal ears */}
          <path d="M40 28 L35 15 L47 23 Z" fill="#C26A27" stroke="#6B2F08" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M70 28 L75 15 L63 23 Z" fill="#C26A27" stroke="#6B2F08" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Sweet foal head with white blaze */}
          <ellipse cx="55" cy="37" rx="17" ry="16" fill="#C26A27" stroke="#6B2F08" strokeWidth="2" />
          <ellipse cx="55" cy="33" rx="3.4" ry="7.5" fill="#FFFBEB" />
          <ellipse cx="55" cy="47" rx="11" ry="6.5" fill="#E6B89C" stroke="#854D27" strokeWidth="1.2" />
          {/* Eyes & gentle smile */}
          <circle cx="46.5" cy="35" r="3.2" fill="#1C1917" />
          <circle cx="47.5" cy="33.8" r="1.1" fill="#FFFFFF" />
          <circle cx="63.5" cy="35" r="3.2" fill="#1C1917" />
          <circle cx="64.5" cy="33.8" r="1.1" fill="#FFFFFF" />
          <circle cx="51" cy="46.5" r="1.5" fill="#5C280C" />
          <circle cx="59" cy="46.5" r="1.5" fill="#5C280C" />
          <path d="M51 50.5 Q55 53 59 50.5" fill="none" stroke="#5C280C" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {type === 'pigs' && (
        <g>
          {/* Tiny trotters */}
          <rect x="39" y="70" width="6.5" height="14" rx="3" fill="#F9A8D4" stroke="#BE185D" strokeWidth="1.5" />
          <rect x="64" y="70" width="6.5" height="14" rx="3" fill="#F9A8D4" stroke="#BE185D" strokeWidth="1.5" />
          {/* Tiny curly tail */}
          <path d="M79 58 Q88 53 84 62 Q89 65 83 68" fill="none" stroke="#DB2777" strokeWidth="2.4" strokeLinecap="round" />
          {/* Chubby rosy piglet body */}
          <ellipse cx="55" cy="60" rx="25" ry="18" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          {/* Cute floppy pink ears */}
          <path d="M36 33 Q27 21 44 25 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M74 33 Q83 21 66 25 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Round baby piglet face */}
          <circle cx="55" cy="41" r="18.5" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          {/* Big oval snout */}
          <ellipse cx="55" cy="46" rx="9.5" ry="6.5" fill="#F472B6" stroke="#BE185D" strokeWidth="1.6" />
          <ellipse cx="51.5" cy="46" rx="1.8" ry="2.6" fill="#831843" />
          <ellipse cx="58.5" cy="46" rx="1.8" ry="2.6" fill="#831843" />
          {/* Bright happy eyes & rosy cheeks */}
          <circle cx="46" cy="36" r="3.2" fill="#1C1917" />
          <circle cx="47" cy="34.8" r="1.1" fill="#FFFFFF" />
          <circle cx="64" cy="36" r="3.2" fill="#1C1917" />
          <circle cx="65" cy="34.8" r="1.1" fill="#FFFFFF" />
          <ellipse cx="40.5" cy="42" rx="3.4" ry="2" fill="#FB7185" opacity="0.55" />
          <ellipse cx="69.5" cy="42" rx="3.4" ry="2" fill="#FB7185" opacity="0.55" />
        </g>
      )}

      {type === 'sheepdog' && (
        <g>
          {/* Wagging fluffy black & cream puppy tail */}
          <path
            d={excited ? 'M76 58 Q92 42 86 58' : 'M76 60 Q89 52 85 65'}
            fill="none"
            stroke="#1E293B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx={excited ? 86 : 85} cy={excited ? 49 : 57} r="3.5" fill="#FFFDF9" />
          {/* White speckled puppy paws */}
          <rect x="38" y="69" width="7" height="16" rx="3.5" fill="#FFFDF9" stroke="#334155" strokeWidth="1.5" />
          <rect x="65" y="69" width="7" height="16" rx="3.5" fill="#FFFDF9" stroke="#334155" strokeWidth="1.5" />
          {/* Fluffy Border Collie puppy body */}
          <ellipse cx="55" cy="60" rx="23" ry="17" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          {/* Fluffy white & warm cream chest ruff */}
          <ellipse cx="55" cy="61" rx="13" ry="11" fill="#FFFDF9" />
          {/* Floppy black puppy ears */}
          <ellipse cx="34" cy="36" rx="8.5" ry="12" transform="rotate(24 34 36)" fill="#0F172A" />
          <ellipse cx="76" cy="36" rx="8.5" ry="12" transform="rotate(-24 76 36)" fill="#0F172A" />
          {/* Puppy head with classic Border Collie white blaze & warm tan cheeks */}
          <circle cx="55" cy="39" r="18" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="43" cy="45" rx="6" ry="4.5" fill="#D9B382" opacity="0.85" />
          <ellipse cx="67" cy="45" rx="6" ry="4.5" fill="#D9B382" opacity="0.85" />
          <path d="M51 23 Q55 21 59 23 L62 47 Q55 54 48 47 Z" fill="#FFFDF9" />
          {/* Big bright puppy eyes */}
          <circle cx="46.5" cy="36" r="3.3" fill="#0F172A" />
          <circle cx="47.4" cy="34.8" r="1.2" fill="#FFFFFF" />
          <circle cx="63.5" cy="36" r="3.3" fill="#0F172A" />
          <circle cx="64.4" cy="34.8" r="1.2" fill="#FFFFFF" />
          {/* Cute nose & happy puppy tongue */}
          <ellipse cx="55" cy="44" rx="4.2" ry="3" fill="#0F172A" />
          <path d="M51 48.5 Q55 51.5 59 48.5" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="55" cy="51.5" rx="2.8" ry="3.4" fill="#FB7185" />
        </g>
      )}

      {type === 'ducks' && (
        <g>
          {/* Little orange webbed feet */}
          <path d="M44 76 L41 85 L35 87 L48 87 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M66 76 L69 85 L62 87 L75 87 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Plump fluffy golden-yellow duckling body */}
          <ellipse cx="55" cy="61" rx="25" ry="20" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <path
            d={excited ? 'M32 54 Q18 42 29 61 Z' : 'M32 58 Q23 61 32 69 Z'}
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.6"
          />
          <path
            d={excited ? 'M78 54 Q92 42 81 61 Z' : 'M78 58 Q87 61 78 69 Z'}
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.6"
          />
          {/* Round duckling head */}
          <circle cx="55" cy="39" r="18.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          {/* Cute shiny eyes */}
          <circle cx="47" cy="36" r="3.4" fill="#1C1917" />
          <circle cx="48" cy="34.8" r="1.2" fill="#FFFFFF" />
          <circle cx="63" cy="36" r="3.4" fill="#1C1917" />
          <circle cx="64" cy="34.8" r="1.2" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="40.5" cy="42" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="69.5" cy="42" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          {/* Wide cute orange duckling bill */}
          <ellipse cx="55" cy="44.5" rx="9.5" ry="4.8" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" />
          <path d="M49 45 Q55 48 61 45" fill="none" stroke="#9A3412" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {type === 'owls' && (
        <g>
          {/* Little tucked owlet feet */}
          <path d="M46 78 L44 85 M47 78 L49 85 M64 78 L62 85 M65 78 L67 85" stroke="#B45309" strokeWidth="2.8" strokeLinecap="round" />
          {/* Fluffy snowy-cream owlet body */}
          <ellipse cx="55" cy="60" rx="23" ry="22" fill="#FFFDF7" stroke="#A16207" strokeWidth="2" />
          {/* Warm tawny-gold downy wingtips */}
          <path
            d={excited ? 'M33 52 Q16 38 28 62 Z' : 'M34 55 Q24 62 35 72 Z'}
            fill="#E2B887"
            stroke="#92400E"
            strokeWidth="1.6"
          />
          <path
            d={excited ? 'M77 52 Q94 38 82 62 Z' : 'M76 55 Q86 62 75 72 Z'}
            fill="#E2B887"
            stroke="#92400E"
            strokeWidth="1.6"
          />
          {/* Heart-shaped Barn Owlet facial disc */}
          <path
            d="M55 21 C41 21, 33 29, 35 41 C37 51, 47 55, 55 58 C63 55, 73 51, 75 41 C77 29, 69 21, 55 21 Z"
            fill="#FFFDF7"
            stroke="#B45309"
            strokeWidth="2"
          />
          {/* Big gentle dark barn owlet eyes */}
          <circle cx="46" cy="39" r="4.2" fill="#1C1917" />
          <circle cx="47.2" cy="37.6" r="1.4" fill="#FFFFFF" />
          <circle cx="64" cy="39" r="4.2" fill="#1C1917" />
          <circle cx="65.2" cy="37.6" r="1.4" fill="#FFFFFF" />
          {/* Little golden beak */}
          <polygon points="51.5,43 58.5,43 55,49.5" fill="#D97706" stroke="#92400E" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

interface BabyNurserySectionProps {
  animalType: AnimalType;
  pen: AnimalPenState;
  partnerPen?: AnimalPenState;
  coins: number;
  onBreed: () => void;
  onCareForBaby: (babyId: string, action: 'pet' | 'feed') => void;
  onAdoptParent?: () => void;
  onOpenPartnerPen?: () => void;
  onUpgradePen?: () => void;
}

export const BabyNurserySection: React.FC<BabyNurserySectionProps> = ({
  animalType,
  pen,
  partnerPen,
  coins,
  onBreed,
  onCareForBaby,
  onAdoptParent,
  onOpenPartnerPen,
  onUpgradePen,
}) => {
  const spec = ANIMAL_SPECS[animalType];
  const babySpec = BABY_ANIMAL_SPECS[animalType];
  const babies = Array.isArray(pen.babies) ? pen.babies : [];
  const illCount = getIllIndices(pen).length;
  const healthyAdults = Math.max(0, pen.count - illCount);
  const maxBabies = getPenMaxBabies(animalType, pen);
  const maxAdults = getPenMaxCount(animalType, pen);
  const nextUpgrade = getNextPenUpgrade(animalType, pen);

  const isCattlePair = animalType === 'cows' || animalType === 'bulls';
  const partnerLabel = animalType === 'cows' ? 'Bull (Male)' : 'Cow (Female)';
  const partnerPenName = animalType === 'cows' ? 'Bull Pen' : 'Dairy Cow Barn';
  const partnerUnlockedAndPresent = Boolean(partnerPen && partnerPen.unlocked && partnerPen.count >= 1);
  const partnerHealthyAdults = partnerPen && partnerPen.unlocked
    ? Math.max(0, partnerPen.count - getIllIndices(partnerPen).length)
    : 0;
  const needsPartnerMissing = isCattlePair && !partnerUnlockedAndPresent;
  const needsPartnerHeal = isCattlePair && partnerUnlockedAndPresent && partnerHealthyAdults < 1;

  const hasEnoughParents = isCattlePair
    ? healthyAdults >= 1 && partnerHealthyAdults >= 1
    : healthyAdults >= babySpec.minParents;
  const nurseryFull = babies.length >= maxBabies;
  const adultsFull = pen.count >= maxAdults;
  const canBreedNow = hasEnoughParents && !nurseryFull && !pen.bredToday;

  const [excitedBabyId, setExcitedBabyId] = useState<string | null>(null);
  const [babySpeech, setBabySpeech] = useState<Record<string, string>>({});

  const triggerBabyJoy = (babyId: string, text: string) => {
    const pitchScale =
      animalType === 'chickens' || animalType === 'goats' || animalType === 'sheepdog' ? 1 : 1.44;
    farmAudio.playSfx(BABY_SOUND_MAP[animalType], pitchScale);
    setExcitedBabyId(babyId);
    setBabySpeech((prev) => ({ ...prev, [babyId]: text }));
    window.setTimeout(() => {
      setExcitedBabyId((curr) => (curr === babyId ? null : curr));
    }, 900);
    window.setTimeout(() => {
      setBabySpeech((prev) => {
        if (prev[babyId] !== text) return prev;
        const copy = { ...prev };
        delete copy[babyId];
        return copy;
      });
    }, 2200);
  };

  return (
    <section
      aria-label={`Baby ${babySpec.plural} Nursery and Breeding`}
      className="rounded-2xl border-2 border-[#FFFDF7]/65 bg-[#FFFDF7]/72 backdrop-blur-xs p-3.5 sm:p-4 shadow-md space-y-3"
    >
      {/* Header Row + Breed Action */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#263A1F] leading-tight inline-flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-[#E11D48] fill-[#FB7185] shrink-0" />
              <span>Baby {babySpec.plural} Nursery</span>
            </h3>
            <span className="text-xs font-bold font-[var(--font-mono)] text-[#9D174D] bg-[#FCE7F3]/90 border border-[#F9A8D4] rounded-lg px-2 py-0.5 tabular-nums">
              {babies.length}/{maxBabies} {babies.length === 1 ? babySpec.singular : babySpec.plural}
            </span>
          </div>
          <p className="text-xs font-medium text-[#574938] mt-0.5">
            {babies.length > 0
              ? adultsFull && nextUpgrade
                ? `Adult stalls are full (${pen.count}/${maxAdults})! Expand to the ${nextUpgrade.name} so growing babies can stay on your farm.`
                : `Snuggle and feed your baby ${babySpec.plural.toLowerCase()} every day! After ${babySpec.growthDays} mornings, each baby grows up.`
              : babySpec.parentHint}
          </p>
          {isCattlePair && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 border ${
                  (animalType === 'cows' ? healthyAdults >= 1 : partnerHealthyAdults >= 1)
                    ? 'bg-[#E7F3E4] border-[#BBD9B4] text-[#15803D]'
                    : 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
                }`}
              >
                Cow (Female): {(animalType === 'cows' ? healthyAdults >= 1 : partnerHealthyAdults >= 1) ? 'Ready' : 'Needed'}
              </span>
              <span className="text-[#8C7A65]">+</span>
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 border ${
                  (animalType === 'bulls' ? healthyAdults >= 1 : partnerHealthyAdults >= 1)
                    ? 'bg-[#E7F3E4] border-[#BBD9B4] text-[#15803D]'
                    : 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
                }`}
              >
                Bull (Male): {(animalType === 'bulls' ? healthyAdults >= 1 : partnerHealthyAdults >= 1) ? 'Ready' : 'Needed'}
              </span>
              <span className="text-[11px] font-medium text-[#6B5B4A]">
                · Separate pens for bull temperament
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canBreedNow ? (
            <button
              type="button"
              onClick={() => {
                const pitchScale =
                  animalType === 'chickens' || animalType === 'goats' || animalType === 'sheepdog'
                    ? 1
                    : 1.48;
                farmAudio.playSfx(BABY_SOUND_MAP[animalType], pitchScale);
                onBreed();
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] active:scale-[0.98] text-xs sm:text-sm font-bold text-white shadow-sm inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{babySpec.actionLabel}!</span>
            </button>
          ) : isCattlePair && pen.count < 1 && onAdoptParent ? (
            <button
              type="button"
              disabled={coins < spec.extraAnimalCost}
              onClick={onAdoptParent}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                Adopt {spec.singular} (${spec.extraAnimalCost})
              </span>
            </button>
          ) : needsPartnerMissing && onOpenPartnerPen ? (
            <button
              type="button"
              onClick={onOpenPartnerPen}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#9A3412] hover:bg-[#7C2D12] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                Get {partnerLabel} in {partnerPenName}
              </span>
            </button>
          ) : !isCattlePair && !hasEnoughParents && pen.count < babySpec.minParents && onAdoptParent ? (
            <button
              type="button"
              disabled={coins < spec.extraAnimalCost}
              onClick={onAdoptParent}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>
                Adopt 2nd {spec.singular} (${spec.extraAnimalCost}) to Breed
              </span>
            </button>
          ) : nurseryFull && nextUpgrade && onUpgradePen ? (
            <button
              type="button"
              disabled={coins < nextUpgrade.cost}
              onClick={onUpgradePen}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ArrowUpCircle className="w-4 h-4 shrink-0" />
              <span>
                Expand Pen for More Babies (${nextUpgrade.cost})
              </span>
            </button>
          ) : (
            <div className="rounded-xl border border-[#FBCFE8] bg-[#FFF1F2]/90 px-3 py-1.5 text-xs font-bold text-[#9D174D]">
              {nurseryFull
                ? `Nursery full (${maxBabies} babies growing!)`
                : pen.bredToday
                ? `Welcomed a baby today — breed again tomorrow!`
                : needsPartnerHeal
                ? `Heal resting ${animalType === 'cows' ? 'Bull' : 'Cow'} in Care Hut first`
                : `Heal resting ${spec.singular} in Care Hut first`}
            </div>
          )}

          {!nurseryFull && adultsFull && nextUpgrade && onUpgradePen && (
            <button
              type="button"
              disabled={coins < nextUpgrade.cost}
              onClick={onUpgradePen}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ArrowUpCircle className="w-4 h-4 shrink-0" />
              <span>Expand to {nextUpgrade.name} (${nextUpgrade.cost})</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Baby Animal Cards */}
      {babies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {babies.map((baby) => {
            const daysDone = Math.min(babySpec.growthDays, (baby.ageDays || 0) + 1);
            const growsTomorrow = (baby.ageDays || 0) + 1 >= babySpec.growthDays;
            const isExcited = excitedBabyId === baby.id;
            const speech = babySpeech[baby.id];

            return (
              <div
                key={baby.id}
                className="relative rounded-2xl border-2 border-[#F9A8D4]/80 bg-white/86 p-3 shadow-xs flex flex-col justify-between gap-2.5"
              >
                {speech && (
                  <div className="pointer-events-none absolute -top-2.5 right-3 rounded-lg bg-[#FFE4E6] border border-[#FB7185] px-2 py-0.5 text-[11px] font-extrabold text-[#9F1239] shadow-xs inline-flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-[#E11D48]" />
                    <span>{speech}</span>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      triggerBabyJoy(baby.id, babySpec.soundPhrase);
                      onCareForBaby(baby.id, 'pet');
                    }}
                    title={`Tap to snuggle ${baby.name}!`}
                    className="w-20 h-20 rounded-2xl bg-gradient-to-b from-[#FFF7ED] to-[#ECFCCB] border border-[#E5D5B5] flex items-center justify-center shrink-0 cursor-pointer hover:scale-[1.03] active:scale-95 transition-transform"
                  >
                    <BabyAnimalSvg type={animalType} excited={isExcited} className="w-[74px] h-[74px]" />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-[var(--font-display)] text-base font-bold text-[#263A1F] truncate">
                      {baby.name}
                    </div>
                    <div className="text-xs font-bold text-[#BE185D]">
                      Baby {babySpec.singular}
                    </div>
                    <div className="space-y-0.5 pt-0.5">
                      <div className="flex items-center justify-between text-[10px] font-bold font-[var(--font-mono)] text-[#574938] tabular-nums">
                        <span>{growsTomorrow ? 'Grows up tomorrow!' : `Day ${daysDone} of ${babySpec.growthDays}`}</span>
                        <span>{Math.round((daysDone / babySpec.growthDays) * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F3E8D2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F43F5E] transition-all duration-300"
                          style={{ width: `${Math.round((daysDone / babySpec.growthDays) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Kid-friendly Snuggle & Feed Buttons */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerBabyJoy(baby.id, babySpec.soundPhrase);
                      onCareForBaby(baby.id, 'pet');
                    }}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                      baby.pettedToday
                        ? 'bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#9F1239] border border-[#FDA4AF]'
                        : 'bg-[#E11D48] hover:bg-[#BE123C] text-white shadow-xs'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 shrink-0 ${baby.pettedToday ? 'fill-[#E11D48] text-[#E11D48]' : ''}`} />
                    <span className="truncate">{baby.pettedToday ? 'Snuggle Again' : 'Snuggle'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={baby.fedToday}
                    onClick={() => {
                      triggerBabyJoy(baby.id, 'Yum! ♥');
                      onCareForBaby(baby.id, 'feed');
                    }}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer disabled:cursor-default ${
                      baby.fedToday
                        ? 'bg-[#E8F5E3] text-[#1E5B2A] border border-[#BBD9B4]'
                        : 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-xs active:scale-95'
                    }`}
                  >
                    {baby.fedToday ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Utensils className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{baby.fedToday ? 'Fed Today' : babySpec.careVerb}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#DFC7A5] bg-white/55 px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-[#FFF7ED] border border-[#E5D5B5] flex items-center justify-center shrink-0">
            <BabyAnimalSvg type={animalType} className="w-12 h-12" />
          </div>
          <p className="text-xs font-medium text-[#574938] leading-relaxed">
            <strong className="text-[#263A1F]">Baby Farm Fact:</strong> {babySpec.fact}
          </p>
        </div>
      )}
    </section>
  );
};
