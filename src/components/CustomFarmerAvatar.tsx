import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  CustomFarmerAvatar,
  FarmerBodyBuild,
  FarmerBootsStyle,
  FarmerFaceStyle,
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
  auburn: { label: 'Auburn', base: '#A63A1E', highlight: '#C95434', outline: '#6E220E' },
  black: { label: 'Midnight', base: '#1E1B18', highlight: '#3A342E', outline: '#0F0D0B' },
  silver: { label: 'Silver', base: '#9CA3AF', highlight: '#D1D5DB', outline: '#4B5563' },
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
};

export const BODY_BUILD_OPTIONS: { id: FarmerBodyBuild; label: string; desc: string }[] = [
  { id: 'petite', label: 'Little Sprout', desc: 'Compact & nimble' },
  { id: 'classic', label: 'Classic', desc: 'Everyday farmer' },
  { id: 'sturdy', label: 'Sturdy', desc: 'Strong barn helper' },
];

export const HAIR_STYLE_OPTIONS: { id: FarmerHairStyle; label: string }[] = [
  { id: 'short', label: 'Short Crop' },
  { id: 'curly', label: 'Curly Puffs' },
  { id: 'pigtails', label: 'Pigtails' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'braids', label: 'Braids' },
  { id: 'afro', label: 'Fluffy Afro' },
  { id: 'bob', label: 'Cozy Bob' },
  { id: 'bald', label: 'Smooth' },
];

export const FACE_STYLE_OPTIONS: { id: FarmerFaceStyle; label: string }[] = [
  { id: 'smile', label: 'Sweet Smile' },
  { id: 'cheerful', label: 'Big Grin' },
  { id: 'rosy', label: 'Rosy Cheeks' },
  { id: 'freckles', label: 'Freckles' },
  { id: 'glasses', label: 'Farm Glasses' },
  { id: 'wink', label: 'Happy Wink' },
];

export const OUTFIT_STYLE_OPTIONS: { id: FarmerOutfitStyle; label: string }[] = [
  { id: 'overalls', label: 'Overalls' },
  { id: 'plaidOveralls', label: 'Plaid Overalls' },
  { id: 'ranchVest', label: 'Rodeo Vest' },
  { id: 'cowboyFringe', label: 'Cowboy Fringe' },
  { id: 'cowgirlSkirt', label: 'Cowgirl Skirt' },
  { id: 'rodeoChaps', label: 'Rodeo Chaps' },
  { id: 'sheriffDuster', label: 'Sheriff Coat' },
  { id: 'farmDress', label: 'Apron Dress' },
  { id: 'barnJacket', label: 'Barn Jacket' },
];

export const HAT_STYLE_OPTIONS: { id: FarmerHatStyle; label: string }[] = [
  { id: 'straw', label: 'Straw Hat' },
  { id: 'cowboy', label: 'Cowboy Hat' },
  { id: 'cowgirlPink', label: 'Pink Cowgirl' },
  { id: 'cowboyBlack', label: 'Black Rancher' },
  { id: 'sunbonnet', label: 'Sunbonnet' },
  { id: 'cap', label: 'Farm Cap' },
  { id: 'flowerCrown', label: 'Flower Crown' },
  { id: 'none', label: 'No Hat' },
];

export const BOOTS_STYLE_OPTIONS: { id: FarmerBootsStyle; label: string; color: string; trim: string }[] = [
  { id: 'cowboyBoots', label: 'Cowboy Boots', color: '#8C4A22', trim: '#EAB308' },
  { id: 'pinkCowboyBoots', label: 'Pink Cowgirl Boots', color: '#DB2777', trim: '#FDE047' },
  { id: 'blackCowboyBoots', label: 'Black Rodeo Boots', color: '#292524', trim: '#FACC15' },
  { id: 'mudBoots', label: 'Mud Boots', color: '#2D6A3E', trim: '#FACC15' },
  { id: 'rainBoots', label: 'Rain Boots', color: '#EAB308', trim: '#DC2626' },
  { id: 'workBoots', label: 'Work Boots', color: '#6B4226', trim: '#D6B892' },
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
  };
}

