import {
  BOOTS_STYLE_OPTIONS,
  HAIR_COLOR_PALETTE,
  OUTFIT_COLOR_PALETTE,
  sanitizeCustomFarmer,
  SKIN_TONE_PALETTE,
} from '../components/CustomFarmerAvatar';
import { CustomFarmerAvatar } from './types';

export type FarmerTendingProp = 'none' | 'bucket' | 'hay' | 'wateringCan' | 'brush' | 'lantern';

export interface FarmerCanvasAnimOptions {
  walkPhase: number;
  isMoving: boolean;
  facing: 1 | -1;
  isTending: boolean;
  tendingProp: FarmerTendingProp;
  elapsed: number;
  nameTag?: string;
}

export function drawCustomFarmerOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rawFarmer: Partial<CustomFarmerAvatar> | undefined,
  opts: FarmerCanvasAnimOptions
): void {
  const cfg = sanitizeCustomFarmer(rawFarmer);
  const skin = SKIN_TONE_PALETTE[cfg.skinTone];
  const hair = HAIR_COLOR_PALETTE[cfg.hairColor];
  const outfit = OUTFIT_COLOR_PALETTE[cfg.outfitColor];
  const boots = BOOTS_STYLE_OPTIONS.find((b) => b.id === cfg.bootsStyle) ?? BOOTS_STYLE_OPTIONS[0];

  const torsoW = cfg.bodyBuild === 'petite' ? 14 : cfg.bodyBuild === 'sturdy' ? 19.5 : 16.5;
  const torsoH = cfg.bodyBuild === 'petite' ? 15.5 : cfg.bodyBuild === 'sturdy' ? 18 : 17;
  const heightMult = cfg.bodyBuild === 'petite' ? 0.92 : 1;

  const stride = opts.isMoving ? Math.sin(opts.walkPhase) : 0;
  const bob = opts.isMoving
    ? Math.abs(Math.sin(opts.walkPhase)) * -2.6
    : opts.isTending
    ? Math.sin(opts.elapsed * 5.2) * -1.1
    : Math.sin(opts.elapsed * 2.2) * -0.5;
  const tendingWave = opts.isTending ? Math.sin(opts.elapsed * 6.5) * 0.42 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft ground shadow (stays grounded while farmer bobs)
  ctx.fillStyle = 'rgba(31, 46, 24, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 13, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Character body group (flipped by facing direction)
  ctx.save();
  ctx.translate(0, bob);
  ctx.scale(opts.facing, heightMult);

  const hipY = -16;
  const torsoTop = hipY - torsoH;
  const headY = torsoTop - 10;

  // Back hair layer
  ctx.fillStyle = hair.base;
  ctx.strokeStyle = hair.outline;
  ctx.lineWidth = 1;
  if (cfg.hairStyle === 'pigtails') {
    ctx.beginPath();
    ctx.arc(-11.5, headY + 2, 4.4, 0, Math.PI * 2);
    ctx.arc(11.5, headY + 2, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(-9.2, headY + 0.5, 1.6, 0, Math.PI * 2);
    ctx.arc(9.2, headY + 0.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.ellipse(-10.5, headY + 3.5, 4.2, 6.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(-8.2, headY - 0.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.hairStyle === 'braids') {
    for (const dy of [1.5, 5.5, 9.5]) {
      ctx.beginPath();
      ctx.arc(-9.5, headY + dy, 2.5, 0, Math.PI * 2);
      ctx.arc(9.5, headY + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (cfg.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.roundRect(-11, headY - 3, 22, 13, 5);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'afro') {
    ctx.beginPath();
    ctx.arc(0, headY - 3, 12, 0, Math.PI * 2);
    ctx.arc(-8.5, headY - 0.5, 6, 0, Math.PI * 2);
    ctx.arc(8.5, headY - 0.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'curly') {
    ctx.beginPath();
    ctx.arc(-8.5, headY - 1, 4.4, 0, Math.PI * 2);
    ctx.arc(8.5, headY - 1, 4.4, 0, Math.PI * 2);
    ctx.arc(0, headY - 7.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-10, headY - 2);
    ctx.lineTo(-12, headY - 9);
    ctx.lineTo(-6, headY - 7);
    ctx.lineTo(-4, headY - 13);
    ctx.lineTo(0, headY - 8.5);
    ctx.lineTo(4, headY - 13);
    ctx.lineTo(6, headY - 7);
    ctx.lineTo(12, headY - 9);
    ctx.lineTo(10, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'longWavy') {
    ctx.beginPath();
    ctx.roundRect(-11.5, headY - 3, 23, 19, 6);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'spaceBuns') {
    ctx.beginPath();
    ctx.arc(-8.5, headY - 8.2, 4.2, 0, Math.PI * 2);
    ctx.arc(8.5, headY - 8.2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hairStyle === 'sidePart') {
    ctx.beginPath();
    ctx.arc(0, headY - 2, 10.2, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.stroke();
  }

  // Animated Legs & Boots
  const pantsColor =
    cfg.outfitStyle === 'farmDress' || cfg.outfitStyle === 'cowgirlSkirt'
      ? skin.base
      : cfg.outfitStyle === 'rodeoChaps'
      ? '#B46831'
      : cfg.outfitStyle === 'barnJacket' ||
        cfg.outfitStyle === 'ranchVest' ||
        cfg.outfitStyle === 'cowboyFringe' ||
        cfg.outfitStyle === 'sheriffDuster' ||
        cfg.outfitStyle === 'rodeoStar' ||
        cfg.outfitStyle === 'harvestUniform' ||
        cfg.outfitStyle === 'marketApron' ||
        cfg.outfitStyle === 'shearerGear' ||
        cfg.outfitStyle === 'gardenHoodie' ||
        cfg.outfitStyle === 'fairChampion' ||
        cfg.outfitStyle === 'scarecrowPatch'
      ? '#365880'
      : outfit.main;

  const isSneaker = cfg.bootsStyle === 'farmSneakers';

  const drawLeg = (side: -1 | 1, swing: number) => {
    ctx.save();
    ctx.translate(side * 4.2, hipY);
    ctx.rotate(swing * 0.42);

    // Leg
    ctx.fillStyle = pantsColor;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2.6, 0, 5.2, 11.5, 2);
    ctx.fill();
    ctx.stroke();

    // Boot shaft
    ctx.fillStyle = boots.color;
    ctx.beginPath();
    ctx.roundRect(-3, isSneaker ? 11 : 8.5, 6, isSneaker ? 3.8 : 6.2, 1.5);
    ctx.fill();
    ctx.stroke();

    // Boot trim
    ctx.fillStyle = boots.trim;
    ctx.fillRect(-2.9, isSneaker ? 13.5 : 8.5, 5.8, 1.8);

    // Boot toe
    ctx.fillStyle = isSneaker ? '#FFFFFF' : boots.color;
    ctx.beginPath();
    ctx.ellipse(1.4, 15, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (cfg.bootsStyle === 'goldSpurs') {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-3.5, 13.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  drawLeg(-1, -stride);
  drawLeg(1, stride);

  // Back Arm
  const sleeveColor =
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

  ctx.save();
  ctx.translate(-torsoW / 2 + 1, torsoTop + 3.5);
  ctx.rotate(opts.isMoving ? stride * 0.45 : -0.15);
  ctx.fillStyle = sleeveColor;
  ctx.strokeStyle = '#2B241A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-2.4, 0, 4.8, 11.5, 2.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cfg.outfitStyle === 'beeKeeper' ? '#FEF3C7' : skin.base;
  ctx.beginPath();
  ctx.arc(0, 12.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso & Farming Outfit
  const left = -torsoW / 2;
  ctx.strokeStyle = '#2B241A';
  ctx.lineWidth = 1.1;

  if (cfg.outfitStyle === 'farmDress') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH * 0.55, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.moveTo(left + 1.5, torsoTop + 4);
    ctx.lineTo(left + torsoW - 1.5, torsoTop + 4);
    ctx.lineTo(left + torsoW + 4.2, hipY + 5.5);
    ctx.quadraticCurveTo(0, hipY + 8, left - 4.2, hipY + 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Apron front
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.roundRect(-torsoW * 0.25, torsoTop + 8.5, torsoW * 0.5, torsoH - 4, 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'barnJacket') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left - 0.5, torsoTop, torsoW + 1, torsoH + 1.5, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = outfit.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, torsoTop + 1);
    ctx.quadraticCurveTo(0, torsoTop + 4.5, 5, torsoTop + 1);
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(1.8, torsoTop + 8, 0.9, 0, Math.PI * 2);
    ctx.arc(1.8, torsoTop + 12.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'cowgirlSkirt') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH * 0.65, 3.5);
    ctx.fill();
    ctx.stroke();
    // Red bandana
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-4, torsoTop + 0.5);
    ctx.lineTo(0, torsoTop + 5);
    ctx.lineTo(4, torsoTop + 0.5);
    ctx.closePath();
    ctx.fill();
    // Flared cowgirl skirt
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.moveTo(left + 0.5, torsoTop + torsoH * 0.55);
    ctx.lineTo(left + torsoW - 0.5, torsoTop + torsoH * 0.55);
    ctx.lineTo(left + torsoW + 4.5, hipY + 5);
    ctx.quadraticCurveTo(0, hipY + 7.5, left - 4.5, hipY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Belt & gold buckle
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, torsoTop + torsoH * 0.52, torsoW, 2.4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.2, torsoTop + torsoH * 0.52 - 0.4, 4.4, 3.2);
  } else if (cfg.outfitStyle === 'cowboyFringe') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.moveTo(left + 0.5, torsoTop + 0.5);
    ctx.lineTo(left + torsoW - 0.5, torsoTop + 0.5);
    ctx.lineTo(left + torsoW - 0.5, torsoTop + 5.5);
    ctx.lineTo(0, torsoTop + 8);
    ctx.lineTo(left + 0.5, torsoTop + 5.5);
    ctx.closePath();
    ctx.fill();
    // Fringe accent line
    ctx.strokeStyle = outfit.accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(left + 1.5, torsoTop + 7.5);
    ctx.lineTo(0, torsoTop + 9.5);
    ctx.lineTo(left + torsoW - 1.5, torsoTop + 7.5);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-3.8, torsoTop + 0.5);
    ctx.lineTo(0, torsoTop + 4.8);
    ctx.lineTo(3.8, torsoTop + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.4, hipY - 3.2, 4.8, 3.4);
  } else if (cfg.outfitStyle === 'sheriffDuster') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.fillRect(left - 0.5, torsoTop + 0.5, torsoW * 0.42, torsoH + 2.5);
    ctx.fillRect(left + torsoW * 0.58, torsoTop + 0.5, torsoW * 0.42 + 0.5, torsoH + 2.5);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-3.8, torsoTop + 0.5);
    ctx.lineTo(0, torsoTop + 5);
    ctx.lineTo(3.8, torsoTop + 0.5);
    ctx.closePath();
    ctx.fill();
    // Gold sheriff star badge
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(left + torsoW * 0.78, torsoTop + 6.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.4, hipY - 3.2, 4.8, 3.4);
  } else if (cfg.outfitStyle === 'rodeoChaps') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B46831';
    ctx.fillRect(left + 0.5, torsoTop + 1, torsoW * 0.38, torsoH - 3.5);
    ctx.fillRect(left + torsoW * 0.62, torsoTop + 1, torsoW * 0.38 - 0.5, torsoH - 3.5);
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(0, hipY - 1.6, 2.8, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'ranchVest') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.fillRect(left + 0.5, torsoTop + 1, torsoW * 0.42, torsoH - 3.5);
    ctx.fillRect(left + torsoW * 0.58, torsoTop + 1, torsoW * 0.42 - 0.5, torsoH - 3.5);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-4, torsoTop + 0.5);
    ctx.lineTo(0, torsoTop + 5.5);
    ctx.lineTo(4, torsoTop + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.4, hipY - 3.2, 4.8, 3.4);
  } else if (cfg.outfitStyle === 'harvestUniform') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.accent;
    ctx.fillRect(left + 1, torsoTop + 0.5, 4, 1.8);
    ctx.fillRect(left + torsoW - 5, torsoTop + 0.5, 4, 1.8);
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2, hipY - 3.2, 4, 3);
  } else if (cfg.outfitStyle === 'mechanicGear') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left - 0.4, torsoTop, torsoW + 0.8, torsoH + 0.8, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(left + 0.6, torsoTop + 8.5, torsoW - 1.2, 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(left + 1.5, torsoTop + 3.5, 4.5, 2.5);
  } else if (cfg.outfitStyle === 'vetScrubs') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.moveTo(-3.5, torsoTop + 0.5);
    ctx.lineTo(0, torsoTop + 5);
    ctx.lineTo(3.5, torsoTop + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(left + torsoW * 0.74, torsoTop + 6.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'irrigationGear') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left + 1.5, torsoTop + 5, torsoW - 3, torsoH - 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(left + 1.5, torsoTop + 12, torsoW - 3, 1.8);
  } else if (cfg.outfitStyle === 'marketApron') {
    ctx.fillStyle = outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left + 1.5, torsoTop + 3.5, torsoW - 3, torsoH - 2, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(-3.8, torsoTop + 9, 7.6, 4.5);
  } else if (cfg.outfitStyle === 'shearerGear') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.fillRect(left + 0.5, torsoTop + 1, torsoW * 0.42, torsoH - 3.5);
    ctx.fillRect(left + torsoW * 0.58, torsoTop + 1, torsoW * 0.42 - 0.5, torsoH - 3.5);
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.4, hipY - 3.2, 4.8, 3.4);
  } else if (cfg.outfitStyle === 'beeKeeper') {
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.main;
    ctx.fillRect(left + 1, torsoTop + 0.5, torsoW - 2, 2.5);
    ctx.fillRect(left, hipY - 2.6, torsoW, 2.4);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(3.5, torsoTop + 7, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'gardenHoodie') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.dark;
    ctx.fillRect(left + 2, torsoTop + 9.5, torsoW - 4, 5);
    ctx.fillStyle = outfit.accent;
    ctx.beginPath();
    ctx.arc(4, torsoTop + 5.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'barnRaincoat') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.moveTo(left, torsoTop);
    ctx.lineTo(left + torsoW, torsoTop);
    ctx.lineTo(left + torsoW + 2.2, hipY + 3.5);
    ctx.lineTo(left - 2.2, hipY + 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.accent;
    for (const dy of [5.5, 10, 14.5]) {
      ctx.beginPath();
      ctx.arc(0, torsoTop + dy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.outfitStyle === 'fairChampion') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(left + 1.5, torsoTop + 1);
    ctx.lineTo(left + torsoW - 1.5, hipY - 1.5);
    ctx.stroke();
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(left + torsoW * 0.76, torsoTop + 5.5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.outfitStyle === 'scarecrowPatch') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.accent;
    ctx.fillRect(left + 1.5, torsoTop + 5.5, 4.5, 4);
    ctx.fillStyle = outfit.shirt;
    ctx.fillRect(left + torsoW - 6, torsoTop + 9.5, 4.5, 4);
  } else if (cfg.outfitStyle === 'rodeoStar') {
    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.accent;
    ctx.fillRect(left + 0.5, torsoTop + 0.5, torsoW - 1, 5.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, torsoTop + 3.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(left, hipY - 2.8, torsoW, 2.6);
  } else {
    // Classic Overalls & Plaid Overalls
    ctx.fillStyle = cfg.outfitStyle === 'plaidOveralls' ? '#DC2626' : outfit.shirt;
    ctx.beginPath();
    ctx.roundRect(left, torsoTop, torsoW, torsoH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = outfit.main;
    ctx.beginPath();
    ctx.roundRect(left + 1.5, torsoTop + 5, torsoW - 3, torsoH - 5, 2.5);
    ctx.fill();
    ctx.stroke();
    // Straps
    ctx.fillRect(left + 2.5, torsoTop + 0.5, 2.5, 6);
    ctx.fillRect(left + torsoW - 5, torsoTop + 0.5, 2.5, 6);
    // Brass buttons
    ctx.fillStyle = outfit.accent;
    ctx.beginPath();
    ctx.arc(left + 3.8, torsoTop + 6.2, 1.1, 0, Math.PI * 2);
    ctx.arc(left + torsoW - 3.8, torsoTop + 6.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head
  ctx.fillStyle = skin.base;
  ctx.strokeStyle = '#2B241A';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, headY, 9.2, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face details
  ctx.fillStyle = '#2B241A';
  if (cfg.faceStyle === 'wink') {
    ctx.beginPath();
    ctx.arc(-2.5, headY - 0.5, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2.4, headY - 0.5);
    ctx.quadraticCurveTo(4.2, headY - 2.1, 6, headY - 0.5);
    ctx.stroke();
  } else if (cfg.faceStyle === 'blushSmile') {
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4.3, headY - 0.3);
    ctx.quadraticCurveTo(-2.5, headY - 2.2, -0.7, headY - 0.3);
    ctx.moveTo(2.4, headY - 0.3);
    ctx.quadraticCurveTo(4.2, headY - 2.2, 6, headY - 0.3);
    ctx.stroke();
  } else if (cfg.faceStyle === 'starry') {
    ctx.beginPath();
    ctx.arc(-2.5, headY - 0.5, 1.7, 0, Math.PI * 2);
    ctx.arc(4.2, headY - 0.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(-2.5, headY - 0.5, 0.8, 0, Math.PI * 2);
    ctx.arc(4.2, headY - 0.5, 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-2.5, headY - 0.5, 1.25, 0, Math.PI * 2);
    ctx.arc(4.2, headY - 0.5, 1.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blush
  ctx.fillStyle = skin.blush;
  ctx.globalAlpha = cfg.faceStyle === 'rosy' || cfg.faceStyle === 'blushSmile' ? 0.7 : 0.38;
  ctx.beginPath();
  ctx.ellipse(-4.6, headY + 2.3, 2, 1.2, 0, 0, Math.PI * 2);
  ctx.ellipse(6.2, headY + 2.3, 2, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (cfg.faceStyle === 'freckles') {
    ctx.fillStyle = '#9A5B32';
    ctx.beginPath();
    ctx.arc(-4.2, headY + 2, 0.55, 0, Math.PI * 2);
    ctx.arc(-5.6, headY + 2.7, 0.55, 0, Math.PI * 2);
    ctx.arc(5.5, headY + 2, 0.55, 0, Math.PI * 2);
    ctx.arc(6.8, headY + 2.7, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  if (cfg.faceStyle === 'glasses') {
    ctx.strokeStyle = '#5C3317';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-2.5, headY - 0.5, 2.7, 0, Math.PI * 2);
    ctx.moveTo(0.2, headY - 0.5);
    ctx.lineTo(1.5, headY - 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4.2, headY - 0.5, 2.7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cfg.faceStyle === 'sunglasses') {
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-6.2, headY - 2.6, 6, 4, 1.2);
    ctx.roundRect(1, headY - 2.6, 6, 4, 1.2);
    ctx.fill();
    ctx.stroke();
  }

  if (cfg.faceStyle === 'mustache') {
    ctx.fillStyle = hair.base;
    ctx.beginPath();
    ctx.ellipse(-1, headY + 2.6, 2.6, 1.1, -0.2, 0, Math.PI * 2);
    ctx.ellipse(2.8, headY + 2.6, 2.6, 1.1, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile
  ctx.strokeStyle = '#2B241A';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  if (cfg.faceStyle === 'cheerful') {
    ctx.fillStyle = '#B91C1C';
    ctx.moveTo(-2.2, headY + 3.4);
    ctx.quadraticCurveTo(1, headY + 7.2, 4.2, headY + 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.moveTo(-1.8, headY + (cfg.faceStyle === 'mustache' ? 4.4 : 3.6));
    ctx.quadraticCurveTo(1, headY + (cfg.faceStyle === 'mustache' ? 6.4 : 6.2), 3.8, headY + (cfg.faceStyle === 'mustache' ? 4.4 : 3.6));
    ctx.stroke();
  }

  // Front Hair Bangs
  if (cfg.hairStyle !== 'bald') {
    ctx.fillStyle = hair.base;
    ctx.strokeStyle = hair.outline;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 9.4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(0, headY - 5, -9.2, headY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Hats & Headwear
  if (cfg.hatStyle === 'straw') {
    ctx.fillStyle = '#F3C15A';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, headY - 7.5, 14.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(0, headY - 7.8, 7.6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7.2, headY - 8.8);
    ctx.quadraticCurveTo(0, headY - 7.3, 7.2, headY - 8.8);
    ctx.stroke();
  } else if (
    cfg.hatStyle === 'cowboy' ||
    cfg.hatStyle === 'cowgirlPink' ||
    cfg.hatStyle === 'cowboyBlack'
  ) {
    const brimCol =
      cfg.hatStyle === 'cowgirlPink'
        ? '#DB2777'
        : cfg.hatStyle === 'cowboyBlack'
        ? '#1C1917'
        : '#9A5B2C';
    const crownCol =
      cfg.hatStyle === 'cowgirlPink'
        ? '#EC4899'
        : cfg.hatStyle === 'cowboyBlack'
        ? '#292524'
        : '#B46831';
    const edgeCol =
      cfg.hatStyle === 'cowgirlPink'
        ? '#831843'
        : cfg.hatStyle === 'cowboyBlack'
        ? '#0C0A09'
        : '#451A03';
    ctx.fillStyle = brimCol;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-15, headY - 9.2);
    ctx.quadraticCurveTo(0, headY - 5.5, 15, headY - 9.2);
    ctx.quadraticCurveTo(0, headY - 8.2, -15, headY - 9.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crownCol;
    ctx.beginPath();
    ctx.moveTo(-7.5, headY - 7.8);
    ctx.lineTo(-5.5, headY - 15.2);
    ctx.quadraticCurveTo(0, headY - 13.4, 5.5, headY - 15.2);
    ctx.lineTo(7.5, headY - 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, headY - 9.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.hatStyle === 'sunbonnet') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 11.2, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'cap') {
    ctx.fillStyle = '#2D5A27';
    ctx.strokeStyle = '#1A3816';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 6.2, 9.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#23481E';
    ctx.beginPath();
    ctx.ellipse(5.5, headY - 6.5, 7.5, 2, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'flowerCrown') {
    const flowers = [
      { dx: -6.5, dy: -7.2, c: '#F472B6' },
      { dx: -2.2, dy: -8.6, c: '#FACC15' },
      { dx: 2.2, dy: -8.6, c: '#FFFFFF' },
      { dx: 6.5, dy: -7.2, c: '#FB923C' },
    ];
    for (const fl of flowers) {
      ctx.fillStyle = fl.c;
      ctx.beginPath();
      ctx.arc(fl.dx, headY + fl.dy, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(fl.dx, headY + fl.dy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.hatStyle === 'safariHat') {
    ctx.fillStyle = '#D6C29F';
    ctx.strokeStyle = '#785A32';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, headY - 7, 13.8, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E5D5B5';
    ctx.beginPath();
    ctx.arc(0, headY - 7.5, 7.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2D5A27';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7, headY - 8.5);
    ctx.quadraticCurveTo(0, headY - 7.2, 7, headY - 8.5);
    ctx.stroke();
  } else if (cfg.hatStyle === 'hardHat') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 6, 9.6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EAB308';
    ctx.beginPath();
    ctx.ellipse(2, headY - 6.2, 11.2, 2.1, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'vetCap') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 5.5, 9.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, headY - 9.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.hatStyle === 'bandana') {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 4.5, 9.4, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'beanie') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY - 5, 9.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfit.accent;
    ctx.beginPath();
    ctx.arc(0, headY - 14.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.hatStyle === 'beekeeperVeil') {
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, headY - 7, 13.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(0, headY - 7.5, 7.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(254, 249, 195, 0.35)';
    ctx.fillRect(-9.5, headY - 6.5, 19, 14);
  } else if (cfg.hatStyle === 'championCrown') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7.5, headY - 7);
    ctx.lineTo(-8.5, headY - 14.5);
    ctx.lineTo(-4, headY - 10.5);
    ctx.lineTo(0, headY - 15.5);
    ctx.lineTo(4, headY - 10.5);
    ctx.lineTo(8.5, headY - 14.5);
    ctx.lineTo(7.5, headY - 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'beret') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(1, headY - 9, 10.5, 4.4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'bucketHat') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, headY - 6.5, 12.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-7.5, headY - 13, 15, 6.5, 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hatStyle === 'visor') {
    ctx.fillStyle = outfit.main;
    ctx.strokeStyle = '#2B241A';
    ctx.lineWidth = 1;
    ctx.fillRect(-9, headY - 8.2, 18, 2.8);
    ctx.fillStyle = outfit.dark;
    ctx.beginPath();
    ctx.ellipse(4.5, headY - 6.2, 7.5, 1.8, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional Stethoscope or Camera around neck if equipped
  if (cfg.gear === 'stethoscope') {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4.5, torsoTop + 1);
    ctx.quadraticCurveTo(0, torsoTop + 9, 4.5, torsoTop + 1);
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(0, torsoTop + 7.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (cfg.gear === 'camera') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4, torsoTop + 6, 8, 5.5);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, torsoTop + 8.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front Arm + Tending Prop
  ctx.save();
  ctx.translate(torsoW / 2 - 1, torsoTop + 3.5);
  const armAngle = opts.isTending
    ? -0.75 + tendingWave
    : opts.isMoving
    ? -stride * 0.45
    : 0.12;
  ctx.rotate(armAngle);

  ctx.fillStyle = sleeveColor;
  ctx.strokeStyle = '#2B241A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-2.4, 0, 4.8, 11.5, 2.2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = cfg.outfitStyle === 'beeKeeper' ? '#FEF3C7' : skin.base;
  ctx.beginPath();
  ctx.arc(0, 12.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Held Tending Tool / Prop when tending animals or fields
  if (opts.tendingProp === 'bucket') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3.5, 13.5);
    ctx.lineTo(4.5, 13.5);
    ctx.lineTo(3.5, 20.5);
    ctx.lineTo(-2.5, 20.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden feed scoop top
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.ellipse(0.5, 13.5, 3.6, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.tendingProp === 'hay') {
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2, 12, 8.5, 6.2, 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'wateringCan') {
    ctx.fillStyle = '#0284C7';
    ctx.strokeStyle = '#0C4A6E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2.5, 12.5, 7.5, 6.5, 1.8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, 16);
    ctx.lineTo(9.5, 13);
    ctx.stroke();
  } else if (opts.tendingProp === 'brush') {
    ctx.fillStyle = '#92400E';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(2, 13.8, 4.2, 2.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'lantern' || (opts.tendingProp === 'none' && cfg.gear === 'lantern')) {
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2, 13.5, 5.5, 6.5, 1.5);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'wrench') {
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-1.2, 11, 2.4, 9.5, 1);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 10.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'basket') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-3.5, 13.5, 8, 6, 1.5);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'crate') {
    ctx.fillStyle = '#C28848';
    ctx.strokeStyle = '#5C3317';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-3.5, 13, 8.5, 6.5, 1.2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'shears') {
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-1, 13);
    ctx.lineTo(4, 19);
    ctx.moveTo(3, 13);
    ctx.lineTo(-1, 19);
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'pitchfork') {
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1, 5);
    ctx.lineTo(1, 22);
    ctx.stroke();
    ctx.strokeStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(4, 5);
    ctx.moveTo(-2, 2);
    ctx.lineTo(-2, 5);
    ctx.moveTo(1, 2);
    ctx.lineTo(1, 5);
    ctx.moveTo(4, 2);
    ctx.lineTo(4, 5);
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'guitar') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(2, 14, 3.8, 4.6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(-3.5, 9, 2, 7);
  } else if (opts.tendingProp === 'none' && cfg.gear === 'lasso') {
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(1.5, 15, 4.2, 5.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'honeyJar') {
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-2.5, 13, 6.5, 7, 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'carrotBunch') {
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, 13);
    ctx.lineTo(4, 13);
    ctx.lineTo(1, 21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'pieBasket') {
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(1.5, 16, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tendingProp === 'none' && cfg.gear === 'trophy') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, 11);
    ctx.lineTo(5, 11);
    ctx.lineTo(3, 17);
    ctx.lineTo(-1, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore(); // end flipped body group

  // Cute floating tending hearts when tending animals!
  if (opts.isTending) {
    const heartPulse = (opts.elapsed * 0.9) % 1;
    const hy = -54 - heartPulse * 14;
    const hx = opts.facing * 14 + Math.sin(opts.elapsed * 4) * 3;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - heartPulse);
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(hx - 2, hy, 2.2, 0, Math.PI * 2);
    ctx.arc(hx + 2, hy, 2.2, 0, Math.PI * 2);
    ctx.moveTo(hx - 4.1, hy + 0.6);
    ctx.lineTo(hx, hy + 5.2);
    ctx.lineTo(hx + 4.1, hy + 0.6);
    ctx.fill();
    ctx.restore();
  }

  // Subtle readable Farmer Name Tag beneath feet
  if (opts.nameTag) {
    const label = opts.nameTag.slice(0, 14);
    ctx.save();
    ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
    const tw = ctx.measureText(label).width;
    const pillW = tw + 10;
    ctx.fillStyle = 'rgba(251, 247, 238, 0.92)';
    ctx.strokeStyle = 'rgba(45, 90, 39, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-pillW / 2, 4.5, pillW, 13, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#263A1F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 11.2);
    ctx.restore();
  }

  ctx.restore();
}
