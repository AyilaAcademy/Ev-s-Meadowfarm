import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import {
  CustomFarmerAvatar,
  FarmerBodyBuild,
  FarmerBootsStyle,
  FarmerFaceStyle,
  FarmerGearId,
  FarmerHairColor,
  FarmerHairStyle,
  FarmerHatStyle,
  FarmerOutfitColor,
  FarmerOutfitStyle,
  FarmerSkinTone,
} from '../game/types';

export const SKIN_TONE_PALETTE: Record<
  FarmerSkinTone,
  { label: string; base: string; shade: string; blush: string }
> = {
  porcelain: { label: 'Porcelain', base: '#FDE7D6', shade: '#EAC2A6', blush: '#F9A8B8' },
  peach: { label: 'Peach', base: '#F5CBA7', shade: '#DFA479', blush: '#F48FA5' },
  warm: { label: 'Warm Honey', base: '#E5B285', shade: '#C98E5C', blush: '#E97D8E' },
  tan: { label: 'Golden Tan', base: '#C68B59', shade: '#A36B3E', blush: '#D96B7D' },
  brown: { label: 'Rich Brown', base: '#8D5524', shade: '#6D3E16', blush: '#C85A6B' },
  deep: { label: 'Deep Umber', base: '#5C3317', shade: '#40210D', blush: '#A84758' },
};

export const HAIR_COLOR_PALETTE: Record<
  FarmerHairColor,
  { label: string; base: string; highlight: string; outline: string }
> = {
  espresso: { label: 'Dark Brown', base: '#3B2314', highlight: '#5A3825', outline: '#231309' },
  chestnut: { label: 'Chestnut', base: '#7A431D', highlight: '#9B5A2C', outline: '#4C270E' },
  honey: { label: 'Golden', base: '#D99B2B', highlight: '#F3C15A', outline: '#926213' },
  blonde: { label: 'Sunny Blonde', base: '#F4D06F', highlight: '#FDE9A2', outline: '#B78B28' },
  ginger: { label: 'Bright Ginger', base: '#D95D24', highlight: '#F28444', outline: '#8F350E' },
  auburn: { label: 'Auburn', base: '#A63A1E', highlight: '#C95434', outline: '#6E220E' },
  black: { label: 'Midnight', base: '#1E1B18', highlight: '#3A342E', outline: '#0F0D0B' },
  silver: { label: 'Silver', base: '#9CA3AF', highlight: '#D1D5DB', outline: '#4B5563' },
  rosePink: { label: 'Berry Rose', base: '#EC4899', highlight: '#F9A8D4', outline: '#9D174D' },
  skyBlue: { label: 'Meadow Blue', base: '#0EA5E9', highlight: '#7DD3FC', outline: '#0369A1' },
};

export const OUTFIT_COLOR_PALETTE: Record<
  FarmerOutfitColor,
  { label: string; main: string; dark: string; shirt: string; accent: string }
> = {
  denim: { label: 'Blue Denim', main: '#3B6EA5', dark: '#284F7A', shirt: '#FEF3C7', accent: '#F59E0B' },
  forest: { label: 'Meadow Green', main: '#2D6A3E', dark: '#1E4C2B', shirt: '#FFFBEB', accent: '#FBBF24' },
  barnRed: { label: 'Barn Red', main: '#B9382C', dark: '#8A2319', shirt: '#FEF9EE', accent: '#FDE047' },
  sunflower: { label: 'Sunflower', main: '#D97706', dark: '#A35204', shirt: '#FFFDF5', accent: '#2D5A27' },
  lavender: { label: 'Lavender', main: '#7C5BB2', dark: '#5A3D8A', shirt: '#FDF4FF', accent: '#FBBF24' },
  berry: { label: 'Berry Pink', main: '#C0447B', dark: '#8F2D59', shirt: '#FFF1F2', accent: '#FDE047' },
  teal: { label: 'River Teal', main: '#0D9488', dark: '#115E59', shirt: '#F0FDFA', accent: '#FDE047' },
  slate: { label: 'Mechanic Navy', main: '#334155', dark: '#1E293B', shirt: '#F8FAFC', accent: '#F59E0B' },
  coral: { label: 'Peach Coral', main: '#EA580C', dark: '#9A3412', shirt: '#FFF7ED', accent: '#FEF08A' },
  gold: { label: 'Harvest Gold', main: '#CA8A04', dark: '#854D0E', shirt: '#FEFCE8', accent: '#DC2626' },
  mint: { label: 'Clover Mint', main: '#10B981', dark: '#047857', shirt: '#ECFDF5', accent: '#FACC15' },
  sky: { label: 'Barn Sky', main: '#0284C7', dark: '#075985', shirt: '#F0F9FF', accent: '#FDE047' },
};

export const BODY_BUILD_OPTIONS: { id: FarmerBodyBuild; label: string; desc: string }[] = [
  { id: 'petite', label: 'Little Sprout', desc: 'Compact & nimble' },
  { id: 'classic', label: 'Classic', desc: 'Everyday farmer' },
  { id: 'sturdy', label: 'Sturdy', desc: 'Strong barn helper' },
];

export const HAIR_STYLE_OPTIONS: { id: FarmerHairStyle; label: string }[] = [
  { id: 'short', label: 'Short Crop' },
  { id: 'sidePart', label: 'Side Swept' },
  { id: 'spiky', label: 'Spiky Tuft' },
  { id: 'curly', label: 'Curly Puffs' },
  { id: 'pigtails', label: 'Pigtails' },
  { id: 'spaceBuns', label: 'Double Buns' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'braids', label: 'Braids' },
  { id: 'longWavy', label: 'Long Waves' },
  { id: 'afro', label: 'Fluffy Afro' },
  { id: 'bob', label: 'Cozy Bob' },
  { id: 'bald', label: 'Smooth' },
];

export const FACE_STYLE_OPTIONS: { id: FarmerFaceStyle; label: string }[] = [
  { id: 'smile', label: 'Sweet Smile' },
  { id: 'cheerful', label: 'Big Grin' },
  { id: 'blushSmile', label: 'Happy Eyes' },
  { id: 'rosy', label: 'Rosy Cheeks' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'glasses', label: 'Farm Glasses' },
  { id: 'sunglasses', label: 'Cool Shades' },
  { id: 'wink', label: 'Happy Wink' },
  { id: 'starry', label: 'Starry Eyed' },
  { id: 'mustache', label: 'Ranch Stache' },
];

export const OUTFIT_STYLE_OPTIONS: { id: FarmerOutfitStyle; label: string }[] = [
  { id: 'overalls', label: 'Overalls' },
  { id: 'plaidOveralls', label: 'Plaid Overalls' },
  { id: 'harvestUniform', label: 'Harvest Uniform' },
  { id: 'mechanicGear', label: 'Mechanic Gear' },
  { id: 'vetScrubs', label: 'Vet Scrubs' },
  { id: 'irrigationGear', label: 'Water Tech Gear' },
  { id: 'marketApron', label: 'Market Apron' },
  { id: 'shearerGear', label: 'Ranch Workwear' },
  { id: 'beeKeeper', label: 'Beekeeper Suit' },
  { id: 'gardenHoodie', label: 'Garden Hoodie' },
  { id: 'barnRaincoat', label: 'Barn Raincoat' },
  { id: 'fairChampion', label: 'Fair Sash Jacket' },
  { id: 'scarecrowPatch', label: 'Patchwork Coat' },
  { id: 'ranchVest', label: 'Rodeo Vest' },
  { id: 'cowboyFringe', label: 'Cowboy Fringe' },
  { id: 'cowgirlSkirt', label: 'Cowgirl Skirt' },
  { id: 'rodeoChaps', label: 'Rodeo Chaps' },
  { id: 'rodeoStar', label: 'Rodeo Champion' },
  { id: 'sheriffDuster', label: 'Sheriff Coat' },
  { id: 'farmDress', label: 'Apron Dress' },
  { id: 'barnJacket', label: 'Barn Jacket' },
];

export const HAT_STYLE_OPTIONS: { id: FarmerHatStyle; label: string }[] = [
  { id: 'straw', label: 'Straw Hat' },
  { id: 'safariHat', label: 'Field Sun Hat' },
  { id: 'hardHat', label: 'Safety Hard Hat' },
  { id: 'vetCap', label: 'Vet Scrub Cap' },
  { id: 'bandana', label: 'Ranch Bandana' },
  { id: 'cowboy', label: 'Cowboy Hat' },
  { id: 'cowgirlPink', label: 'Pink Cowgirl' },
  { id: 'cowboyBlack', label: 'Black Rancher' },
  { id: 'sunbonnet', label: 'Sunbonnet' },
  { id: 'cap', label: 'Farm Cap' },
  { id: 'flowerCrown', label: 'Flower Crown' },
  { id: 'beanie', label: 'Cozy Beanie' },
  { id: 'beekeeperVeil', label: 'Beekeeper Hood' },
  { id: 'championCrown', label: 'Fair Crown' },
  { id: 'beret', label: 'Garden Beret' },
  { id: 'bucketHat', label: 'Sunny Bucket Hat' },
  { id: 'visor', label: 'Harvest Visor' },
  { id: 'none', label: 'No Hat' },
];

export const BOOTS_STYLE_OPTIONS: { id: FarmerBootsStyle; label: string; color: string; trim: string }[] = [
  { id: 'cowboyBoots', label: 'Cowboy Boots', color: '#8C4A22', trim: '#EAB308' },
  { id: 'pinkCowboyBoots', label: 'Pink Cowgirl Boots', color: '#DB2777', trim: '#FDE047' },
  { id: 'blackCowboyBoots', label: 'Black Rodeo Boots', color: '#292524', trim: '#FACC15' },
  { id: 'goldSpurs', label: 'Gold Spur Boots', color: '#78350F', trim: '#FACC15' },
  { id: 'mudBoots', label: 'Mud Boots', color: '#2D6A3E', trim: '#FACC15' },
  { id: 'rainBoots', label: 'Rain Boots', color: '#EAB308', trim: '#DC2626' },
  { id: 'tealRainBoots', label: 'Teal Wellies', color: '#0D9488', trim: '#FEF08A' },
  { id: 'berryWellies', label: 'Berry Wellies', color: '#BE185D', trim: '#FDE68A' },
  { id: 'workBoots', label: 'Work Boots', color: '#6B4226', trim: '#D6B892' },
  { id: 'farmSneakers', label: 'Barn Sneakers', color: '#2563EB', trim: '#FFFFFF' },
];

export const GEAR_OPTIONS: { id: FarmerGearId; label: string; tag: string }[] = [
  { id: 'none', label: 'Hands Free', tag: 'No extra gear' },
  { id: 'basket', label: 'Harvest Basket', tag: 'Fresh veggies' },
  { id: 'wateringCan', label: 'Watering Can', tag: 'Field sprayer' },
  { id: 'wrench', label: 'Mega Wrench', tag: 'Tractor tool' },
  { id: 'stethoscope', label: 'Vet Stethoscope', tag: 'Animal care' },
  { id: 'shears', label: 'Wool Shears', tag: 'Barn clipper' },
  { id: 'crate', label: 'Market Crate', tag: 'Farm stand' },
  { id: 'pitchfork', label: 'Hay Pitchfork', tag: 'Barn fork' },
  { id: 'lantern', label: 'Barn Lantern', tag: 'Night glow' },
  { id: 'guitar', label: 'Campfire Guitar', tag: 'Barn jams' },
  { id: 'lasso', label: 'Rodeo Lasso', tag: 'Ranch rope' },
  { id: 'honeyJar', label: 'Honey Jar', tag: 'Sweet hive' },
  { id: 'carrotBunch', label: 'Carrot Bunch', tag: 'Garden treat' },
  { id: 'camera', label: 'Barn Camera', tag: 'Farm snapshots' },
  { id: 'pieBasket', label: 'Apple Pie', tag: 'Fair bake' },
  { id: 'trophy', label: 'Blue Ribbon Cup', tag: 'Fair prize' },
];

export interface FarmerStylePreset {
  id: string;
  label: string;
  patch: Partial<CustomFarmerAvatar>;
}

export const FARMER_STYLE_PRESETS: FarmerStylePreset[] = [
  {
    id: 'harvestCrew',
    label: 'Harvest Uniform',
    patch: {
      outfitStyle: 'harvestUniform',
      outfitColor: 'forest',
      hatStyle: 'safariHat',
      bootsStyle: 'workBoots',
      gear: 'basket',
    },
  },
  {
    id: 'mechanicRig',
    label: 'Mechanic Rig',
    patch: {
      outfitStyle: 'mechanicGear',
      outfitColor: 'slate',
      hatStyle: 'hardHat',
      bootsStyle: 'workBoots',
      gear: 'wrench',
    },
  },
  {
    id: 'farmVet',
    label: 'Farm Vet',
    patch: {
      outfitStyle: 'vetScrubs',
      outfitColor: 'teal',
      hatStyle: 'vetCap',
      bootsStyle: 'workBoots',
      gear: 'stethoscope',
    },
  },
  {
    id: 'waterTech',
    label: 'Water Pro',
    patch: {
      outfitStyle: 'irrigationGear',
      outfitColor: 'denim',
      hatStyle: 'cap',
      bootsStyle: 'rainBoots',
      gear: 'wateringCan',
    },
  },
  {
    id: 'beekeeper',
    label: 'Beekeeper',
    patch: {
      outfitStyle: 'beeKeeper',
      outfitColor: 'gold',
      hatStyle: 'beekeeperVeil',
      bootsStyle: 'mudBoots',
      gear: 'honeyJar',
    },
  },
  {
    id: 'fairChamp',
    label: 'Fair Champion',
    patch: {
      outfitStyle: 'fairChampion',
      outfitColor: 'barnRed',
      hatStyle: 'championCrown',
      bootsStyle: 'goldSpurs',
      gear: 'trophy',
    },
  },
  {
    id: 'rainyDay',
    label: 'Rainy Sprout',
    patch: {
      outfitStyle: 'barnRaincoat',
      outfitColor: 'sunflower',
      hatStyle: 'bucketHat',
      bootsStyle: 'tealRainBoots',
      gear: 'carrotBunch',
    },
  },
  {
    id: 'marketStand',
    label: 'Market Crew',
    patch: {
      outfitStyle: 'marketApron',
      outfitColor: 'sunflower',
      hatStyle: 'straw',
      bootsStyle: 'mudBoots',
      gear: 'pieBasket',
    },
  },
  {
    id: 'ranchRockstar',
    label: 'Ranch Legend',
    patch: {
      outfitStyle: 'rodeoStar',
      outfitColor: 'barnRed',
      hatStyle: 'cowboy',
      bootsStyle: 'goldSpurs',
      gear: 'lasso',
    },
  },
  {
    id: 'sunsetPhoto',
    label: 'Garden Explorer',
    patch: {
      outfitStyle: 'gardenHoodie',
      outfitColor: 'mint',
      hatStyle: 'beret',
      bootsStyle: 'farmSneakers',
      gear: 'camera',
    },
  },
];

export const DEFAULT_CUSTOM_FARMER: CustomFarmerAvatar = {
  skinTone: 'warm',
  bodyBuild: 'classic',
  hairStyle: 'pigtails',
  hairColor: 'espresso',
  faceStyle: 'smile',
  outfitStyle: 'overalls',
  outfitColor: 'denim',
  hatStyle: 'straw',
  bootsStyle: 'mudBoots',
  gear: 'none',
};

export function sanitizeCustomFarmer(raw?: Partial<CustomFarmerAvatar> | null): CustomFarmerAvatar {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_CUSTOM_FARMER };
  const skinTone =
    raw.skinTone && raw.skinTone in SKIN_TONE_PALETTE ? raw.skinTone : DEFAULT_CUSTOM_FARMER.skinTone;
  const bodyBuild = BODY_BUILD_OPTIONS.some((o) => o.id === raw.bodyBuild)
    ? (raw.bodyBuild as FarmerBodyBuild)
    : DEFAULT_CUSTOM_FARMER.bodyBuild;
  const hairStyle = HAIR_STYLE_OPTIONS.some((o) => o.id === raw.hairStyle)
    ? (raw.hairStyle as FarmerHairStyle)
    : DEFAULT_CUSTOM_FARMER.hairStyle;
  const hairColor =
    raw.hairColor && raw.hairColor in HAIR_COLOR_PALETTE
      ? raw.hairColor
      : DEFAULT_CUSTOM_FARMER.hairColor;
  const faceStyle = FACE_STYLE_OPTIONS.some((o) => o.id === raw.faceStyle)
    ? (raw.faceStyle as FarmerFaceStyle)
    : DEFAULT_CUSTOM_FARMER.faceStyle;
  const outfitStyle = OUTFIT_STYLE_OPTIONS.some((o) => o.id === raw.outfitStyle)
    ? (raw.outfitStyle as FarmerOutfitStyle)
    : DEFAULT_CUSTOM_FARMER.outfitStyle;
  const outfitColor =
    raw.outfitColor && raw.outfitColor in OUTFIT_COLOR_PALETTE
      ? raw.outfitColor
      : DEFAULT_CUSTOM_FARMER.outfitColor;
  const hatStyle = HAT_STYLE_OPTIONS.some((o) => o.id === raw.hatStyle)
    ? (raw.hatStyle as FarmerHatStyle)
    : DEFAULT_CUSTOM_FARMER.hatStyle;
  const bootsStyle = BOOTS_STYLE_OPTIONS.some((o) => o.id === raw.bootsStyle)
    ? (raw.bootsStyle as FarmerBootsStyle)
    : DEFAULT_CUSTOM_FARMER.bootsStyle;
  const gear = GEAR_OPTIONS.some((o) => o.id === raw.gear)
    ? (raw.gear as FarmerGearId)
    : 'none';

  return {
    skinTone,
    bodyBuild,
    hairStyle,
    hairColor,
    faceStyle,
    outfitStyle,
    outfitColor,
    hatStyle,
    bootsStyle,
    gear,
  };
}