export function createRandomCustomFarmer(): CustomFarmerAvatar {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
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
                cfg.outfitStyle === 'rodeoChaps'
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
                cfg.outfitStyle === 'rodeoChaps'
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
            cfg.bootsStyle === 'blackCowboyBoots';
          return (
            <g key={side}>
              <rect
                x={bx - legW / 2 - 1}
                y={bootY - 4}
                width={legW + 2}
                height="13"
                rx="3"
                fill={boots.color}
                stroke="#2B241A"
                strokeWidth="1.4"
              />
              {/* Boot cuff / detail */}
              <rect
                x={bx - legW / 2 - 1}
                y={bootY - 4}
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
                fill={boots.color}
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
                </>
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
            cfg.outfitStyle === 'sheriffDuster'
              ? outfit.main
              : cfg.outfitStyle === 'plaidOveralls' || cfg.outfitStyle === 'rodeoChaps'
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
              {cfg.outfitStyle === 'cowboyFringe' && (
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
                fill={skin.base}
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
          rx={cfg.faceStyle === 'rosy' ? 4.4 : 3.2}
          ry={cfg.faceStyle === 'rosy' ? 2.7 : 1.9}
          fill={skin.blush}
          opacity={cfg.faceStyle === 'rosy' ? 0.72 : 0.42}
        />
        <ellipse
          cx={cx + 11.5}
          cy={headY + 4.5}
          rx={cfg.faceStyle === 'rosy' ? 4.4 : 3.2}
          ry={cfg.faceStyle === 'rosy' ? 2.7 : 1.9}
          fill={skin.blush}
          opacity={cfg.faceStyle === 'rosy' ? 0.72 : 0.42}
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

        {/* Glasses */}
        {cfg.faceStyle === 'glasses' && (
          <g fill="rgba(255,255,255,0.22)" stroke="#5C3317" strokeWidth="1.6">
            <circle cx={cx - 7} cy={headY - 1} r="5.5" />
            <circle cx={cx + 7} cy={headY - 1} r="5.5" />
            <line x1={cx - 1.5} y1={headY - 1} x2={cx + 1.5} y2={headY - 1} />
          </g>
        )}

        {/* Mouth */}
        {cfg.faceStyle === 'cheerful' ? (
          <path
            d={`M ${cx - 6.5} ${headY + 6.5} Q ${cx} ${headY + 14.5} ${cx + 6.5} ${headY + 6.5} Z`}
            fill="#B91C1C"
            stroke="#2B241A"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d={`M ${cx - 6} ${headY + 7} Q ${cx} ${headY + 12.5} ${cx + 6} ${headY + 7}`}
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
      </g>
    </svg>
  );
};

type BuilderCategory = 'outfit' | 'hat' | 'boots' | 'hair' | 'face' | 'body';

interface CustomFarmerBuilderProps {
  value: CustomFarmerAvatar;
  onChange: (next: CustomFarmerAvatar) => void;
}

/** Picture icons on every dress-up tab so younger kids spot Overalls, Hat & Cowboy Boots right away */
const CategoryTabIcon: React.FC<{ id: BuilderCategory; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#FFFFFF' : '#4A3D2C';
  if (id === 'outfit') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
        {/* Denim overalls icon */}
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
      {styleId === 'none' && (
        <g>
          <circle cx="18" cy="18" r="8.5" fill="none" stroke="#9A856D" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <line x1="12.5" y1="23.5" x2="23.5" y2="12.5" stroke="#9A856D" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

/** Visual mini-icon for each boot style — unmistakable Cowboy Boots vs Mud/Rain/Work Boots */
const BootsMiniIcon: React.FC<{ styleId: FarmerBootsStyle; color: string; trim: string }> = ({
  styleId,
  color,
  trim,
}) => {
  const isCowboy =
    styleId === 'cowboyBoots' || styleId === 'pinkCowboyBoots' || styleId === 'blackCowboyBoots';
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FBF7EE" stroke="#E5D9C3" strokeWidth="1.2" />
      {/* Shaped boot silhouette */}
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
      {/* Top cuff */}
      <rect x="11" y="9" width="10" height="3" rx="1" fill={trim} />
      {/* Western stitching + star on cowboy boots */}
      {isCowboy && (
        <>
          <path d="M13 15.5 L16 18.5 L19 15.5" fill="none" stroke={trim} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16" cy="13.5" r="1.3" fill={trim} />
        </>
      )}
      {styleId === 'workBoots' && (
        <path d="M13.5 15 H18.5 M13.5 18.5 H18.5" stroke="#FBF7EE" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
};

const CATEGORIES: { id: BuilderCategory; label: string }[] = [
  { id: 'outfit', label: 'Overalls' },
  { id: 'hat', label: 'Hat' },
  { id: 'boots', label: 'Boots' },
  { id: 'hair', label: 'Hair' },
  { id: 'face', label: 'Face' },
  { id: 'body', label: 'Body' },
];

export const CustomFarmerBuilder: React.FC<CustomFarmerBuilderProps> = ({ value, onChange }) => {
  const [category, setCategory] = useState<BuilderCategory>('outfit');
  const farmer = sanitizeCustomFarmer(value);

  const patch = (partial: Partial<CustomFarmerAvatar>) => {
    onChange({ ...farmer, ...partial });
  };

  return (
    <div className="space-y-3">
      {/* Live Preview Card + Surprise Mix & Match */}
      <div className="flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-[#DFD2B8] bg-[#F4ECDC] p-3">
        <div className="shrink-0">
          <CustomFarmerPortrait farmer={farmer} className="w-28 h-36 sm:w-32 sm:h-40" showBackdrop />
        </div>
        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
          <div>
            <div className="text-xs font-bold text-[#2D5A27]">Your Meadowfarm Farmer</div>
            <p className="text-[11px] font-medium text-[#5C4B3A] leading-snug mt-0.5">
              Tap pictures to pick overalls, cowboy outfits, hats, cowboy boots, hair, and face — your farmer walks right on your farm!
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(createRandomCustomFarmer())}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#C9B38A] bg-white text-xs font-bold text-[#263A1F] hover:bg-[#FAF4E8] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Mix &amp; Match!</span>
          </button>
        </div>
      </div>

      {/* Visual Category Bar — Icons + Labels so young kids immediately see Overalls, Hat & Boots */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[50px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                active
                  ? 'bg-[#2D5A27] text-white shadow-xs'
                  : 'border border-[#D5C6AA] bg-white text-[#4A3D2C] hover:bg-[#F5EFE2]'
              }`}
            >
              <CategoryTabIcon id={cat.id} active={active} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Category Options */}
      <div className="rounded-xl border border-[#E5D9C3] bg-white p-3 space-y-3">
        {category === 'hair' && (
          <>
            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Hair Color</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(HAIR_COLOR_PALETTE) as FarmerHairColor[]).map((colorId) => {
                  const swatch = HAIR_COLOR_PALETTE[colorId];
                  const selected = farmer.hairColor === colorId;
                  return (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() => patch({ hairColor: colorId })}
                      title={swatch.label}
                      className={`min-h-[40px] px-2.5 py-1 rounded-xl border flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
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
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Hair Style</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {HAIR_STYLE_OPTIONS.map((opt) => {
                  const selected = farmer.hairStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patch({ hairStyle: opt.id })}
                      className={`min-h-[40px] px-2 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {category === 'face' && (
          <div>
            <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Face &amp; Expression</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FACE_STYLE_OPTIONS.map((opt) => {
                const selected = farmer.faceStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patch({ faceStyle: opt.id })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      selected
                        ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                        : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#4A3D2C] hover:bg-[#F4ECDC]'
                    }`}
                  >
                    {opt.label}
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
                Overalls &amp; Cowboy Outfits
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

            <div>
              <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Outfit Color</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(OUTFIT_COLOR_PALETTE) as FarmerOutfitColor[]).map((colorId) => {
                  const swatch = OUTFIT_COLOR_PALETTE[colorId];
                  const selected = farmer.outfitColor === colorId;
                  return (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() => patch({ outfitColor: colorId })}
                      className={`min-h-[40px] px-2.5 py-1 rounded-xl border flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                        selected
                          ? 'border-[#2D5A27] bg-[#E8F3E5] text-[#263A1F] ring-2 ring-[#2D5A27]/30'
                          : 'border-[#E2D6BE] bg-[#FBF7EE] text-[#5C4B3A] hover:bg-[#F4ECDC]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-[#2B241A]/30 shrink-0"
                        style={{ backgroundColor: swatch.main }}
                      />
                      <span>{swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {category === 'hat' && (
          <div>
            <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Farm &amp; Cowboy Hats</div>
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

        {category === 'boots' && (
          <div>
            <div className="text-[11px] font-bold text-[#6B5B4A] mb-1.5">Cowboy &amp; Farm Boots</div>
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
  );
};