export function createRandomCustomFarmer(includeCoolGear = false): CustomFarmerAvatar {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const gearPool = includeCoolGear ? GEAR_OPTIONS.filter((g) => g.id !== 'none') : GEAR_OPTIONS;
  return {
    skinTone: pick(Object.keys(SKIN_TONE_PALETTE) as FarmerSkinTone[]),
    bodyBuild: pick(BODY_BUILD_OPTIONS).id,
    hairStyle: pick(HAIR_STYLE_OPTIONS).id,
    hairColor: pick(Object.keys(HAIR_COLOR_PALETTE) as FarmerHairColor[]),
    faceStyle: pick(FACE_STYLE_OPTIONS).id,
    outfitStyle: pick(OUTFIT_STYLE_OPTIONS).id,
    outfitColor: pick(Object.keys(OUTFIT_COLOR_PALETTE) as FarmerOutfitColor[]),
    hatStyle: pick(HAT_STYLE_OPTIONS).id,
    bootsStyle: pick(BOOTS_STYLE_OPTIONS).id,
    gear: pick(gearPool).id,
  };
}

interface CustomFarmerPortraitProps {
  farmer?: Partial<CustomFarmerAvatar> | null;
  className?: string;
  showBackdrop?: boolean;
}

export const CustomFarmerPortrait: React.FC<CustomFarmerPortraitProps> = ({
  farmer,
  className = 'w-28 h-36',
  showBackdrop = true,
}) => {
  const cfg = sanitizeCustomFarmer(farmer);
  const skin = SKIN_TONE_PALETTE[cfg.skinTone];
  const hair = HAIR_COLOR_PALETTE[cfg.hairColor];
  const outfit = OUTFIT_COLOR_PALETTE[cfg.outfitColor];
  const boots = BOOTS_STYLE_OPTIONS.find((b) => b.id === cfg.bootsStyle) ?? BOOTS_STYLE_OPTIONS[0];

  const torsoW = cfg.bodyBuild === 'petite' ? 30 : cfg.bodyBuild === 'sturdy' ? 42 : 36;
  const torsoH = cfg.bodyBuild === 'petite' ? 34 : cfg.bodyBuild === 'sturdy' ? 39 : 37;
  const bodyScaleY = cfg.bodyBuild === 'petite' ? 0.94 : 1;
  const legSpread = cfg.bodyBuild === 'sturdy' ? 10 : cfg.bodyBuild === 'petite' ? 7 : 8.5;
  const legW = cfg.bodyBuild === 'sturdy' ? 12 : cfg.bodyBuild === 'petite' ? 9 : 10.5;
  const cx = 60;
  const headY = cfg.bodyBuild === 'petite' ? 54 : 50;
  const torsoTop = headY + 21;
  const torsoLeft = cx - torsoW / 2;
  const hipY = torsoTop + torsoH;
  const bootY = 124;

  return (
    <svg viewBox="0 0 120 154" className={className} aria-label="Custom farmer preview">
      {showBackdrop && (
        <>
          <rect x="2" y="2" width="116" height="150" rx="18" fill="#EBF6E7" stroke="#C5DCBE" strokeWidth="2" />
          <ellipse cx="60" cy="136" rx="34" ry="8.5" fill="#B7D9AA" />
          <ellipse cx="60" cy="135" rx="22" ry="5" fill="#92BD82" opacity="0.65" />
        </>
      )}

      <g transform={`translate(0, ${cfg.bodyBuild === 'petite' ? 4 : 0}) scale(1, ${bodyScaleY})`}>
        {/* Back Hair Layer */}
        {cfg.hairStyle === 'pigtails' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.4">
            <circle cx={cx - 24} cy={headY + 5} r="9.5" />
            <circle cx={cx + 24} cy={headY + 5} r="9.5" />
            <circle cx={cx - 19} cy={headY + 1} r="3" fill="#DC2626" stroke="none" />
            <circle cx={cx + 19} cy={headY + 1} r="3" fill="#DC2626" stroke="none" />
          </g>
        )}
        {cfg.hairStyle === 'ponytail' && (
          <g>
            <path
              d={`M ${cx + 15} ${headY - 2} C ${cx + 30} ${headY - 4}, ${cx + 32} ${headY + 16}, ${cx + 22} ${headY + 22} C ${cx + 16} ${headY + 17}, ${cx + 17} ${headY + 6}, ${cx + 14} ${headY + 2} Z`}
              fill={hair.base}
              stroke={hair.outline}
              strokeWidth="1.4"
            />
            <circle cx={cx + 18} cy={headY - 1} r="3.2" fill="#F59E0B" />
          </g>
        )}
        {cfg.hairStyle === 'braids' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.3">
            {[0, 8, 16].map((dy) => (
              <React.Fragment key={dy}>
                <circle cx={cx - 20} cy={headY + 5 + dy} r="5.2" />
                <circle cx={cx + 20} cy={headY + 5 + dy} r="5.2" />
              </React.Fragment>
            ))}
            <circle cx={cx - 20} cy={headY + 25} r="2.6" fill="#F59E0B" stroke="none" />
            <circle cx={cx + 20} cy={headY + 25} r="2.6" fill="#F59E0B" stroke="none" />
          </g>
        )}
        {cfg.hairStyle === 'bob' && (
          <path
            d={`M ${cx - 23} ${headY - 2} C ${cx - 25} ${headY + 18}, ${cx - 16} ${headY + 24}, ${cx - 12} ${headY + 21} L ${cx + 12} ${headY + 21} C ${cx + 16} ${headY + 24}, ${cx + 25} ${headY + 18}, ${cx + 23} ${headY - 2} Z`}
            fill={hair.base}
            stroke={hair.outline}
            strokeWidth="1.4"
          />
        )}
        {cfg.hairStyle === 'afro' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.4">
            <circle cx={cx} cy={headY - 7} r="24" />
            <circle cx={cx - 18} cy={headY - 1} r="12" />
            <circle cx={cx + 18} cy={headY - 1} r="12" />
            <circle cx={cx - 12} cy={headY - 17} r="11" />
            <circle cx={cx + 12} cy={headY - 17} r="11" />
          </g>
        )}
        {cfg.hairStyle === 'curly' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.3">
            <circle cx={cx - 19} cy={headY - 3} r="8" />
            <circle cx={cx + 19} cy={headY - 3} r="8" />
            <circle cx={cx - 16} cy={headY + 8} r="7" />
            <circle cx={cx + 16} cy={headY + 8} r="7" />
            <circle cx={cx} cy={headY - 16} r="12" />
          </g>
        )}
        {cfg.hairStyle === 'spiky' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.3" strokeLinejoin="round">
            <path
              d={`M ${cx - 20} ${headY - 4} L ${cx - 24} ${headY - 18} L ${cx - 13} ${headY - 14} L ${cx - 8} ${headY - 26} L ${cx} ${headY - 17} L ${cx + 8} ${headY - 27} L ${cx + 13} ${headY - 14} L ${cx + 24} ${headY - 18} L ${cx + 20} ${headY - 4} Z`}
            />
          </g>
        )}
        {cfg.hairStyle === 'longWavy' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.4">
            <path
              d={`M ${cx - 21} ${headY - 6} C ${cx - 28} ${headY + 6}, ${cx - 29} ${headY + 28}, ${cx - 20} ${headY + 34} C ${cx - 14} ${headY + 32}, ${cx - 13} ${headY + 22}, ${cx - 13} ${headY + 14} L ${cx + 13} ${headY + 14} C ${cx + 13} ${headY + 22}, ${cx + 14} ${headY + 32}, ${cx + 20} ${headY + 34} C ${cx + 29} ${headY + 28}, ${cx + 28} ${headY + 6}, ${cx + 21} ${headY - 6} Z`}
            />
          </g>
        )}
        {cfg.hairStyle === 'spaceBuns' && (
          <g fill={hair.base} stroke={hair.outline} strokeWidth="1.4">
            <circle cx={cx - 18} cy={headY - 17} r="8.5" />
            <circle cx={cx + 18} cy={headY - 17} r="8.5" />
            <path d={`M ${cx - 18} ${headY - 11} Q ${cx - 13} ${headY - 13} ${cx - 11} ${headY - 9}`} fill="none" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" />
            <path d={`M ${cx + 18} ${headY - 11} Q ${cx + 13} ${headY - 13} ${cx + 11} ${headY - 9}`} fill="none" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}
        {cfg.hairStyle === 'sidePart' && (
          <path
            d={`M ${cx - 21} ${headY + 6} C ${cx - 23} ${headY - 16}, ${cx - 4} ${headY - 25}, ${cx + 14} ${headY - 21} C ${cx + 23} ${headY - 17}, ${cx + 22} ${headY + 2}, ${cx + 20} ${headY + 8} Z`}
            fill={hair.base}
            stroke={hair.outline}
            strokeWidth="1.4"
          />
        )}

        {/* Legs / Pants */}
        {cfg.outfitStyle !== 'farmDress' && cfg.outfitStyle !== 'cowgirlSkirt' ? (
          <>
            <rect
              x={cx - legSpread - legW / 2}
              y={hipY - 4}
              width={legW}
              height={bootY - hipY + 8}
              rx="4"
              fill={
                cfg.outfitStyle === 'barnJacket' ||
                cfg.outfitStyle === 'ranchVest' ||
                cfg.outfitStyle === 'cowboyFringe' ||
                cfg.outfitStyle === 'sheriffDuster' ||
                cfg.outfitStyle === 'rodeoChaps' ||
                cfg.outfitStyle === 'rodeoStar' ||
                cfg.outfitStyle === 'harvestUniform' ||
                cfg.outfitStyle === 'marketApron' ||
                cfg.outfitStyle === 'shearerGear' ||
                cfg.outfitStyle === 'gardenHoodie' ||
                cfg.outfitStyle === 'fairChampion' ||
                cfg.outfitStyle === 'scarecrowPatch'
                  ? '#365880'
                  : outfit.main
              }
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <rect
              x={cx + legSpread - legW / 2}
              y={hipY - 4}
              width={legW}
              height={bootY - hipY + 8}
              rx="4"
              fill={
                cfg.outfitStyle === 'barnJacket' ||
                cfg.outfitStyle === 'ranchVest' ||
                cfg.outfitStyle === 'cowboyFringe' ||
                cfg.outfitStyle === 'sheriffDuster' ||
                cfg.outfitStyle === 'rodeoChaps' ||
                cfg.outfitStyle === 'rodeoStar' ||
                cfg.outfitStyle === 'harvestUniform' ||
                cfg.outfitStyle === 'marketApron' ||
                cfg.outfitStyle === 'shearerGear' ||
                cfg.outfitStyle === 'gardenHoodie' ||
                cfg.outfitStyle === 'fairChampion' ||
                cfg.outfitStyle === 'scarecrowPatch'
                  ? '#365880'
                  : outfit.main
              }
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Leather fringed rodeo chaps over jeans */}
            {cfg.outfitStyle === 'rodeoChaps' && (
              <g>
                <rect
                  x={cx - legSpread - legW / 2 - 1}
                  y={hipY}
                  width={legW + 1}
                  height={bootY - hipY + 2}
                  rx="3"
                  fill="#B46831"
                  stroke="#5C3317"
                  strokeWidth="1.2"
                />
                <rect
                  x={cx + legSpread - legW / 2}
                  y={hipY}
                  width={legW + 1}
                  height={bootY - hipY + 2}
                  rx="3"
                  fill="#B46831"
                  stroke="#5C3317"
                  strokeWidth="1.2"
                />
                {/* Outer western fringe ticks */}
                <path
                  d={`M ${cx - legSpread - legW / 2 - 2.5} ${hipY + 4} L ${cx - legSpread - legW / 2 - 0.5} ${hipY + 5} M ${cx - legSpread - legW / 2 - 2.5} ${hipY + 10} L ${cx - legSpread - legW / 2 - 0.5} ${hipY + 11} M ${cx - legSpread - legW / 2 - 2.5} ${hipY + 16} L ${cx - legSpread - legW / 2 - 0.5} ${hipY + 17}`}
                  stroke="#92400E"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${cx + legSpread + legW / 2 + 2.5} ${hipY + 4} L ${cx + legSpread + legW / 2 + 0.5} ${hipY + 5} M ${cx + legSpread + legW / 2 + 2.5} ${hipY + 10} L ${cx + legSpread + legW / 2 + 0.5} ${hipY + 11} M ${cx + legSpread + legW / 2 + 2.5} ${hipY + 16} L ${cx + legSpread + legW / 2 + 0.5} ${hipY + 17}`}
                  stroke="#92400E"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            )}
          </>
        ) : (
          <>
            <rect
              x={cx - legSpread - legW / 2 + 1}
              y={hipY + 2}
              width={legW - 2}
              height={bootY - hipY + 2}
              rx="3.5"
              fill={skin.base}
              stroke="#2B241A"
              strokeWidth="1.3"
            />
            <rect
              x={cx + legSpread - legW / 2 + 1}
              y={hipY + 2}
              width={legW - 2}
              height={bootY - hipY + 2}
              rx="3.5"
              fill={skin.base}
              stroke="#2B241A"
              strokeWidth="1.3"
            />
          </>
        )}

        {/* Boots */}
        {[-1, 1].map((side) => {
          const bx = cx + side * legSpread;
          const isWesternBoot =
            cfg.bootsStyle === 'cowboyBoots' ||
            cfg.bootsStyle === 'pinkCowboyBoots' ||
            cfg.bootsStyle === 'blackCowboyBoots' ||
            cfg.bootsStyle === 'goldSpurs';
          const isSneaker = cfg.bootsStyle === 'farmSneakers';
          return (
            <g key={side}>
              <rect
                x={bx - legW / 2 - 1}
                y={isSneaker ? bootY + 2 : bootY - 4}
                width={legW + 2}
                height={isSneaker ? 8 : 13}
                rx="3"
                fill={boots.color}
                stroke="#2B241A"
                strokeWidth="1.4"
              />
              {/* Boot cuff / detail */}
              <rect
                x={bx - legW / 2 - 1}
                y={isSneaker ? bootY + 7 : bootY - 4}
                width={legW + 2}
                height="3.5"
                rx="1.5"
                fill={boots.trim}
              />
              {/* Boot toe */}
              <ellipse
                cx={bx + side * 2.5}
                cy={bootY + 10}
                rx={legW * 0.68}
                ry="4.2"
                fill={isSneaker ? '#FFFFFF' : boots.color}
                stroke="#2B241A"
                strokeWidth="1.4"
              />
              {isWesternBoot && (
                <>
                  <path
                    d={`M ${bx - 2.5} ${bootY + 2} L ${bx} ${bootY + 4.8} L ${bx + 2.5} ${bootY + 2}`}
                    fill="none"
                    stroke={boots.trim}
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <circle cx={bx} cy={bootY + 0.5} r="1.1" fill={boots.trim} />
                  {cfg.bootsStyle === 'goldSpurs' && (
                    <circle
                      cx={bx - side * (legW / 2 + 2.2)}
                      cy={bootY + 8.5}
                      r="2.2"
                      fill="#FACC15"
                      stroke="#78350F"
                      strokeWidth="0.9"
                    />
                  )}
                </>
              )}
              {isSneaker && (
                <path
                  d={`M ${bx - 2} ${bootY + 4} H ${bx + 2}`}
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              )}
              {cfg.bootsStyle === 'workBoots' && (
                <path
                  d={`M ${bx - 2} ${bootY + 2} H ${bx + 2} M ${bx - 2} ${bootY + 5} H ${bx + 2}`}
                  stroke="#FBF7EE"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}

        {/* Arms & Sleeves */}
        {[-1, 1].map((side) => {
          const ax = side === -1 ? torsoLeft - 6 : torsoLeft + torsoW - 2;
          const sleeveFill =
            cfg.outfitStyle === 'barnJacket' ||
            cfg.outfitStyle === 'cowboyFringe' ||
            cfg.outfitStyle === 'sheriffDuster' ||
            cfg.outfitStyle === 'harvestUniform' ||
            cfg.outfitStyle === 'mechanicGear' ||
            cfg.outfitStyle === 'vetScrubs' ||
            cfg.outfitStyle === 'beeKeeper' ||
            cfg.outfitStyle === 'gardenHoodie' ||
            cfg.outfitStyle === 'barnRaincoat' ||
            cfg.outfitStyle === 'fairChampion' ||
            cfg.outfitStyle === 'scarecrowPatch' ||
            cfg.outfitStyle === 'rodeoStar'
              ? outfit.main
              : cfg.outfitStyle === 'plaidOveralls' ||
                cfg.outfitStyle === 'rodeoChaps' ||
                cfg.outfitStyle === 'shearerGear'
              ? '#DC2626'
              : outfit.shirt;
          return (
            <g key={side}>
              <rect
                x={ax}
                y={torsoTop + 3}
                width="9.5"
                height="24"
                rx="4.8"
                fill={sleeveFill}
                stroke="#2B241A"
                strokeWidth="1.4"
              />
              {(cfg.outfitStyle === 'plaidOveralls' || cfg.outfitStyle === 'rodeoChaps') && (
                <path
                  d={`M ${ax + 1} ${torsoTop + 10} H ${ax + 8.5} M ${ax + 1} ${torsoTop + 17} H ${ax + 8.5}`}
                  stroke="#7F1D1D"
                  strokeWidth="1.3"
                />
              )}
              {(cfg.outfitStyle === 'cowboyFringe' || cfg.outfitStyle === 'rodeoStar') && (
                <path
                  d={`M ${ax + 1} ${torsoTop + 21} H ${ax + 8.5}`}
                  stroke={outfit.accent}
                  strokeWidth="2"
                />
              )}
              <circle
                cx={ax + 4.75}
                cy={torsoTop + 28}
                r="4.6"
                fill={cfg.outfitStyle === 'beeKeeper' ? '#FEF3C7' : skin.base}
                stroke="#2B241A"
                strokeWidth="1.3"
              />
            </g>
          );
        })}

        {/* Torso & Outfit */}
        {cfg.outfitStyle === 'farmDress' ? (
          <g>
            {/* Inner shirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH * 0.52}
              rx="8"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Flared farm apron dress */}
            <path
              d={`M ${torsoLeft + 3} ${torsoTop + 8} L ${torsoLeft + torsoW - 3} ${torsoTop + 8} L ${torsoLeft + torsoW + 9} ${hipY + 11} Q ${cx} ${hipY + 16} ${torsoLeft - 9} ${hipY + 11} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Cozy white apron bib */}
            <path
              d={`M ${cx - torsoW * 0.28} ${torsoTop + 18} H ${cx + torsoW * 0.28} L ${cx + torsoW * 0.36} ${hipY + 9} Q ${cx} ${hipY + 12} ${cx - torsoW * 0.36} ${hipY + 9} Z`}
              fill="#FFFDF7"
              stroke={outfit.dark}
              strokeWidth="1.1"
            />
            {/* Shoulder straps */}
            <rect x={cx - torsoW * 0.28} y={torsoTop + 1} width="4.5" height="14" rx="2" fill={outfit.main} stroke="#2B241A" strokeWidth="1.1" />
            <rect x={cx + torsoW * 0.28 - 4.5} y={torsoTop + 1} width="4.5" height="14" rx="2" fill={outfit.main} stroke="#2B241A" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'cowgirlSkirt' ? (
          <g>
            {/* Western snap blouse */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH * 0.68}
              rx="7"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Western yoke V trim */}
            <path
              d={`M ${torsoLeft + 2} ${torsoTop + 9} L ${cx} ${torsoTop + 15} L ${torsoLeft + torsoW - 2} ${torsoTop + 9}`}
              fill="none"
              stroke={outfit.main}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Red neckerchief bandana */}
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 10.5} L ${cx + 8} ${torsoTop + 1} Z`} fill="#DC2626" />
            {/* Ruffled cowgirl skirt */}
            <path
              d={`M ${torsoLeft + 1} ${torsoTop + torsoH * 0.56} L ${torsoLeft + torsoW - 1} ${torsoTop + torsoH * 0.56} L ${torsoLeft + torsoW + 10} ${hipY + 9} Q ${cx} ${hipY + 14} ${torsoLeft - 10} ${hipY + 9} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Skirt western fringe hem */}
            <path
              d={`M ${torsoLeft - 8} ${hipY + 7} Q ${cx} ${hipY + 11.5} ${torsoLeft + torsoW + 8} ${hipY + 7}`}
              fill="none"
              stroke={outfit.accent}
              strokeWidth="2.2"
              strokeDasharray="3 2.5"
              strokeLinecap="round"
            />
            {/* Western belt & gold buckle */}
            <rect x={torsoLeft} y={torsoTop + torsoH * 0.52} width={torsoW} height="4.8" fill="#5C3317" />
            <rect x={cx - 4.2} y={torsoTop + torsoH * 0.52 - 1} width="8.4" height="6.6" rx="1.8" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
          </g>
        ) : cfg.outfitStyle === 'cowboyFringe' ? (
          <g>
            {/* Western fringe shirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Embroidered cream shoulder yoke */}
            <path
              d={`M ${torsoLeft + 1} ${torsoTop + 1} H ${torsoLeft + torsoW - 1} V ${torsoTop + 11} L ${cx} ${torsoTop + 16} L ${torsoLeft + 1} ${torsoTop + 11} Z`}
              fill={outfit.shirt}
              stroke={outfit.dark}
              strokeWidth="1.1"
            />
            {/* Playful chest fringe tassels */}
            {[-12, -8, -4, 0, 4, 8, 12].map((dx) => (
              <line
                key={dx}
                x1={cx + dx}
                y1={torsoTop + 13 + (12 - Math.abs(dx)) * 0.25}
                x2={cx + dx}
                y2={torsoTop + 19 + (12 - Math.abs(dx)) * 0.25}
                stroke={outfit.accent}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ))}
            {/* Bandana */}
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 9.5} L ${cx + 8} ${torsoTop + 1} Z`} fill="#DC2626" />
            {/* Western belt & gold star buckle */}
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="5" fill="#5C3317" />
            <rect x={cx - 4.8} y={torsoTop + torsoH - 7} width="9.6" height="7" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'sheriffDuster' ? (
          <g>
            {/* Inner cream shirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Western sheriff coat / duster lapels */}
            <path
              d={`M ${torsoLeft - 1} ${torsoTop + 1} H ${cx - 3.5} L ${cx - 2.5} ${hipY + 6} H ${torsoLeft - 2} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path
              d={`M ${cx + 3.5} ${torsoTop + 1} H ${torsoLeft + torsoW + 1} L ${torsoLeft + torsoW + 2} ${hipY + 6} H ${cx + 2.5} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Red bandana */}
            <path d={`M ${cx - 7.5} ${torsoTop + 1} L ${cx} ${torsoTop + 10} L ${cx + 7.5} ${torsoTop + 1} Z`} fill="#DC2626" />
            {/* Shiny gold Sheriff Star Badge */}
            <polygon
              points={`${cx + 9.5},${torsoTop + 10} ${cx + 10.9},${torsoTop + 13} ${cx + 14},${torsoTop + 13.4} ${cx + 11.7},${torsoTop + 15.5} ${cx + 12.3},${torsoTop + 18.6} ${cx + 9.5},${torsoTop + 17} ${cx + 6.7},${torsoTop + 18.6} ${cx + 7.3},${torsoTop + 15.5} ${cx + 5},${torsoTop + 13.4} ${cx + 8.1},${torsoTop + 13}`}
              fill="#FACC15"
              stroke="#92400E"
              strokeWidth="0.9"
            />
            {/* Belt */}
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="5" fill="#5C3317" />
            <rect x={cx - 4.5} y={torsoTop + torsoH - 7} width="9" height="7" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'rodeoChaps' ? (
          <g>
            {/* Red western plaid shirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill="#DC2626"
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <g stroke="#7F1D1D" strokeWidth="1.2" opacity="0.65">
              <line x1={torsoLeft + 2} y1={torsoTop + 9} x2={torsoLeft + torsoW - 2} y2={torsoTop + 9} />
              <line x1={torsoLeft + 2} y1={torsoTop + 17} x2={torsoLeft + torsoW - 2} y2={torsoTop + 17} />
              <line x1={cx - 7} y1={torsoTop + 2} x2={cx - 7} y2={torsoTop + torsoH - 5} />
              <line x1={cx + 7} y1={torsoTop + 2} x2={cx + 7} y2={torsoTop + torsoH - 5} />
            </g>
            {/* Tan leather vest trim */}
            <path d={`M ${torsoLeft} ${torsoTop + 1} H ${cx - 4} L ${cx - 3} ${torsoTop + torsoH - 6} H ${torsoLeft} Z`} fill="#B46831" stroke="#5C3317" strokeWidth="1.1" />
            <path d={`M ${cx + 4} ${torsoTop + 1} H ${torsoLeft + torsoW} V ${torsoTop + torsoH - 6} H ${cx + 3} Z`} fill="#B46831" stroke="#5C3317" strokeWidth="1.1" />
            {/* Champion belt & buckle */}
            <rect x={torsoLeft} y={torsoTop + torsoH - 6.5} width={torsoW} height="5.5" fill="#5C3317" />
            <ellipse cx={cx} cy={torsoTop + torsoH - 3.8} rx="5.5" ry="3.8" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'barnJacket' ? (
          <g>
            <rect
              x={torsoLeft - 1}
              y={torsoTop}
              width={torsoW + 2}
              height={torsoH + 3}
              rx="8"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.5"
            />
            {/* Cozy scarf collar */}
            <path
              d={`M ${cx - 11} ${torsoTop + 1} Q ${cx} ${torsoTop + 9} ${cx + 11} ${torsoTop + 1}`}
              fill="none"
              stroke={outfit.accent}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <line x1={cx} y1={torsoTop + 8} x2={cx} y2={torsoTop + torsoH + 2} stroke={outfit.dark} strokeWidth="1.6" />
            <circle cx={cx + 3.5} cy={torsoTop + 15} r="1.6" fill="#FDE68A" />
            <circle cx={cx + 3.5} cy={torsoTop + 23} r="1.6" fill="#FDE68A" />
            <circle cx={cx + 3.5} cy={torsoTop + 31} r="1.6" fill="#FDE68A" />
          </g>
        ) : cfg.outfitStyle === 'ranchVest' ? (
          <g>
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Western vest panels */}
            <path
              d={`M ${torsoLeft} ${torsoTop + 1} H ${cx - 3} L ${cx - 2} ${torsoTop + torsoH - 5} H ${torsoLeft} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.3"
            />
            <path
              d={`M ${cx + 3} ${torsoTop + 1} H ${torsoLeft + torsoW} V ${torsoTop + torsoH - 5} H ${cx + 2} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.3"
            />
            {/* Kerchief */}
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 11} L ${cx + 8} ${torsoTop + 1} Z`} fill="#DC2626" />
            {/* Belt & rodeo buckle */}
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="5" fill="#5C3317" />
            <rect x={cx - 4.5} y={torsoTop + torsoH - 7} width="9" height="7" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'harvestUniform' ? (
          <g>
            {/* Crisp field crew uniform shirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Collar */}
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 8} L ${cx + 8} ${torsoTop + 1}`} fill={outfit.shirt} stroke="#2B241A" strokeWidth="1" />
            {/* Shoulder epaulet tabs */}
            <rect x={torsoLeft + 2} y={torsoTop + 1} width="8" height="3.2" rx="1.2" fill={outfit.accent} />
            <rect x={torsoLeft + torsoW - 10} y={torsoTop + 1} width="8" height="3.2" rx="1.2" fill={outfit.accent} />
            {/* Chest pocket & farm leaf badge */}
            <rect x={cx + 3} y={torsoTop + 11} width="9" height="8" rx="1.5" fill={outfit.dark} stroke="#2B241A" strokeWidth="0.9" />
            <circle cx={cx - 7} cy={torsoTop + 14} r="3.4" fill={outfit.accent} stroke="#78350F" strokeWidth="0.9" />
            {/* Utility belt */}
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="4.8" fill="#5C3317" />
            <rect x={cx - 3.5} y={torsoTop + torsoH - 6.8} width="7" height="6.2" rx="1.2" fill="#FACC15" stroke="#78350F" strokeWidth="0.9" />
          </g>
        ) : cfg.outfitStyle === 'mechanicGear' ? (
          <g>
            {/* Mechanic utility coveralls */}
            <rect
              x={torsoLeft - 0.5}
              y={torsoTop}
              width={torsoW + 1}
              height={torsoH + 1}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Center zipper */}
            <line x1={cx} y1={torsoTop + 4} x2={cx} y2={torsoTop + torsoH} stroke="#94A3B8" strokeWidth="1.8" />
            {/* Hi-vis reflective safety stripes */}
            <rect x={torsoLeft + 1} y={torsoTop + 16} width={torsoW - 2} height="3.5" fill="#FACC15" opacity="0.9" />
            <rect x={torsoLeft + 1} y={torsoTop + 21} width={torsoW - 2} height="1.8" fill="#FEF08A" opacity="0.9" />
            {/* Name patch */}
            <rect x={cx - 12} y={torsoTop + 7} width="9" height="5" rx="1" fill="#F8FAFC" stroke="#475569" strokeWidth="0.8" />
            <rect x={cx + 3} y={torsoTop + 7} width="8" height="6" rx="1" fill={outfit.dark} />
          </g>
        ) : cfg.outfitStyle === 'vetScrubs' ? (
          <g>
            {/* Cozy vet clinic V-neck scrubs */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* V-neck */}
            <path d={`M ${cx - 7} ${torsoTop + 1} L ${cx} ${torsoTop + 11} L ${cx + 7} ${torsoTop + 1} Z`} fill={outfit.shirt} stroke={outfit.dark} strokeWidth="1" />
            {/* Medical heart cross badge */}
            <circle cx={cx + 7.5} cy={torsoTop + 13} r="4.2" fill="#FFFFFF" stroke={outfit.dark} strokeWidth="0.9" />
            <path d={`M ${cx + 7.5} ${torsoTop + 10.6} V ${torsoTop + 15.4} M ${cx + 5.1} ${torsoTop + 13} H ${cx + 9.9}`} stroke="#DC2626" strokeWidth="1.6" strokeLinecap="round" />
            {/* Lower pocket with pen */}
            <rect x={cx - 11} y={torsoTop + 20} width="10" height="8" rx="1.5" fill={outfit.dark} opacity="0.7" />
            <line x1={cx - 9} y1={torsoTop + 17} x2={cx - 9} y2={torsoTop + 22} stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        ) : cfg.outfitStyle === 'irrigationGear' ? (
          <g>
            {/* Waterproof shirt + rain-bib overalls */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="8"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path
              d={`M ${torsoLeft + 4} ${torsoTop + 10} H ${torsoLeft + torsoW - 4} L ${torsoLeft + torsoW} ${torsoTop + 21} V ${hipY} H ${torsoLeft} V ${torsoTop + 21} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x={torsoLeft + 5} y={torsoTop} width="5" height="13" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1.2" />
            <rect x={torsoLeft + torsoW - 10} y={torsoTop} width="5" height="13" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1.2" />
            {/* Aqua droplet emblem & waterproof reflective band */}
            <rect x={torsoLeft + 1} y={torsoTop + 25} width={torsoW - 2} height="3.2" fill="#BAE6FD" />
            <circle cx={cx} cy={torsoTop + 17} r="3.4" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
          </g>
        ) : cfg.outfitStyle === 'marketApron' ? (
          <g>
            {/* Market farm-stand striped shirt & canvas apron */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {/* Crisp shop apron */}
            <path
              d={`M ${torsoLeft + 4} ${torsoTop + 8} H ${torsoLeft + torsoW - 4} L ${torsoLeft + torsoW + 1} ${hipY + 3} H ${torsoLeft - 1} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x={torsoLeft + 6} y={torsoTop + 1} width="3.5" height="9" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1" />
            <rect x={torsoLeft + torsoW - 9.5} y={torsoTop + 1} width="3.5" height="9" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1" />
            {/* Coin / order pad pocket */}
            <rect x={cx - 8} y={torsoTop + 18} width="16" height="9" rx="2" fill="#FFFBEB" stroke={outfit.dark} strokeWidth="1.1" />
            <circle cx={cx} cy={torsoTop + 22.5} r="2.2" fill="#FACC15" stroke="#B45309" strokeWidth="0.8" />
          </g>
        ) : cfg.outfitStyle === 'shearerGear' ? (
          <g>
            {/* Red flannel + rugged quilted ranch work vest */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill="#DC2626"
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <g stroke="#7F1D1D" strokeWidth="1.2" opacity="0.65">
              <line x1={torsoLeft + 2} y1={torsoTop + 9} x2={torsoLeft + torsoW - 2} y2={torsoTop + 9} />
              <line x1={torsoLeft + 2} y1={torsoTop + 17} x2={torsoLeft + torsoW - 2} y2={torsoTop + 17} />
            </g>
            <path d={`M ${torsoLeft} ${torsoTop + 1} H ${cx - 2.5} L ${cx - 2} ${torsoTop + torsoH - 5} H ${torsoLeft} Z`} fill={outfit.main} stroke="#2B241A" strokeWidth="1.3" />
            <path d={`M ${cx + 2.5} ${torsoTop + 1} H ${torsoLeft + torsoW} V ${torsoTop + torsoH - 5} H ${cx + 2} Z`} fill={outfit.main} stroke="#2B241A" strokeWidth="1.3" />
            <line x1={torsoLeft + 2} y1={torsoTop + 12} x2={cx - 4} y2={torsoTop + 12} stroke={outfit.dark} strokeWidth="1.2" />
            <line x1={cx + 4} y1={torsoTop + 12} x2={torsoLeft + torsoW - 2} y2={torsoTop + 12} stroke={outfit.dark} strokeWidth="1.2" />
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="5" fill="#5C3317" />
            <rect x={cx - 4.5} y={torsoTop + torsoH - 7} width="9" height="7" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          </g>
        ) : cfg.outfitStyle === 'beeKeeper' ? (
          <g>
            {/* Protective beekeeper zip suit with honeybee patch */}
            <rect
              x={torsoLeft - 0.5}
              y={torsoTop}
              width={torsoW + 1}
              height={torsoH + 1}
              rx="8"
              fill="#FFFBEB"
              stroke="#78350F"
              strokeWidth="1.4"
            />
            <line x1={cx} y1={torsoTop + 3} x2={cx} y2={torsoTop + torsoH} stroke="#D97706" strokeWidth="1.6" />
            <rect x={torsoLeft + 2} y={torsoTop + 1} width={torsoW - 4} height="5" rx="2" fill={outfit.main} />
            <ellipse cx={cx + 7.5} cy={torsoTop + 14} rx="4.5" ry="3.2" fill="#FACC15" stroke="#451A03" strokeWidth="1" />
            <line x1={cx + 6.5} y1={torsoTop + 11.2} x2={cx + 6.5} y2={torsoTop + 16.8} stroke="#451A03" strokeWidth="1.3" />
            <line x1={cx + 9} y1={torsoTop + 11.4} x2={cx + 9} y2={torsoTop + 16.6} stroke="#451A03" strokeWidth="1.3" />
            <rect x={torsoLeft} y={torsoTop + torsoH - 5.5} width={torsoW} height="4.5" fill={outfit.main} />
          </g>
        ) : cfg.outfitStyle === 'gardenHoodie' ? (
          <g>
            {/* Cozy garden zip hoodie with kangaroo pocket & sprout crest */}
            <rect
              x={torsoLeft - 0.5}
              y={torsoTop}
              width={torsoW + 1}
              height={torsoH + 1}
              rx="8"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path d={`M ${cx - 10} ${torsoTop + 1} Q ${cx} ${torsoTop + 9} ${cx + 10} ${torsoTop + 1}`} fill="none" stroke={outfit.shirt} strokeWidth="3.5" strokeLinecap="round" />
            <line x1={cx - 4} y1={torsoTop + 5} x2={cx - 4} y2={torsoTop + 14} stroke={outfit.shirt} strokeWidth="1.5" strokeLinecap="round" />
            <line x1={cx + 4} y1={torsoTop + 5} x2={cx + 4} y2={torsoTop + 14} stroke={outfit.shirt} strokeWidth="1.5" strokeLinecap="round" />
            <path d={`M ${torsoLeft + 4} ${torsoTop + 21} H ${torsoLeft + torsoW - 4} L ${torsoLeft + torsoW - 2} ${torsoTop + torsoH - 3} H ${torsoLeft + 2} Z`} fill={outfit.dark} stroke="#2B241A" strokeWidth="1" />
            <circle cx={cx + 8} cy={torsoTop + 12} r="3.4" fill={outfit.accent} />
          </g>
        ) : cfg.outfitStyle === 'barnRaincoat' ? (
          <g>
            {/* Bright waterproof barn slicker with snap buttons */}
            <path
              d={`M ${torsoLeft} ${torsoTop + 1} H ${torsoLeft + torsoW} L ${torsoLeft + torsoW + 4} ${hipY + 7} Q ${cx} ${hipY + 10} ${torsoLeft - 4} ${hipY + 7} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 8} L ${cx + 8} ${torsoTop + 1}`} fill={outfit.dark} stroke="#2B241A" strokeWidth="1" />
            <line x1={cx} y1={torsoTop + 7} x2={cx} y2={hipY + 7} stroke={outfit.dark} strokeWidth="1.4" />
            <circle cx={cx} cy={torsoTop + 14} r="1.8" fill={outfit.accent} />
            <circle cx={cx} cy={torsoTop + 22} r="1.8" fill={outfit.accent} />
            <circle cx={cx} cy={torsoTop + 30} r="1.8" fill={outfit.accent} />
          </g>
        ) : cfg.outfitStyle === 'fairChampion' ? (
          <g>
            {/* County Fair Prize Jacket with gold ribbon sash */}
            <rect
              x={torsoLeft - 0.5}
              y={torsoTop}
              width={torsoW + 1}
              height={torsoH + 1}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path d={`M ${torsoLeft + 2} ${torsoTop + 2} L ${torsoLeft + torsoW - 3} ${hipY - 3} L ${torsoLeft + torsoW - 7} ${hipY - 1} L ${torsoLeft + 1} ${torsoTop + 7} Z`} fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
            <circle cx={cx + 8} cy={torsoTop + 11} r="4.5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1" />
            <circle cx={cx + 8} cy={torsoTop + 11} r="2.1" fill="#FDE047" />
          </g>
        ) : cfg.outfitStyle === 'scarecrowPatch' ? (
          <g>
            {/* Cozy patchwork harvest coat with straw trim */}
            <rect
              x={torsoLeft - 0.5}
              y={torsoTop}
              width={torsoW + 1}
              height={torsoH + 2}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <rect x={torsoLeft + 3} y={torsoTop + 12} width="10" height="9" rx="1.5" fill={outfit.accent} stroke="#5C3317" strokeWidth="1" />
            <rect x={cx + 3} y={torsoTop + 20} width="9" height="8" rx="1.5" fill={outfit.shirt} stroke="#5C3317" strokeWidth="1" />
            <path d={`M ${cx - 8} ${torsoTop + 1} L ${cx} ${torsoTop + 8} L ${cx + 8} ${torsoTop + 1}`} fill="#F59E0B" stroke="#78350F" strokeWidth="1" />
            <rect x={torsoLeft} y={torsoTop + torsoH - 5} width={torsoW} height="4.5" fill="#78350F" />
          </g>
        ) : cfg.outfitStyle === 'rodeoStar' ? (
          <g>
            {/* Championship Rodeo jacket with gold star yokes */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="7"
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path d={`M ${torsoLeft + 1} ${torsoTop + 1} H ${torsoLeft + torsoW - 1} V ${torsoTop + 10} L ${cx} ${torsoTop + 15} L ${torsoLeft + 1} ${torsoTop + 10} Z`} fill={outfit.accent} stroke="#78350F" strokeWidth="1" />
            <polygon
              points={`${cx},${torsoTop + 3.5} ${cx + 1.4},${torsoTop + 6.5} ${cx + 4.5},${torsoTop + 6.9} ${cx + 2.2},${torsoTop + 9} ${cx + 2.8},${torsoTop + 12} ${cx},${torsoTop + 10.4} ${cx - 2.8},${torsoTop + 12} ${cx - 2.2},${torsoTop + 9} ${cx - 4.5},${torsoTop + 6.9} ${cx - 1.4},${torsoTop + 6.5}`}
              fill="#FFFFFF"
              stroke="#92400E"
              strokeWidth="0.7"
            />
            <rect x={torsoLeft} y={torsoTop + torsoH - 6} width={torsoW} height="5" fill="#5C3317" />
            <ellipse cx={cx} cy={torsoTop + torsoH - 3.5} rx="5.5" ry="3.8" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
          </g>
        ) : (
          /* Overalls & Plaid Overalls */
          <g>
            {/* Undershirt */}
            <rect
              x={torsoLeft}
              y={torsoTop}
              width={torsoW}
              height={torsoH}
              rx="8"
              fill={cfg.outfitStyle === 'plaidOveralls' ? '#DC2626' : outfit.shirt}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            {cfg.outfitStyle === 'plaidOveralls' && (
              <g stroke="#7F1D1D" strokeWidth="1.3" opacity="0.65">
                <line x1={torsoLeft + 2} y1={torsoTop + 8} x2={torsoLeft + torsoW - 2} y2={torsoTop + 8} />
                <line x1={torsoLeft + 2} y1={torsoTop + 15} x2={torsoLeft + torsoW - 2} y2={torsoTop + 15} />
                <line x1={cx - 8} y1={torsoTop + 1} x2={cx - 8} y2={torsoTop + 20} />
                <line x1={cx + 8} y1={torsoTop + 1} x2={cx + 8} y2={torsoTop + 20} />
              </g>
            )}
            {/* Overalls bib & waist */}
            <path
              d={`M ${torsoLeft + 5} ${torsoTop + 11} H ${torsoLeft + torsoW - 5} L ${torsoLeft + torsoW} ${torsoTop + 22} V ${hipY} H ${torsoLeft} V ${torsoTop + 22} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Straps */}
            <rect x={torsoLeft + 6} y={torsoTop} width="5" height="14" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1.2" />
            <rect x={torsoLeft + torsoW - 11} y={torsoTop} width="5" height="14" rx="1.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1.2" />
            {/* Brass buttons */}
            <circle cx={torsoLeft + 8.5} cy={torsoTop + 13} r="2" fill={outfit.accent} stroke="#78350F" strokeWidth="0.8" />
            <circle cx={torsoLeft + torsoW - 8.5} cy={torsoTop + 13} r="2" fill={outfit.accent} stroke="#78350F" strokeWidth="0.8" />
            {/* Front pocket */}
            <rect
              x={cx - 7.5}
              y={torsoTop + 18}
              width="15"
              height="9.5"
              rx="2.5"
              fill={outfit.dark}
              opacity="0.7"
            />
          </g>
        )}

        {/* Neck */}
        <rect x={cx - 5.5} y={headY + 14} width="11" height="9" rx="3" fill={skin.shade} />

        {/* Ears */}
        <circle cx={cx - 19} cy={headY + 2} r="4.5" fill={skin.base} stroke="#2B241A" strokeWidth="1.3" />
        <circle cx={cx + 19} cy={headY + 2} r="4.5" fill={skin.base} stroke="#2B241A" strokeWidth="1.3" />

        {/* Head */}
        <ellipse cx={cx} cy={headY} rx="19" ry="19.5" fill={skin.base} stroke="#2B241A" strokeWidth="1.5" />

        {/* Face Expression */}
        {/* Eyes */}
        {cfg.faceStyle === 'wink' ? (
          <>
            <circle cx={cx - 7} cy={headY - 1} r="2.3" fill="#2B241A" />
            <circle cx={cx - 7.7} cy={headY - 1.8} r="0.75" fill="#FFFFFF" />
            <path
              d={`M ${cx + 4} ${headY - 1} Q ${cx + 7.2} ${headY - 4} ${cx + 10.2} ${headY - 1}`}
              fill="none"
              stroke="#2B241A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : cfg.faceStyle === 'blushSmile' ? (
          <>
            <path
              d={`M ${cx - 10.2} ${headY - 0.5} Q ${cx - 7} ${headY - 4.2} ${cx - 3.8} ${headY - 0.5}`}
              fill="none"
              stroke="#2B241A"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d={`M ${cx + 3.8} ${headY - 0.5} Q ${cx + 7} ${headY - 4.2} ${cx + 10.2} ${headY - 0.5}`}
              fill="none"
              stroke="#2B241A"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </>
        ) : cfg.faceStyle === 'starry' ? (
          <>
            {[-7, 7].map((dx) => (
              <g key={dx}>
                <circle cx={cx + dx} cy={headY - 1} r="3.4" fill="#1E1B18" />
                <polygon
                  points={`${cx + dx},${headY - 3.4} ${cx + dx + 0.8},${headY - 1.4} ${cx + dx + 2.8},${headY - 1.2} ${cx + dx + 1.2},${headY + 0.1} ${cx + dx + 1.7},${headY + 2} ${cx + dx},${headY + 0.9} ${cx + dx - 1.7},${headY + 2} ${cx + dx - 1.2},${headY + 0.1} ${cx + dx - 2.8},${headY - 1.2} ${cx + dx - 0.8},${headY - 1.4}`}
                  fill="#FDE047"
                />
              </g>
            ))}
          </>
        ) : (
          <>
            <circle cx={cx - 7} cy={headY - 1} r="2.3" fill="#2B241A" />
            <circle cx={cx + 7} cy={headY - 1} r="2.3" fill="#2B241A" />
            <circle cx={cx - 7.7} cy={headY - 1.8} r="0.75" fill="#FFFFFF" />
            <circle cx={cx + 6.3} cy={headY - 1.8} r="0.75" fill="#FFFFFF" />
          </>
        )}

        {/* Cheeks / Freckles */}
        <ellipse
          cx={cx - 11.5}
          cy={headY + 4.5}
          rx={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 4.4 : 3.2}
          ry={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 2.7 : 1.9}
          fill={skin.blush}
          opacity={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 0.72 : 0.42}
        />
        <ellipse
          cx={cx + 11.5}
          cy={headY + 4.5}
          rx={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 4.4 : 3.2}
          ry={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 2.7 : 1.9}
          fill={skin.blush}
          opacity={cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 0.72 : 0.42}
        />

        {cfg.faceStyle === 'freckles' && (
          <g fill="#9A5B32" opacity="0.75">
            <circle cx={cx - 10} cy={headY + 3.5} r="0.9" />
            <circle cx={cx - 12.5} cy={headY + 5} r="0.85" />
            <circle cx={cx - 8} cy={headY + 5.2} r="0.85" />
            <circle cx={cx + 10} cy={headY + 3.5} r="0.9" />
            <circle cx={cx + 12.5} cy={headY + 5} r="0.85" />
            <circle cx={cx + 8} cy={headY + 5.2} r="0.85" />
          </g>
        )}

        {/* Glasses / Sunglasses */}
        {cfg.faceStyle === 'glasses' && (
          <g fill="rgba(255,255,255,0.22)" stroke="#5C3317" strokeWidth="1.6">
            <circle cx={cx - 7} cy={headY - 1} r="5.5" />
            <circle cx={cx + 7} cy={headY - 1} r="5.5" />
            <line x1={cx - 1.5} y1={headY - 1} x2={cx + 1.5} y2={headY - 1} />
          </g>
        )}
        {cfg.faceStyle === 'sunglasses' && (
          <g>
            <rect x={cx - 15} y={headY - 5.5} width="12.5" height="8.5" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
            <rect x={cx + 2.5} y={headY - 5.5} width="12.5" height="8.5" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
            <line x1={cx - 2.5} y1={headY - 2.5} x2={cx + 2.5} y2={headY - 2.5} stroke="#0F172A" strokeWidth="1.8" />
            <line x1={cx - 12.5} y1={headY - 3.5} x2={cx - 9} y2={headY + 0.5} stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
            <line x1={cx + 5} y1={headY - 3.5} x2={cx + 8.5} y2={headY + 0.5} stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}

        {/* Mouth & Optional Mustache */}
        {cfg.faceStyle === 'mustache' && (
          <path
            d={`M ${cx} ${headY + 5.5} C ${cx - 3.5} ${headY + 2}, ${cx - 10} ${headY + 3}, ${cx - 10.5} ${headY + 6.8} C ${cx - 6.5} ${headY + 8}, ${cx - 2} ${headY + 7.2}, ${cx} ${headY + 6.4} C ${cx + 2} ${headY + 7.2}, ${cx + 6.5} ${headY + 8}, ${cx + 10.5} ${headY + 6.8} C ${cx + 10} ${headY + 3}, ${cx + 3.5} ${headY + 2}, ${cx} ${headY + 5.5} Z`}
            fill={hair.base}
            stroke={hair.outline}
            strokeWidth="1"
          />
        )}
        {cfg.faceStyle === 'cheerful' ? (
          <path
            d={`M ${cx - 6.5} ${headY + 6.5} Q ${cx} ${headY + 14.5} ${cx + 6.5} ${headY + 6.5} Z`}
            fill="#B91C1C"
            stroke="#2B241A"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d={`M ${cx - 6} ${headY + (cfg.faceStyle === 'mustache' ? 9.5 : 7)} Q ${cx} ${headY + (cfg.faceStyle === 'mustache' ? 13 : 12.5)} ${cx + 6} ${headY + (cfg.faceStyle === 'mustache' ? 9.5 : 7)}`}
            fill="none"
            stroke="#2B241A"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        )}

        {/* Front Hair Bangs */}
        {cfg.hairStyle !== 'bald' && (
          <path
            d={
              cfg.hairStyle === 'short'
                ? `M ${cx - 19} ${headY - 4} C ${cx - 19} ${headY - 22}, ${cx + 19} ${headY - 22}, ${cx + 19} ${headY - 4} C ${cx + 12} ${headY - 11}, ${cx + 4} ${headY - 10}, ${cx} ${headY - 13} C ${cx - 6} ${headY - 9}, ${cx - 13} ${headY - 11}, ${cx - 19} ${headY - 4} Z`
                : cfg.hairStyle === 'spiky'
                ? `M ${cx - 19} ${headY - 5} C ${cx - 18} ${headY - 22}, ${cx + 18} ${headY - 22}, ${cx + 19} ${headY - 5} L ${cx + 11} ${headY - 12} L ${cx + 5} ${headY - 7} L ${cx} ${headY - 13} L ${cx - 6} ${headY - 7} L ${cx - 12} ${headY - 12} Z`
                : cfg.hairStyle === 'sidePart'
                ? `M ${cx - 19} ${headY - 3} C ${cx - 19} ${headY - 23}, ${cx + 19} ${headY - 23}, ${cx + 19} ${headY - 3} C ${cx + 9} ${headY - 8}, ${cx - 2} ${headY - 12}, ${cx - 19} ${headY - 3} Z`
                : `M ${cx - 19} ${headY - 3} C ${cx - 19} ${headY - 23}, ${cx + 19} ${headY - 23}, ${cx + 19} ${headY - 3} C ${cx + 12} ${headY - 9}, ${cx + 3} ${headY - 11}, ${cx} ${headY - 14} C ${cx - 4} ${headY - 10}, ${cx - 12} ${headY - 9}, ${cx - 19} ${headY - 3} Z`
            }
            fill={hair.base}
            stroke={hair.outline}
            strokeWidth="1.3"
          />
        )}

        {/* Hats & Headwear */}
        {cfg.hatStyle === 'straw' && (
          <g>
            <ellipse cx={cx} cy={headY - 15} rx="30" ry="7.2" fill="#F3C15A" stroke="#92400E" strokeWidth="1.5" />
            <path
              d={`M ${cx - 16} ${headY - 16} C ${cx - 15} ${headY - 31}, ${cx + 15} ${headY - 31}, ${cx + 16} ${headY - 16} Z`}
              fill="#FBBF24"
              stroke="#92400E"
              strokeWidth="1.5"
            />
            <path
              d={`M ${cx - 15.5} ${headY - 18.5} Q ${cx} ${headY - 15.5} ${cx + 15.5} ${headY - 18.5}`}
              fill="none"
              stroke="#DC2626"
              strokeWidth="3.4"
            />
          </g>
        )}

        {(cfg.hatStyle === 'cowboy' ||
          cfg.hatStyle === 'cowgirlPink' ||
          cfg.hatStyle === 'cowboyBlack') && (
          <g>
            {(() => {
              const brimFill =
                cfg.hatStyle === 'cowgirlPink'
                  ? '#DB2777'
                  : cfg.hatStyle === 'cowboyBlack'
                  ? '#1C1917'
                  : '#9A5B2C';
              const crownFill =
                cfg.hatStyle === 'cowgirlPink'
                  ? '#EC4899'
                  : cfg.hatStyle === 'cowboyBlack'
                  ? '#292524'
                  : '#B46831';
              const strokeCol =
                cfg.hatStyle === 'cowgirlPink'
                  ? '#831843'
                  : cfg.hatStyle === 'cowboyBlack'
                  ? '#0C0A09'
                  : '#451A03';
              const bandFill =
                cfg.hatStyle === 'cowgirlPink'
                  ? '#FFFFFF'
                  : cfg.hatStyle === 'cowboyBlack'
                  ? '#D97706'
                  : '#451A03';
              return (
                <>
                  <path
                    d={`M ${cx - 31} ${headY - 18} Q ${cx - 22} ${headY - 10} ${cx} ${headY - 13} Q ${cx + 22} ${headY - 10} ${cx + 31} ${headY - 18} Q ${cx + 24} ${headY - 14} ${cx} ${headY - 16.5} Q ${cx - 24} ${headY - 14} ${cx - 31} ${headY - 18} Z`}
                    fill={brimFill}
                    stroke={strokeCol}
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M ${cx - 16} ${headY - 15} L ${cx - 12} ${headY - 31} Q ${cx} ${headY - 27} ${cx + 12} ${headY - 31} L ${cx + 16} ${headY - 15} Z`}
                    fill={crownFill}
                    stroke={strokeCol}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <rect x={cx - 14.5} y={headY - 19.5} width="29" height="3.5" fill={bandFill} />
                  <circle cx={cx} cy={headY - 17.8} r="2.4" fill="#FACC15" stroke={strokeCol} strokeWidth="0.6" />
                </>
              );
            })()}
          </g>
        )}

        {cfg.hatStyle === 'sunbonnet' && (
          <g>
            <path
              d={`M ${cx - 23} ${headY - 4} C ${cx - 24} ${headY - 28}, ${cx + 24} ${headY - 28}, ${cx + 23} ${headY - 4} C ${cx + 15} ${headY - 16}, ${cx - 15} ${headY - 16}, ${cx - 23} ${headY - 4} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <path
              d={`M ${cx - 22} ${headY - 5} C ${cx - 14} ${headY - 16}, ${cx + 14} ${headY - 16}, ${cx + 22} ${headY - 5}`}
              fill="none"
              stroke="#FFFDF7"
              strokeWidth="3"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>
        )}

        {cfg.hatStyle === 'cap' && (
          <g>
            <path
              d={`M ${cx - 19} ${headY - 12} C ${cx - 19} ${headY - 29}, ${cx + 19} ${headY - 29}, ${cx + 19} ${headY - 12} Z`}
              fill="#2D5A27"
              stroke="#1A3816"
              strokeWidth="1.4"
            />
            <path
              d={`M ${cx - 19} ${headY - 13} Q ${cx + 4} ${headY - 18} ${cx + 28} ${headY - 11} Q ${cx + 14} ${headY - 8} ${cx - 19} ${headY - 11} Z`}
              fill="#23481E"
              stroke="#1A3816"
              strokeWidth="1.3"
            />
            <circle cx={cx} cy={headY - 20} r="3" fill="#FACC15" />
          </g>
        )}

        {cfg.hatStyle === 'flowerCrown' && (
          <g>
            <path
              d={`M ${cx - 19} ${headY - 13} Q ${cx} ${headY - 18} ${cx + 19} ${headY - 13}`}
              fill="none"
              stroke="#4D9B45"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {[
              { dx: -13, dy: -14, color: '#F472B6' },
              { dx: -4.5, dy: -16.5, color: '#FACC15' },
              { dx: 4.5, dy: -16.5, color: '#FFFFFF' },
              { dx: 13, dy: -14, color: '#FB923C' },
            ].map((fl, i) => (
              <g key={i} transform={`translate(${cx + fl.dx}, ${headY + fl.dy})`}>
                <circle cx="0" cy="0" r="4.2" fill={fl.color} stroke="#4D7C0F" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="1.6" fill="#D97706" />
              </g>
            ))}
          </g>
        )}
        {cfg.hatStyle === 'safariHat' && (
          <g>
            <ellipse cx={cx} cy={headY - 14} rx="28" ry="6.5" fill="#D6C29F" stroke="#785A32" strokeWidth="1.4" />
            <path
              d={`M ${cx - 15} ${headY - 15} C ${cx - 14} ${headY - 29}, ${cx + 14} ${headY - 29}, ${cx + 15} ${headY - 15} Z`}
              fill="#E5D5B5"
              stroke="#785A32"
              strokeWidth="1.4"
            />
            <path
              d={`M ${cx - 14.5} ${headY - 17.5} Q ${cx} ${headY - 15} ${cx + 14.5} ${headY - 17.5}`}
              fill="none"
              stroke="#2D5A27"
              strokeWidth="3.2"
            />
          </g>
        )}

        {cfg.hatStyle === 'hardHat' && (
          <g>
            <path
              d={`M ${cx - 20} ${headY - 12} C ${cx - 20} ${headY - 31}, ${cx + 20} ${headY - 31}, ${cx + 20} ${headY - 12} Z`}
              fill="#FACC15"
              stroke="#92400E"
              strokeWidth="1.4"
            />
            <rect x={cx - 3.2} y={headY - 29.5} width="6.4" height="14" rx="2" fill="#FDE047" stroke="#B45309" strokeWidth="1" />
            <path
              d={`M ${cx - 22} ${headY - 12.5} Q ${cx} ${headY - 8.5} ${cx + 24} ${headY - 12} Q ${cx + 12} ${headY - 15} ${cx - 22} ${headY - 12.5} Z`}
              fill="#EAB308"
              stroke="#92400E"
              strokeWidth="1.3"
            />
          </g>
        )}

        {cfg.hatStyle === 'vetCap' && (
          <g>
            <path
              d={`M ${cx - 18.5} ${headY - 11} C ${cx - 18.5} ${headY - 28}, ${cx + 18.5} ${headY - 28}, ${cx + 18.5} ${headY - 11} Q ${cx} ${headY - 14} ${cx - 18.5} ${headY - 11} Z`}
              fill={outfit.main}
              stroke="#1E293B"
              strokeWidth="1.3"
            />
            <circle cx={cx} cy={headY - 19} r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="0.8" />
            <path d={`M ${cx} ${headY - 21.5} V ${headY - 16.5} M ${cx - 2.5} ${headY - 19} H ${cx + 2.5}`} stroke="#DC2626" strokeWidth="1.7" strokeLinecap="round" />
          </g>
        )}

        {cfg.hatStyle === 'bandana' && (
          <g>
            <path
              d={`M ${cx - 19.5} ${headY - 8} C ${cx - 18} ${headY - 25}, ${cx + 18} ${headY - 25}, ${cx + 19.5} ${headY - 8} Q ${cx} ${headY - 14} ${cx - 19.5} ${headY - 8} Z`}
              fill="#DC2626"
              stroke="#7F1D1D"
              strokeWidth="1.3"
            />
            <path
              d={`M ${cx - 19} ${headY - 10} Q ${cx} ${headY - 15} ${cx + 19} ${headY - 10}`}
              fill="none"
              stroke="#FEF2F2"
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />
            <circle cx={cx + 19} cy={headY - 10} r="3.5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1" />
            <path d={`M ${cx + 20} ${headY - 9} L ${cx + 27} ${headY - 4} L ${cx + 22} ${headY - 2} Z`} fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.9" />
          </g>
        )}

        {cfg.hatStyle === 'beanie' && (
          <g>
            <path
              d={`M ${cx - 19.5} ${headY - 10} C ${cx - 19} ${headY - 29}, ${cx + 19} ${headY - 29}, ${cx + 19.5} ${headY - 10} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <circle cx={cx} cy={headY - 29.5} r="4.5" fill={outfit.accent} stroke="#2B241A" strokeWidth="1.2" />
            <rect x={cx - 20.5} y={headY - 14} width="41" height="6.5" rx="3" fill={outfit.dark} stroke="#2B241A" strokeWidth="1.3" />
          </g>
        )}

        {cfg.hatStyle === 'beekeeperVeil' && (
          <g>
            <ellipse cx={cx} cy={headY - 13.5} rx="27" ry="6.2" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.4" />
            <path
              d={`M ${cx - 15} ${headY - 15} C ${cx - 14} ${headY - 28}, ${cx + 14} ${headY - 28}, ${cx + 15} ${headY - 15} Z`}
              fill="#FFFBEB"
              stroke="#92400E"
              strokeWidth="1.4"
            />
            <path
              d={`M ${cx - 22} ${headY - 11} L ${cx - 19} ${headY + 18} Q ${cx} ${headY + 23} ${cx + 19} ${headY + 18} L ${cx + 22} ${headY - 11} Z`}
              fill="rgba(254, 249, 195, 0.28)"
              stroke="#78350F"
              strokeWidth="1.1"
              strokeDasharray="2 2"
            />
          </g>
        )}

        {cfg.hatStyle === 'championCrown' && (
          <g>
            <path
              d={`M ${cx - 16} ${headY - 14} L ${cx - 18} ${headY - 29} L ${cx - 8} ${headY - 22} L ${cx} ${headY - 32} L ${cx + 8} ${headY - 22} L ${cx + 18} ${headY - 29} L ${cx + 16} ${headY - 14} Z`}
              fill="#FACC15"
              stroke="#92400E"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx={cx} cy={headY - 19.5} r="2.5" fill="#DC2626" />
            <circle cx={cx - 9} cy={headY - 18.5} r="1.9" fill="#2563EB" />
            <circle cx={cx + 9} cy={headY - 18.5} r="1.9" fill="#10B981" />
          </g>
        )}

        {cfg.hatStyle === 'beret' && (
          <g>
            <path
              d={`M ${cx - 21} ${headY - 13} C ${cx - 23} ${headY - 27}, ${cx + 18} ${headY - 31}, ${cx + 22} ${headY - 16} Q ${cx} ${headY - 10} ${cx - 21} ${headY - 13} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
            />
            <line x1={cx + 1} y1={headY - 26} x2={cx + 3} y2={headY - 30.5} stroke="#2B241A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {cfg.hatStyle === 'bucketHat' && (
          <g>
            <path
              d={`M ${cx - 27} ${headY - 10} Q ${cx} ${headY - 16} ${cx + 27} ${headY - 10} L ${cx + 19} ${headY - 16} H ${cx - 19} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d={`M ${cx - 16} ${headY - 16} L ${cx - 13} ${headY - 27} H ${cx + 13} L ${cx + 16} ${headY - 16} Z`}
              fill={outfit.main}
              stroke="#2B241A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x={cx - 15.5} y={headY - 18.5} width="31" height="2.6" fill={outfit.accent} />
          </g>
        )}

        {cfg.hatStyle === 'visor' && (
          <g>
            <rect x={cx - 19.5} y={headY - 16} width="39" height="5.5" rx="2.5" fill={outfit.main} stroke="#2B241A" strokeWidth="1.3" />
            <path
              d={`M ${cx - 19} ${headY - 12} Q ${cx + 4} ${headY - 17} ${cx + 27} ${headY - 10} Q ${cx + 13} ${headY - 7} ${cx - 19} ${headY - 10} Z`}
              fill={outfit.dark}
              stroke="#2B241A"
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Cool Handheld & Worn Farm Gear */}
        {cfg.gear === 'stethoscope' && (
          <g>
            <path
              d={`M ${cx - 10} ${torsoTop + 2} C ${cx - 12} ${torsoTop + 16}, ${cx + 12} ${torsoTop + 16}, ${cx + 10} ${torsoTop + 2}`}
              fill="none"
              stroke="#1E293B"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line x1={cx} y1={torsoTop + 13} x2={cx} y2={torsoTop + 21} stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={cx} cy={torsoTop + 22} r="3.6" fill="#E2E8F0" stroke="#334155" strokeWidth="1.3" />
            <circle cx={cx} cy={torsoTop + 22} r="1.4" fill="#0EA5E9" />
          </g>
        )}

        {cfg.gear === 'basket' && (
          <g transform={`translate(${torsoLeft - 11}, ${torsoTop + 23})`}>
            <path d="M 2 6 Q 11 -3 20 6" fill="none" stroke="#92400E" strokeWidth="2.2" />
            <circle cx="7" cy="6" r="3.2" fill="#EF4444" />
            <circle cx="12" cy="5.5" r="3" fill="#F97316" />
            <circle cx="15" cy="7" r="2.8" fill="#4ADE80" />
            <path d="M 1 6 H 21 L 18 16 H 4 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="3" y1="10" x2="19" y2="10" stroke="#92400E" strokeWidth="1.1" />
          </g>
        )}

        {cfg.gear === 'wateringCan' && (
          <g transform={`translate(${torsoLeft + torsoW - 2}, ${torsoTop + 20})`}>
            <path d="M 5 5 Q 10 -1 14 5" fill="none" stroke="#0369A1" strokeWidth="2" />
            <rect x="4" y="5" width="12" height="10" rx="2.5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.3" />
            <path d="M 16 12 L 24 6 L 25 8.5 L 16 14 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.1" />
          </g>
        )}

        {cfg.gear === 'wrench' && (
          <g transform={`translate(${torsoLeft + torsoW - 1}, ${torsoTop + 10}) rotate(14)`}>
            <rect x="6" y="6" width="4.5" height="22" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="1.3" />
            <path d="M 4 2 A 5 5 0 1 1 12.5 2 L 10 6 H 6.5 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.3" />
          </g>
        )}

        {cfg.gear === 'shears' && (
          <g transform={`translate(${torsoLeft + torsoW - 1}, ${torsoTop + 14}) rotate(10)`}>
            <path d="M 4 16 L 10 2 M 12 16 L 6 2" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="4" cy="18" r="3" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            <circle cx="12" cy="18" r="3" fill="none" stroke="#DC2626" strokeWidth="2.2" />
          </g>
        )}

        {cfg.gear === 'crate' && (
          <g transform={`translate(${torsoLeft - 10}, ${torsoTop + 22})`}>
            <rect x="0" y="3" width="20" height="14" rx="2" fill="#C28848" stroke="#5C3317" strokeWidth="1.3" />
            <line x1="0" y1="8" x2="20" y2="8" stroke="#78350F" strokeWidth="1.1" />
            <line x1="0" y1="12.5" x2="20" y2="12.5" stroke="#78350F" strokeWidth="1.1" />
            <circle cx="6" cy="2" r="3" fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
            <circle cx="13" cy="2" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
          </g>
        )}

        {cfg.gear === 'pitchfork' && (
          <g transform={`translate(${torsoLeft + torsoW + 1}, ${torsoTop - 8})`}>
            <line x1="6" y1="14" x2="6" y2="54" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            <path d="M 1 2 V 12 Q 6 16 11 12 V 2 M 6 1 V 14" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {cfg.gear === 'lantern' && (
          <g transform={`translate(${torsoLeft - 12}, ${torsoTop + 23})`}>
            <path d="M 4 4 Q 9 -1 14 4" fill="none" stroke="#475569" strokeWidth="1.8" />
            <rect x="4" y="4" width="10" height="13" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1.3" />
            <rect x="3" y="3" width="12" height="3" rx="1" fill="#334155" />
            <rect x="3" y="15.5" width="12" height="3" rx="1" fill="#334155" />
            <circle cx="9" cy="10" r="2.6" fill="#F59E0B" />
          </g>
        )}

        {cfg.gear === 'guitar' && (
          <g transform={`translate(${cx - 18}, ${torsoTop + 8}) rotate(-28)`}>
            <rect x="13" y="-12" width="3.5" height="22" rx="1" fill="#5C3317" stroke="#2B241A" strokeWidth="0.9" />
            <ellipse cx="14.7" cy="15" rx="7.5" ry="6.5" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
            <ellipse cx="14.7" cy="9" rx="5.5" ry="5" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
            <circle cx="14.7" cy="12.5" r="2.4" fill="#451A03" />
          </g>
        )}

        {cfg.gear === 'lasso' && (
          <g transform={`translate(${torsoLeft + torsoW - 2}, ${torsoTop + 14})`}>
            <ellipse cx="9" cy="11" rx="8" ry="10" fill="none" stroke="#D97706" strokeWidth="2.8" />
            <ellipse cx="9" cy="11" rx="5.5" ry="7.2" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
            <line x1="2" y1="5" x2="10" y2="2" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {cfg.gear === 'honeyJar' && (
          <g transform={`translate(${torsoLeft - 11}, ${torsoTop + 21})`}>
            <rect x="3" y="4" width="14" height="15" rx="4" fill="#FBBF24" stroke="#92400E" strokeWidth="1.3" />
            <rect x="4" y="2" width="12" height="3.5" rx="1.2" fill="#D97706" stroke="#78350F" strokeWidth="1" />
            <path d="M 4 8 Q 10 11 16 8" fill="none" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {cfg.gear === 'carrotBunch' && (
          <g transform={`translate(${torsoLeft - 12}, ${torsoTop + 20}) rotate(-18)`}>
            <path d="M 8 8 Q 6 2 3 3 M 10 7 Q 10 1 11 1 M 12 8 Q 14 2 17 3" fill="none" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 6 8 L 14 8 L 10 24 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M 10 8 L 17 9 L 13 23 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.1" strokeLinejoin="round" />
          </g>
        )}

        {cfg.gear === 'camera' && (
          <g>
            <path d={`M ${cx - 10} ${torsoTop + 2} L ${cx} ${torsoTop + 14} L ${cx + 10} ${torsoTop + 2}`} fill="none" stroke="#334155" strokeWidth="1.8" />
            <rect x={cx - 8} y={torsoTop + 13} width="16" height="11" rx="2.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
            <circle cx={cx} cy={torsoTop + 18.5} r="3.8" fill="#38BDF8" stroke="#E2E8F0" strokeWidth="1.4" />
            <rect x={cx - 3} y={torsoTop + 10.8} width="6" height="2.4" rx="0.8" fill="#475569" />
          </g>
        )}

        {cfg.gear === 'pieBasket' && (
          <g transform={`translate(${torsoLeft + torsoW - 3}, ${torsoTop + 20})`}>
            <ellipse cx="10" cy="11" rx="10" ry="5.5" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
            <ellipse cx="10" cy="9.5" rx="8.5" ry="4.2" fill="#FDE68A" stroke="#B45309" strokeWidth="1" />
            <path d="M 4 8.5 H 16 M 6 6.5 L 14 11.5 M 14 6.5 L 6 11.5" stroke="#D97706" strokeWidth="1.1" />
          </g>
        )}

        {cfg.gear === 'trophy' && (
          <g transform={`translate(${torsoLeft + torsoW - 1}, ${torsoTop + 12})`}>
            <path d="M 3 4 H 17 L 14 14 Q 10 17 6 14 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M 3 6 Q -1 6 0 10 Q 1 12 4 11 M 17 6 Q 21 6 20 10 Q 19 12 16 11" fill="none" stroke="#EAB308" strokeWidth="1.5" />
            <rect x="8.5" y="15" width="3" height="5" fill="#D97706" />
            <rect x="5" y="20" width="10" height="3.5" rx="1" fill="#78350F" />
          </g>
        )}
      </g>
    </svg>
  );
};

type BuilderCategory = 'outfit' | 'hat' | 'gear' | 'boots' | 'hair' | 'face' | 'body';

interface CustomFarmerBuilderProps {
  value: CustomFarmerAvatar;
  onChange: (next: CustomFarmerAvatar) => void;
  title?: string;
  subtitle?: string;
  extraPresets?: FarmerStylePreset[];
}

/** Picture icons on every dress-up tab so younger kids spot Overalls, Hat, Gear & Boots right away */
const CategoryTabIcon: React.FC<{ id: BuilderCategory; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#FFFFFF' : '#4A3D2C';
  if (id === 'outfit') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        {/* Denim overalls / uniform icon */}
        <path d="M8 5 H11 V10 H17 V5 H20 V23 H15.5 V17 H12.5 V23 H8 Z" fill={active ? '#93C5FD' : '#3B6EA5'} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="9.8" cy="10.5" r="1.2" fill="#FACC15" />
        <circle cx="18.2" cy="10.5" r="1.2" fill="#FACC15" />
        <rect x="11.5" y="12.5" width="5" height="3" rx="0.8" fill={active ? '#DBEAFE' : '#284F7A'} />
      </svg>
    );
  }
  if (id === 'hat') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        {/* Cowboy hat icon */}
        <path d="M2.5 16.5 Q8 20 14 18.5 Q20 20 25.5 16.5 Q21 15 14 15.8 Q7 15 2.5 16.5 Z" fill={active ? '#FDE68A' : '#9A5B2C'} stroke={stroke} strokeWidth="1.4" />
        <path d="M8 16 L10 8.5 Q14 10.5 18 8.5 L20 16 Z" fill={active ? '#FBBF24' : '#B46831'} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="14" cy="14.5" r="1.3" fill="#FACC15" />
      </svg>
    );
  }
  if (id === 'gear') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        {/* Wrench + sparkle gear icon */}
        <path d="M10 19 L17.5 11.5 A4.5 4.5 0 1 1 21.5 15.5 L14 23 Z" fill={active ? '#E2E8F0' : '#94A3B8'} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="7.5" cy="8.5" r="2.2" fill="#FACC15" />
      </svg>
    );
  }
  if (id === 'boots') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        {/* Cowboy boot icon */}
        <path d="M9 5 H17 V16.5 L22.5 18.5 C24 19 24.2 21.5 22.5 22 H8.5 V5 Z" fill={active ? '#FDBA74' : '#8C4A22'} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9 8 H17" stroke="#FACC15" strokeWidth="2" />
        <path d="M11 12 L13 14 L15 12" fill="none" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'hair') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        <circle cx="7" cy="15" r="4" fill={active ? '#FDE68A' : '#7A431D'} stroke={stroke} strokeWidth="1.3" />
        <circle cx="21" cy="15" r="4" fill={active ? '#FDE68A' : '#7A431D'} stroke={stroke} strokeWidth="1.3" />
        <path d="M8 14 C8 7, 20 7, 20 14 C17 11, 11 11, 8 14 Z" fill={active ? '#FDE68A' : '#7A431D'} stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }
  if (id === 'face') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="9" fill={active ? '#FEF3C7' : '#F5CBA7'} stroke={stroke} strokeWidth="1.5" />
        <circle cx="11" cy="12.5" r="1.2" fill="#2B241A" />
        <circle cx="17" cy="12.5" r="1.2" fill="#2B241A" />
        <path d="M10.5 16.5 Q14 19.5 17.5 16.5" fill="none" stroke="#2B241A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
      <circle cx="14" cy="8.5" r="4" fill={active ? '#FEF3C7' : '#E5B285'} stroke={stroke} strokeWidth="1.4" />
      <rect x="8.5" y="13.5" width="11" height="10" rx="4" fill={active ? '#A7F3D0' : '#4D9B45'} stroke={stroke} strokeWidth="1.4" />
    </svg>
  );
};

/** Visual mini-icon for each outfit style so kids immediately recognize Overalls & Cowboy Outfits */
const OutfitMiniIcon: React.FC<{ styleId: FarmerOutfitStyle; color: FarmerOutfitColor }> = ({
  styleId,
  color,
}) => {
  const pal = OUTFIT_COLOR_PALETTE[color];
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      {(styleId === 'overalls' || styleId === 'plaidOveralls') && (
        <g>
          <rect x="9" y="8" width="18" height="10" rx="3" fill={styleId === 'plaidOveralls' ? '#DC2626' : pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M11 8 H14 V13 H22 V8 H25 V29 H19.5 V22 H16.5 V29 H11 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="12.5" cy="14" r="1.4" fill={pal.accent} />
          <circle cx="23.5" cy="14" r="1.4" fill={pal.accent} />
          <rect x="15" y="16" width="6" height="4" rx="1" fill={pal.dark} />
        </g>
      )}
      {styleId === 'ranchVest' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M9 8 H16 V24 H9 Z M20 8 H27 V24 H20 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M14 8 L18 14 L22 8 Z" fill="#DC2626" />
          <rect x="9" y="23.5" width="18" height="3.5" fill="#5C3317" />
          <rect x="15.2" y="22.8" width="5.6" height="4.8" rx="1.2" fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
        </g>
      )}
      {styleId === 'cowboyFringe' && (
        <g>
          <rect x="8.5" y="8" width="19" height="20" rx="3.5" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M9 8.5 H27 V14 L18 17.5 L9 14 Z" fill={pal.shirt} stroke={pal.dark} strokeWidth="1" />
          {[11, 14.5, 18, 21.5, 25].map((x) => (
            <line key={x} x1={x} y1="15.5" x2={x} y2="20.5" stroke={pal.accent} strokeWidth="1.5" strokeLinecap="round" />
          ))}
          <path d="M14 8 L18 13 L22 8 Z" fill="#DC2626" />
          <rect x="8.5" y="23.5" width="19" height="3.5" fill="#5C3317" />
          <rect x="15" y="22.8" width="6" height="4.8" rx="1.2" fill="#FACC15" />
        </g>
      )}
      {styleId === 'cowgirlSkirt' && (
        <g>
          <rect x="11" y="7.5" width="14" height="10" rx="2.5" fill={pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M14.5 7.5 L18 12.5 L21.5 7.5 Z" fill="#DC2626" />
          <path d="M11 17 H25 L29.5 28.5 Q18 31 6.5 28.5 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="10.5" y="16" width="15" height="3.2" fill="#5C3317" />
          <rect x="15.5" y="15.3" width="5" height="4.4" rx="1" fill="#FACC15" />
        </g>
      )}
      {styleId === 'rodeoChaps' && (
        <g>
          <rect x="10" y="7" width="16" height="10" rx="2.5" fill="#DC2626" stroke="#2B241A" strokeWidth="1.2" />
          <rect x="10" y="16" width="16" height="3.5" fill="#5C3317" />
          <ellipse cx="18" cy="17.8" rx="3.4" ry="2.4" fill="#FACC15" />
          <rect x="10" y="19" width="6.5" height="10.5" rx="2" fill="#B46831" stroke="#5C3317" strokeWidth="1.2" />
          <rect x="19.5" y="19" width="6.5" height="10.5" rx="2" fill="#B46831" stroke="#5C3317" strokeWidth="1.2" />
        </g>
      )}
      {styleId === 'sheriffDuster' && (
        <g>
          <rect x="9" y="7.5" width="18" height="21" rx="3" fill={pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M8.5 7.5 H16 V29 H8.5 Z M20 7.5 H27.5 V29 H20 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M14.5 7.5 L18 13 L21.5 7.5 Z" fill="#DC2626" />
          <circle cx="23.5" cy="15" r="2.6" fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
        </g>
      )}
      {styleId === 'farmDress' && (
        <g>
          <path d="M12 8 H24 L29 28.5 Q18 31 7 28.5 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M14 14 H22 L24 27 Q18 28.5 12 27 Z" fill="#FFFDF7" stroke={pal.dark} strokeWidth="1" />
        </g>
      )}
      {styleId === 'barnJacket' && (
        <g>
          <rect x="8.5" y="8" width="19" height="20.5" rx="4" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" />
          <path d="M12 8.5 Q18 13 24 8.5" fill="none" stroke={pal.accent} strokeWidth="3" strokeLinecap="round" />
          <line x1="18" y1="12" x2="18" y2="28" stroke={pal.dark} strokeWidth="1.3" />
        </g>
      )}
      {styleId === 'harvestUniform' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <rect x="9.5" y="8" width="5" height="2.4" rx="1" fill={pal.accent} />
          <rect x="21.5" y="8" width="5" height="2.4" rx="1" fill={pal.accent} />
          <circle cx="14" cy="16" r="2.2" fill={pal.accent} />
          <rect x="9" y="23.5" width="18" height="3.2" fill="#5C3317" />
        </g>
      )}
      {styleId === 'mechanicGear' && (
        <g>
          <rect x="8.5" y="8" width="19" height="21" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <line x1="18" y1="10" x2="18" y2="28" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="9" y="18" width="18" height="3" fill="#FACC15" />
          <rect x="11" y="11" width="5" height="3" rx="0.8" fill="#F8FAFC" />
        </g>
      )}
      {styleId === 'vetScrubs' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M14 8 L18 14 L22 8 Z" fill={pal.shirt} />
          <circle cx="22" cy="16" r="2.8" fill="#FFFFFF" />
          <path d="M22 14.3 V17.7 M20.3 16 H23.7" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'irrigationGear' && (
        <g>
          <rect x="9" y="8" width="18" height="10" rx="3" fill={pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M11 8 H14 V13 H22 V8 H25 V29 H11 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" />
          <rect x="11.5" y="22.5" width="13" height="2.4" fill="#BAE6FD" />
          <circle cx="18" cy="17.5" r="2.2" fill="#38BDF8" />
        </g>
      )}
      {styleId === 'marketApron' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.shirt} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M11 11 H25 L26 28 H10 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <rect x="14" y="18" width="8" height="5" rx="1" fill="#FFFBEB" stroke={pal.dark} strokeWidth="0.9" />
          <circle cx="18" cy="20.5" r="1.4" fill="#FACC15" />
        </g>
      )}
      {styleId === 'shearerGear' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill="#DC2626" stroke="#2B241A" strokeWidth="1.2" />
          <path d="M9 8 H16 V24 H9 Z M20 8 H27 V24 H20 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <rect x="9" y="23.5" width="18" height="3.5" fill="#5C3317" />
          <rect x="15.2" y="22.8" width="5.6" height="4.8" rx="1.2" fill="#FACC15" />
        </g>
      )}
      {styleId === 'beeKeeper' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3.5" fill="#FFFBEB" stroke="#78350F" strokeWidth="1.2" />
          <line x1="18" y1="9" x2="18" y2="27" stroke="#D97706" strokeWidth="1.3" />
          <ellipse cx="22.5" cy="15" rx="2.8" ry="2" fill="#FACC15" stroke="#451A03" strokeWidth="0.8" />
          <rect x="9" y="24" width="18" height="3.5" fill={pal.main} />
        </g>
      )}
      {styleId === 'gardenHoodie' && (
        <g>
          <rect x="8.5" y="8" width="19" height="20" rx="4" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M12 8.5 Q18 13 24 8.5" fill="none" stroke={pal.shirt} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="12" y="20" width="12" height="6" rx="1.5" fill={pal.dark} />
        </g>
      )}
      {styleId === 'barnRaincoat' && (
        <g>
          <path d="M10 8 H26 L29 28 Q18 30 7 28 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="18" cy="15" r="1.4" fill={pal.accent} />
          <circle cx="18" cy="20" r="1.4" fill={pal.accent} />
          <circle cx="18" cy="25" r="1.4" fill={pal.accent} />
        </g>
      )}
      {styleId === 'fairChampion' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M10 9 L25 27" stroke="#FACC15" strokeWidth="3" />
          <circle cx="22.5" cy="14" r="2.6" fill="#2563EB" />
        </g>
      )}
      {styleId === 'scarecrowPatch' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <rect x="11" y="13" width="6" height="5" rx="1" fill={pal.accent} stroke="#5C3317" strokeWidth="0.8" />
          <rect x="19" y="19" width="6" height="5" rx="1" fill={pal.shirt} stroke="#5C3317" strokeWidth="0.8" />
        </g>
      )}
      {styleId === 'rodeoStar' && (
        <g>
          <rect x="9" y="8" width="18" height="20" rx="3" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M9.5 8.5 H26.5 V14 L18 17 L9.5 14 Z" fill={pal.accent} />
          <circle cx="18" cy="12" r="2.2" fill="#FFFFFF" />
          <rect x="9" y="23.5" width="18" height="3.5" fill="#5C3317" />
        </g>
      )}
    </svg>
  );
};

/** Visual mini-icon for each hat style */
const HatMiniIcon: React.FC<{ styleId: FarmerHatStyle; color: FarmerOutfitColor }> = ({
  styleId,
  color,
}) => {
  const pal = OUTFIT_COLOR_PALETTE[color];
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      {styleId === 'straw' && (
        <g>
          <ellipse cx="18" cy="22" rx="13" ry="3.8" fill="#F3C15A" stroke="#92400E" strokeWidth="1.3" />
          <path d="M10 21 C10.5 12, 25.5 12, 26 21 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.3" />
          <path d="M10.5 19.5 Q18 21.5 25.5 19.5" fill="none" stroke="#DC2626" strokeWidth="2.4" />
        </g>
      )}
      {styleId === 'safariHat' && (
        <g>
          <ellipse cx="18" cy="22" rx="13" ry="3.6" fill="#D6C29F" stroke="#785A32" strokeWidth="1.3" />
          <path d="M10 21 C10.5 12.5, 25.5 12.5, 26 21 Z" fill="#E5D5B5" stroke="#785A32" strokeWidth="1.3" />
          <path d="M10.5 19.5 Q18 21 25.5 19.5" fill="none" stroke="#2D5A27" strokeWidth="2.4" />
        </g>
      )}
      {styleId === 'hardHat' && (
        <g>
          <path d="M8 22 C8 11, 28 11, 28 22 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.3" />
          <rect x="16" y="12.5" width="4" height="8" rx="1.2" fill="#FDE047" stroke="#B45309" strokeWidth="0.9" />
          <path d="M6.5 22 Q18 24.5 30.5 22.5 Q22 20 6.5 22 Z" fill="#EAB308" stroke="#92400E" strokeWidth="1.2" />
        </g>
      )}
      {styleId === 'vetCap' && (
        <g>
          <path d="M8 23 C8 12, 28 12, 28 23 Q18 20 8 23 Z" fill={pal.main} stroke="#1E293B" strokeWidth="1.3" />
          <circle cx="18" cy="17" r="3.4" fill="#FFFFFF" />
          <path d="M18 15 V19 M16 17 H20" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'bandana' && (
        <g>
          <path d="M7 22 C8 12, 28 12, 29 22 Q18 18 7 22 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" />
          <circle cx="28" cy="21" r="2.6" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1" />
          <path d="M29 22 L33 26 L28 26 Z" fill="#DC2626" />
        </g>
      )}
      {(styleId === 'cowboy' || styleId === 'cowgirlPink' || styleId === 'cowboyBlack') && (
        <g>
          {(() => {
            const brim = styleId === 'cowgirlPink' ? '#DB2777' : styleId === 'cowboyBlack' ? '#1C1917' : '#9A5B2C';
            const crown = styleId === 'cowgirlPink' ? '#EC4899' : styleId === 'cowboyBlack' ? '#292524' : '#B46831';
            const edge = styleId === 'cowgirlPink' ? '#831843' : styleId === 'cowboyBlack' ? '#0C0A09' : '#451A03';
            const band = styleId === 'cowgirlPink' ? '#FFFFFF' : styleId === 'cowboyBlack' ? '#D97706' : '#451A03';
            return (
              <>
                <path d="M4 20 Q11 25.5 18 23.2 Q25 25.5 32 20 Q26 18 18 19.2 Q10 18 4 20 Z" fill={brim} stroke={edge} strokeWidth="1.2" />
                <path d="M10.5 20.5 L12.5 10.5 Q18 13.5 23.5 10.5 L25.5 20.5 Z" fill={crown} stroke={edge} strokeWidth="1.3" strokeLinejoin="round" />
                <rect x="11.2" y="17.8" width="13.6" height="2.4" fill={band} />
                <circle cx="18" cy="19" r="1.6" fill="#FACC15" />
              </>
            );
          })()}
        </g>
      )}
      {styleId === 'sunbonnet' && (
        <g>
          <path d="M8 25 C8 11, 28 11, 28 25 C23 19, 13 19, 8 25 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" />
          <path d="M9 24 C14 18.5, 22 18.5, 27 24" fill="none" stroke="#FFFDF7" strokeWidth="2.2" strokeDasharray="2.5 2.5" />
        </g>
      )}
      {styleId === 'cap' && (
        <g>
          <path d="M8 22 C8 12, 26 12, 26 22 Z" fill="#2D5A27" stroke="#1A3816" strokeWidth="1.3" />
          <path d="M8 21.5 Q20 18.5 31 22.5 Q22 25 8 23 Z" fill="#23481E" stroke="#1A3816" strokeWidth="1.2" />
          <circle cx="17" cy="16.5" r="2" fill="#FACC15" />
        </g>
      )}
      {styleId === 'flowerCrown' && (
        <g>
          <path d="M7 20 Q18 14 29 20" fill="none" stroke="#4D9B45" strokeWidth="2.8" strokeLinecap="round" />
          {[
            { x: 10, y: 19, c: '#F472B6' },
            { x: 15.3, y: 17.2, c: '#FACC15' },
            { x: 20.7, y: 17.2, c: '#FFFFFF' },
            { x: 26, y: 19, c: '#FB923C' },
          ].map((fl, i) => (
            <g key={i}>
              <circle cx={fl.x} cy={fl.y} r="3.1" fill={fl.c} stroke="#4D7C0F" strokeWidth="0.7" />
              <circle cx={fl.x} cy={fl.y} r="1.2" fill="#D97706" />
            </g>
          ))}
        </g>
      )}
      {styleId === 'beanie' && (
        <g>
          <path d="M9 22 C9 12, 27 12, 27 22 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" />
          <circle cx="18" cy="10.5" r="3" fill={pal.accent} stroke="#2B241A" strokeWidth="1" />
          <rect x="8" y="20" width="20" height="5" rx="2" fill={pal.dark} stroke="#2B241A" strokeWidth="1.2" />
        </g>
      )}
      {styleId === 'beekeeperVeil' && (
        <g>
          <ellipse cx="18" cy="18" rx="12" ry="3.2" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.2" />
          <path d="M10 17 C10.5 10, 25.5 10, 26 17 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.2" />
          <path d="M9 19 L11 28 H25 L27 19 Z" fill="rgba(254,249,195,0.45)" stroke="#78350F" strokeWidth="1" strokeDasharray="2 1.5" />
        </g>
      )}
      {styleId === 'championCrown' && (
        <g>
          <path d="M8 24 L7 13 L13 18 L18 10 L23 18 L29 13 L28 24 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="18" cy="20" r="2" fill="#DC2626" />
        </g>
      )}
      {styleId === 'beret' && (
        <g>
          <path d="M7 22 C6 13, 27 10, 29 20 Q18 24 7 22 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.3" />
          <line x1="18" y1="12.5" x2="20" y2="9.5" stroke="#2B241A" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {styleId === 'bucketHat' && (
        <g>
          <path d="M5 23 Q18 19 31 23 L26 19 H10 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M10 19 L12 11 H24 L26 19 Z" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <rect x="10.5" y="17" width="15" height="2" fill={pal.accent} />
        </g>
      )}
      {styleId === 'visor' && (
        <g>
          <rect x="8" y="15" width="20" height="4.5" rx="2" fill={pal.main} stroke="#2B241A" strokeWidth="1.2" />
          <path d="M8 18.5 Q20 15.5 31 20 Q22 22.5 8 20.5 Z" fill={pal.dark} stroke="#2B241A" strokeWidth="1.2" />
        </g>
      )}
      {styleId === 'none' && (
        <g>
          <circle cx="18" cy="18" r="8.5" fill="none" stroke="#9A856D" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <line x1="12.5" y1="23.5" x2="23.5" y2="12.5" stroke="#9A856D" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

/** Visual mini-icon for each handheld or worn farm gear item */
const GearMiniIcon: React.FC<{ gearId: FarmerGearId }> = ({ gearId }) => (
  <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
    <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
    {gearId === 'none' && (
      <g>
        <circle cx="18" cy="18" r="8.5" fill="none" stroke="#9A856D" strokeWidth="1.8" strokeDasharray="3 2.5" />
        <line x1="12.5" y1="23.5" x2="23.5" y2="12.5" stroke="#9A856D" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    )}
    {gearId === 'basket' && (
      <g>
        <path d="M10 16 Q18 7 26 16" fill="none" stroke="#92400E" strokeWidth="2.2" />
        <circle cx="14" cy="16" r="2.8" fill="#EF4444" />
        <circle cx="19" cy="15.5" r="2.7" fill="#F97316" />
        <circle cx="22" cy="16.5" r="2.5" fill="#4ADE80" />
        <path d="M8 16 H28 L25 27 H11 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.3" strokeLinejoin="round" />
      </g>
    )}
    {gearId === 'wateringCan' && (
      <g>
        <path d="M11 14 Q15 8 20 14" fill="none" stroke="#0369A1" strokeWidth="2" />
        <rect x="10" y="14" width="12" height="12" rx="2.5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.3" />
        <path d="M22 21 L29 14 L30 16.5 L22 23.5 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.1" />
      </g>
    )}
    {gearId === 'wrench' && (
      <g>
        <path d="M11 24 L19 16 A5 5 0 1 1 23 20 L15 28 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="23.5" cy="13.5" r="1.4" fill="#F59E0B" />
      </g>
    )}
    {gearId === 'stethoscope' && (
      <g>
        <path d="M11 9 V16 C11 22, 25 22, 25 16 V9" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="18" y1="20.5" x2="18" y2="25.5" stroke="#1E293B" strokeWidth="2.2" />
        <circle cx="18" cy="26.5" r="3.2" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
        <circle cx="18" cy="26.5" r="1.3" fill="#0EA5E9" />
      </g>
    )}
    {gearId === 'shears' && (
      <g>
        <path d="M13 22 L21 8 M23 22 L15 8" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="13" cy="25" r="3" fill="none" stroke="#DC2626" strokeWidth="2.2" />
        <circle cx="23" cy="25" r="3" fill="none" stroke="#DC2626" strokeWidth="2.2" />
      </g>
    )}
    {gearId === 'crate' && (
      <g>
        <circle cx="14" cy="12" r="3" fill="#FACC15" stroke="#92400E" strokeWidth="0.9" />
        <circle cx="21" cy="12" r="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.9" />
        <rect x="8" y="13" width="20" height="14" rx="2" fill="#C28848" stroke="#5C3317" strokeWidth="1.3" />
        <line x1="8" y1="18" x2="28" y2="18" stroke="#78350F" strokeWidth="1.1" />
        <line x1="8" y1="22.5" x2="28" y2="22.5" stroke="#78350F" strokeWidth="1.1" />
      </g>
    )}
    {gearId === 'pitchfork' && (
      <g>
        <line x1="18" y1="14" x2="18" y2="30" stroke="#92400E" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M12 6 V13 Q18 16.5 24 13 V6 M18 5 V15" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
      </g>
    )}
    {gearId === 'lantern' && (
      <g>
        <path d="M13 11 Q18 6 23 11" fill="none" stroke="#475569" strokeWidth="1.8" />
        <rect x="13" y="11" width="10" height="14" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1.3" />
        <rect x="12" y="10" width="12" height="3" rx="1" fill="#334155" />
        <rect x="12" y="23.5" width="12" height="3" rx="1" fill="#334155" />
        <circle cx="18" cy="17.5" r="2.6" fill="#F59E0B" />
      </g>
    )}
    {gearId === 'guitar' && (
      <g transform="rotate(-24 18 18)">
        <rect x="16.5" y="5" width="3" height="13" rx="1" fill="#5C3317" />
        <ellipse cx="18" cy="24" rx="6.5" ry="5.5" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
        <ellipse cx="18" cy="18.5" rx="4.5" ry="4" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
        <circle cx="18" cy="21" r="2" fill="#451A03" />
      </g>
    )}
    {gearId === 'lasso' && (
      <g>
        <ellipse cx="18" cy="18" rx="8" ry="10" fill="none" stroke="#D97706" strokeWidth="2.6" />
        <ellipse cx="18" cy="18" rx="5.2" ry="7" fill="none" stroke="#F59E0B" strokeWidth="1.4" />
        <line x1="10" y1="10" x2="22" y2="8" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    )}
    {gearId === 'honeyJar' && (
      <g>
        <rect x="11" y="12" width="14" height="16" rx="4" fill="#FBBF24" stroke="#92400E" strokeWidth="1.3" />
        <rect x="12" y="9" width="12" height="4" rx="1.2" fill="#D97706" stroke="#78350F" strokeWidth="1" />
        <path d="M12 17 Q18 20 24 17" fill="none" stroke="#FEF08A" strokeWidth="2" />
      </g>
    )}
    {gearId === 'carrotBunch' && (
      <g>
        <path d="M15 11 Q13 6 10 7 M18 10 Q18 5 19 5 M21 11 Q23 6 26 7" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
        <path d="M13 11 H23 L18 29 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    )}
    {gearId === 'camera' && (
      <g>
        <rect x="8" y="13" width="20" height="14" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
        <rect x="14" y="10" width="8" height="3.2" rx="1" fill="#475569" />
        <circle cx="18" cy="20" r="4.5" fill="#38BDF8" stroke="#E2E8F0" strokeWidth="1.5" />
      </g>
    )}
    {gearId === 'pieBasket' && (
      <g>
        <ellipse cx="18" cy="21" rx="11" ry="6.5" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
        <ellipse cx="18" cy="19" rx="9" ry="4.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1" />
        <path d="M11 18 H25 M13 16 L23 22 M23 16 L13 22" stroke="#D97706" strokeWidth="1.2" />
      </g>
    )}
    {gearId === 'trophy' && (
      <g>
        <path d="M11 9 H25 L22 20 Q18 23 14 20 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.3" strokeLinejoin="round" />
        <rect x="16.5" y="21" width="3" height="4.5" fill="#D97706" />
        <rect x="13" y="25.5" width="10" height="3.5" rx="1" fill="#78350F" />
      </g>
    )}
  </svg>
);

/** Visual mini-icon for each boot style — unmistakable Cowboy Boots vs Mud/Rain/Work Boots */
const BootsMiniIcon: React.FC<{ styleId: FarmerBootsStyle; color: string; trim: string }> = ({
  styleId,
  color,
  trim,
}) => {
  const isCowboy =
    styleId === 'cowboyBoots' ||
    styleId === 'pinkCowboyBoots' ||
    styleId === 'blackCowboyBoots' ||
    styleId === 'goldSpurs';
  const isSneaker = styleId === 'farmSneakers';
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      {isSneaker ? (
        <g>
          <path d="M8 18 H19 L28 22.5 C29.5 23.2 29.5 27 27 27.5 H8 Z" fill={color} stroke="#2B241A" strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="8" y="24.5" width="21" height="3.2" rx="1.2" fill={trim} stroke="#2B241A" strokeWidth="1" />
          <path d="M13 19 H17 M14 21.5 H18" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      ) : (
        <>
          <path
            d={
              isCowboy
                ? 'M11 7 Q16 9.5 21 7 L21 21 L27.5 23.2 C29.5 24 29.5 27.5 27 28 H10.5 V7 Z'
                : 'M11 8 H21 V21.5 L27 23 C29 23.6 29 27.5 26.5 28 H10.5 V8 Z'
            }
            fill={color}
            stroke="#2B241A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="11" y="9" width="10" height="3" rx="1" fill={trim} />
          {isCowboy && (
            <>
              <path d="M13 15.5 L16 18.5 L19 15.5" fill="none" stroke={trim} strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="16" cy="13.5" r="1.3" fill={trim} />
              {styleId === 'goldSpurs' && (
                <circle cx="8.5" cy="25" r="2.2" fill="#FACC15" stroke="#78350F" strokeWidth="0.9" />
              )}
            </>
          )}
          {styleId === 'workBoots' && (
            <path d="M13.5 15 H18.5 M13.5 18.5 H18.5" stroke="#FBF7EE" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </>
      )}
    </svg>
  );
};

/** Visual mini-icon for each hairstyle */
const HairMiniIcon: React.FC<{ styleId: FarmerHairStyle; hairColor: FarmerHairColor }> = ({
  styleId,
  hairColor,
}) => {
  const hair = HAIR_COLOR_PALETTE[hairColor];
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      <circle cx="18" cy="20" r="8" fill="#F5CBA7" stroke="#2B241A" strokeWidth="1.2" />
      {styleId === 'pigtails' && (
        <g fill={hair.base} stroke={hair.outline} strokeWidth="1">
          <circle cx="8" cy="20" r="4" />
          <circle cx="28" cy="20" r="4" />
        </g>
      )}
      {styleId === 'spaceBuns' && (
        <g fill={hair.base} stroke={hair.outline} strokeWidth="1">
          <circle cx="10" cy="11" r="4" />
          <circle cx="26" cy="11" r="4" />
        </g>
      )}
      {styleId === 'ponytail' && (
        <ellipse cx="26" cy="20" rx="3.2" ry="5.2" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
      {styleId === 'braids' && (
        <g fill={hair.base} stroke={hair.outline} strokeWidth="0.9">
          <circle cx="9.5" cy="22" r="2.3" />
          <circle cx="9.5" cy="26.5" r="2.3" />
          <circle cx="26.5" cy="22" r="2.3" />
          <circle cx="26.5" cy="26.5" r="2.3" />
        </g>
      )}
      {styleId === 'longWavy' && (
        <path d="M9 18 C7 24, 7 30, 12 31 H24 C29 30, 29 24, 27 18 Z" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
      {styleId === 'bob' && (
        <path d="M9 18 C8 25, 11 27, 13 26 H23 C25 27, 28 25, 27 18 Z" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
      {styleId === 'afro' && (
        <circle cx="18" cy="17" r="10.5" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
      {styleId === 'curly' && (
        <g fill={hair.base} stroke={hair.outline} strokeWidth="1">
          <circle cx="10" cy="16" r="3.6" />
          <circle cx="26" cy="16" r="3.6" />
          <circle cx="18" cy="12" r="5" />
        </g>
      )}
      {styleId === 'spiky' && (
        <path d="M10 17 L9 10 L14 13 L18 7 L22 13 L27 10 L26 17 Z" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
      {styleId !== 'bald' && (
        <path d="M10 18 C10 10, 26 10, 26 18 C22 14, 14 14, 10 18 Z" fill={hair.base} stroke={hair.outline} strokeWidth="1" />
      )}
    </svg>
  );
};

/** Visual mini-icon for each face expression */
const FaceMiniIcon: React.FC<{ styleId: FarmerFaceStyle; skinTone: FarmerSkinTone }> = ({
  styleId,
  skinTone,
}) => {
  const skin = SKIN_TONE_PALETTE[skinTone];
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      <circle cx="18" cy="18" r="10.5" fill={skin.base} stroke="#2B241A" strokeWidth="1.2" />
      {styleId === 'sunglasses' ? (
        <g>
          <rect x="10" y="13.5" width="7" height="4.8" rx="1.4" fill="#1E293B" />
          <rect x="19" y="13.5" width="7" height="4.8" rx="1.4" fill="#1E293B" />
          <line x1="17" y1="15.5" x2="19" y2="15.5" stroke="#0F172A" strokeWidth="1.4" />
        </g>
      ) : styleId === 'blushSmile' ? (
        <>
          <path d="M12 16 Q14.2 13.5 16.4 16" fill="none" stroke="#2B241A" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M19.6 16 Q21.8 13.5 24 16" fill="none" stroke="#2B241A" strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : styleId === 'wink' ? (
        <>
          <circle cx="14" cy="16" r="1.4" fill="#2B241A" />
          <path d="M19.5 16 Q22 13.8 24.5 16" fill="none" stroke="#2B241A" strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : styleId === 'starry' ? (
        <>
          <circle cx="14" cy="16" r="2.2" fill="#1E1B18" />
          <circle cx="22" cy="16" r="2.2" fill="#1E1B18" />
          <circle cx="14" cy="16" r="0.9" fill="#FDE047" />
          <circle cx="22" cy="16" r="0.9" fill="#FDE047" />
        </>
      ) : (
        <>
          <circle cx="14" cy="16" r="1.4" fill="#2B241A" />
          <circle cx="22" cy="16" r="1.4" fill="#2B241A" />
        </>
      )}
      {styleId === 'glasses' && (
        <g fill="none" stroke="#5C3317" strokeWidth="1.2">
          <circle cx="14" cy="16" r="3" />
          <circle cx="22" cy="16" r="3" />
          <line x1="17" y1="16" x2="19" y2="16" />
        </g>
      )}
      {(styleId === 'rosy' || styleId === 'blushSmile') && (
        <>
          <circle cx="11.5" cy="19.5" r="2" fill={skin.blush} opacity="0.75" />
          <circle cx="24.5" cy="19.5" r="2" fill={skin.blush} opacity="0.75" />
        </>
      )}
      {styleId === 'freckles' && (
        <g fill="#9A5B32">
          <circle cx="11.5" cy="19" r="0.7" />
          <circle cx="13" cy="20" r="0.7" />
          <circle cx="23" cy="20" r="0.7" />
          <circle cx="24.5" cy="19" r="0.7" />
        </g>
      )}
      {styleId === 'mustache' && (
        <path d="M18 20 Q14 18 12 21 Q15 22.5 18 21.2 Q21 22.5 24 21 Q22 18 18 20 Z" fill="#5C3317" />
      )}
      {styleId === 'cheerful' ? (
        <path d="M14 21 Q18 25.5 22 21 Z" fill="#B91C1C" stroke="#2B241A" strokeWidth="1" />
      ) : (
        <path d="M14.5 21.5 Q18 24.5 21.5 21.5" fill="none" stroke="#2B241A" strokeWidth="1.4" strokeLinecap="round" />
      )}
    </svg>
  );
};

const CATEGORIES: { id: BuilderCategory; label: string }[] = [
  { id: 'outfit', label: 'Uniforms' },
  { id: 'hat', label: 'Hat' },
  { id: 'gear', label: 'Farm Gear' },
  { id: 'boots', label: 'Boots' },
  { id: 'hair', label: 'Hair' },
  { id: 'face', label: 'Face' },
  { id: 'body', label: 'Body' },
];

export const CustomFarmerBuilder: React.FC<CustomFarmerBuilderProps> = ({
  value,
  onChange,
  title = 'Your Meadowfarm Farmer',
  subtitle = 'Pick uniforms, overalls, farm gear, hats, cowboy boots, hair & face!',
  extraPresets = [],
}) => {
  const [category, setCategory] = useState<BuilderCategory>('outfit');
  const farmer = sanitizeCustomFarmer(value);

  const patch = (partial: Partial<CustomFarmerAvatar>) => {
    onChange({ ...farmer, ...partial });
  };

  const presets = [...extraPresets, ...FARMER_STYLE_PRESETS];

  const outfitLabel =
    OUTFIT_STYLE_OPTIONS.find((o) => o.id === farmer.outfitStyle)?.label ?? 'Overalls';
  const hatLabel = HAT_STYLE_OPTIONS.find((h) => h.id === farmer.hatStyle)?.label ?? 'Straw Hat';
  const gearLabel = GEAR_OPTIONS.find((g) => g.id === (farmer.gear || 'none'))?.label ?? 'Hands Free';
  const bootsLabel =
    BOOTS_STYLE_OPTIONS.find((b) => b.id === farmer.bootsStyle)?.label ?? 'Mud Boots';
  const hairLabel = HAIR_STYLE_OPTIONS.find((h) => h.id === farmer.hairStyle)?.label ?? 'Short Crop';
  const faceLabel = FACE_STYLE_OPTIONS.find((f) => f.id === farmer.faceStyle)?.label ?? 'Sweet Smile';
  const skinLabel = SKIN_TONE_PALETTE[farmer.skinTone]?.label ?? 'Warm Honey';

  const cycleCategoryItem = (dir: -1 | 1) => {
    const cycle = <T,>(items: readonly T[], current: T): T => {
      const idx = items.indexOf(current);
      const safeIdx = idx === -1 ? 0 : idx;
      return items[(safeIdx + dir + items.length) % items.length];
    };
    if (category === 'outfit') {
      patch({ outfitStyle: cycle(OUTFIT_STYLE_OPTIONS.map((o) => o.id), farmer.outfitStyle) });
    } else if (category === 'hat') {
      patch({ hatStyle: cycle(HAT_STYLE_OPTIONS.map((h) => h.id), farmer.hatStyle) });
    } else if (category === 'gear') {
      patch({ gear: cycle(GEAR_OPTIONS.map((g) => g.id), farmer.gear || 'none') });
    } else if (category === 'boots') {
      patch({ bootsStyle: cycle(BOOTS_STYLE_OPTIONS.map((b) => b.id), farmer.bootsStyle) });
    } else if (category === 'hair') {
      patch({ hairStyle: cycle(HAIR_STYLE_OPTIONS.map((h) => h.id), farmer.hairStyle) });
    } else if (category === 'face') {
      patch({ faceStyle: cycle(FACE_STYLE_OPTIONS.map((f) => f.id), farmer.faceStyle) });
    } else {
      patch({
        skinTone: cycle(Object.keys(SKIN_TONE_PALETTE) as FarmerSkinTone[], farmer.skinTone),
      });
    }
  };

  const activeCategoryLabel =
    category === 'outfit'
      ? outfitLabel
      : category === 'hat'
      ? hatLabel
      : category === 'gear'
      ? gearLabel
      : category === 'boots'
      ? bootsLabel
      : category === 'hair'
      ? hairLabel
      : category === 'face'
      ? faceLabel
      : skinLabel;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-3.5 items-start">
      {/* Sticky Live Avatar Preview Stage — ALWAYS visible while toggling any category! */}
      <div className="sticky top-0 z-20 md:self-start rounded-2xl border-2 border-[#C5DCBE] bg-[#F4ECDC] p-3 shadow-md space-y-2.5">
        <div className="flex flex-row md:flex-col items-center gap-3">
          <div className="shrink-0 relative">
            <CustomFarmerPortrait
              farmer={farmer}
              className="w-24 h-32 sm:w-28 sm:h-36 md:w-40 md:h-48"
              showBackdrop
            />
            <span className="absolute top-1.5 left-1.5 rounded-md bg-[#2D5A27]/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-xs">
              Live
            </span>
          </div>

          <div className="flex-1 min-w-0 w-full text-left md:text-center space-y-1.5">
            <div className="text-xs font-bold text-[#2D5A27] truncate">{title}</div>
            <p className="hidden md:block text-[11px] font-medium text-[#5C4B3A] leading-snug">
              {subtitle}
            </p>

            {/* Quick Prev / Next Cycler for current category right next to avatar */}
            <div className="flex items-center justify-between gap-1 rounded-xl border border-[#D5C6AA] bg-white px-1.5 py-1">
              <button
                type="button"
                onClick={() => cycleCategoryItem(-1)}
                aria-label="Previous look in category"
                className="min-h-[30px] min-w-[30px] rounded-lg hover:bg-[#EFE6D4] flex items-center justify-center text-[#263A1F] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-bold text-[#263A1F] truncate px-1">
                {activeCategoryLabel}
              </span>
              <button
                type="button"
                onClick={() => cycleCategoryItem(1)}
                aria-label="Next look in category"
                className="min-h-[30px] min-w-[30px] rounded-lg hover:bg-[#EFE6D4] flex items-center justify-center text-[#263A1F] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[10px] font-semibold text-[#5C4B3A] leading-tight line-clamp-2">
              {outfitLabel} · {hatLabel} · {gearLabel} · {bootsLabel}
            </div>
          </div>
        </div>

        {/* Mix & Match + Quick Presets */}
        <div className="space-y-1.5 pt-1 border-t border-[#DFD2B8]">
          <button
            type="button"
            onClick={() => onChange(createRandomCustomFarmer(true))}
            className="w-full min-h-[34px] px-3 py-1 rounded-xl border border-[#C9B38A] bg-white text-xs font-bold text-[#263A1F] hover:bg-[#FAF4E8] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Mix &amp; Match!</span>
          </button>
          <div className="flex flex-wrap gap-1 justify-start md:justify-center max-h-[76px] overflow-y-auto farm-scroll pr-0.5">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => patch(preset.patch)}
                className="min-h-[28px] px-2 py-0.5 rounded-lg border border-[#D5C6AA] bg-[#FFFDF8] hover:bg-[#EDF7EA] hover:border-[#8CB883] text-[10px] font-bold text-[#3F3326] cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Category Bar + Scrollable Options */}
      <div className="min-w-0 space-y-2.5">
        {/* Visual Category Bar */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[50px] px-1.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  active
                    ? 'bg-[#2D5A27] text-white shadow-xs'
                    : 'border border-[#D5C6AA] bg-white text-[#4A3D2C] hover:bg-[#F5EFE2]'
                }`}
              >
                <CategoryTabIcon id={cat.id} active={active} />
                <span className="leading-tight truncate max-w-full">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Category Options */}
        <div className="rounded-xl border border-[#E5D9C3] bg-white p-3 space-y-3 md:max-h-[380px] md:overflow-y-auto farm-scroll">
          {category === 'hair' && (
            <>
              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                  Hair Color ({Object.keys(HAIR_COLOR_PALETTE).length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(HAIR_COLOR_PALETTE) as FarmerHairColor[]).map((colorId) => {
                    const swatch = HAIR_COLOR_PALETTE[colorId];
                    const selected = farmer.hairColor === colorId;
                    return (
                      <button
                        key={colorId}
                        type="button"
                        onClick={() => patch({ hairColor: colorId })}
                        title={swatch.label}
                        className={`min-h-[38px] px-2.5 py-1 rounded-xl border flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#5C4B3A] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#2B241A]/30 shrink-0"
                          style={{ backgroundColor: swatch.base }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                  Hair Style ({HAIR_STYLE_OPTIONS.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {HAIR_STYLE_OPTIONS.map((opt) => {
                    const selected = farmer.hairStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ hairStyle: opt.id })}
                        className={`min-h-[46px] px-2 py-1 rounded-xl border flex items-center gap-2 text-left text-xs font-bold cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <HairMiniIcon styleId={opt.id} hairColor={farmer.hairColor} />
                        <span className="leading-tight">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {category === 'face' && (
            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                Face &amp; Expression ({FACE_STYLE_OPTIONS.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FACE_STYLE_OPTIONS.map((opt) => {
                  const selected = farmer.faceStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patch({ faceStyle: opt.id })}
                      className={`min-h-[48px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-left text-xs font-bold cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      <FaceMiniIcon styleId={opt.id} skinTone={farmer.skinTone} />
                      <span className="leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {category === 'body' && (
            <>
              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Skin Tone</div>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(SKIN_TONE_PALETTE) as FarmerSkinTone[]).map((toneId) => {
                    const swatch = SKIN_TONE_PALETTE[toneId];
                    const selected = farmer.skinTone === toneId;
                    return (
                      <button
                        key={toneId}
                        type="button"
                        onClick={() => patch({ skinTone: toneId })}
                        title={swatch.label}
                        className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#5C4B3A] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-[#2B241A]/30 shrink-0"
                          style={{ backgroundColor: swatch.base }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Farmer Build</div>
                <div className="grid grid-cols-3 gap-2">
                  {BODY_BUILD_OPTIONS.map((opt) => {
                    const selected = farmer.bodyBuild === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ bodyBuild: opt.id })}
                        className={`min-h-[50px] px-2 py-2 rounded-xl border text-center cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[10px] font-medium text-[#6B5B4A]">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {category === 'outfit' && (
            <>
              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                  Outfit Color ({Object.keys(OUTFIT_COLOR_PALETTE).length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(OUTFIT_COLOR_PALETTE) as FarmerOutfitColor[]).map((colorId) => {
                    const swatch = OUTFIT_COLOR_PALETTE[colorId];
                    const selected = farmer.outfitColor === colorId;
                    return (
                      <button
                        key={colorId}
                        type="button"
                        onClick={() => patch({ outfitColor: colorId })}
                        className={`min-h-[36px] px-2 py-1 rounded-xl border flex items-center gap-1.5 text-[11px] font-bold cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#5C4B3A] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#2B241A]/30 shrink-0"
                          style={{ backgroundColor: swatch.main }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                  Uniforms, Overalls &amp; Farm Outfits ({OUTFIT_STYLE_OPTIONS.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OUTFIT_STYLE_OPTIONS.map((opt) => {
                    const selected = farmer.outfitStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ outfitStyle: opt.id })}
                        className={`min-h-[52px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-left text-xs font-bold cursor-pointer ${
                          selected
                            ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                            : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                        }`}
                      >
                        <OutfitMiniIcon styleId={opt.id} color={farmer.outfitColor} />
                        <span className="leading-tight">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {category === 'hat' && (
            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                Uniform Caps, Hard Hats &amp; Ranch Hats ({HAT_STYLE_OPTIONS.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {HAT_STYLE_OPTIONS.map((opt) => {
                  const selected = farmer.hatStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patch({ hatStyle: opt.id })}
                      className={`min-h-[52px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-left text-xs font-bold cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      <HatMiniIcon styleId={opt.id} color={farmer.outfitColor} />
                      <span className="leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {category === 'gear' && (
            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                Cool Farm Gear &amp; Handheld Tools ({GEAR_OPTIONS.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GEAR_OPTIONS.map((opt) => {
                  const selected = (farmer.gear || 'none') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patch({ gear: opt.id })}
                      className={`min-h-[54px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-left cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      <GearMiniIcon gearId={opt.id} />
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-tight">{opt.label}</div>
                        <div className="text-[10px] font-medium text-[#6B5B4A] truncate">{opt.tag}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {category === 'boots' && (
            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">
                Cowboy &amp; Farm Boots ({BOOTS_STYLE_OPTIONS.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BOOTS_STYLE_OPTIONS.map((opt) => {
                  const selected = farmer.bootsStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patch({ bootsStyle: opt.id })}
                      className={`min-h-[52px] px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-left text-xs font-bold cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      <BootsMiniIcon styleId={opt.id} color={opt.color} trim={opt.trim} />
                      <span className="leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
