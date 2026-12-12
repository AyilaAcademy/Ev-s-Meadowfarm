import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import rodeoArenaBackdrop from '../assets/images/rodeo_arena_backdrop_1796181733903.jpg';
import { farmAudio } from '../game/audio';
import { HORSE_NAMES } from '../game/data';
import {
  getAnimalHealths,
  getIllIndices,
  getRodeoDailyPursesLeft,
  RODEO_BUCKLES,
  RODEO_DAILY_PURSE_LIMIT,
  RODEO_EVENT_NAMES,
  RodeoRunOutcome,
} from '../game/engine';
import { FarmState, RodeoBuckleTier, RodeoEventId } from '../game/types';

/* ============================================================================
 * ENGRAVED WESTERN CHAMPIONSHIP BELT BUCKLE SVG MEDALLION
 * ========================================================================== */
export const RodeoBuckleBadge: React.FC<{
  tier: RodeoBuckleTier;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ tier, unlocked, size = 'md' }) => {
  const palette: Record<
    RodeoBuckleTier,
    { rim: string; rimHi: string; inner: string; accent: string; emblem: string; label: string }
  > = {
    bronze: {
      rim: '#9A5B2C',
      rimHi: '#E6A76C',
      inner: '#4A2B14',
      accent: '#F5C18A',
      emblem: '#FDE6C4',
      label: 'TRAIL',
    },
    silver: {
      rim: '#64748B',
      rimHi: '#F1F5F9',
      inner: '#1E293B',
      accent: '#E2E8F0',
      emblem: '#FFFFFF',
      label: 'BARREL',
    },
    emerald: {
      rim: '#B47B2B',
      rimHi: '#FDE68A',
      inner: '#14532D',
      accent: '#4ADE80',
      emblem: '#FEF9C3',
      label: 'JUMPER',
    },
    turquoise: {
      rim: '#64748B',
      rimHi: '#F8FAFC',
      inner: '#0F766E',
      accent: '#2DD4BF',
      emblem: '#FEF3C7',
      label: 'SLALOM',
    },
    gold: {
      rim: '#B45309',
      rimHi: '#FEF08A',
      inner: '#7C2D12',
      accent: '#FACC15',
      emblem: '#FFFBEB',
      label: 'ALL-AROUND',
    },
    grand: {
      rim: '#A16207',
      rimHi: '#FEF9C3',
      inner: '#1E3A8A',
      accent: '#FDE047',
      emblem: '#FFFFFF',
      label: 'CHAMPION',
    },
  };

  const p = palette[tier];
  const dims =
    size === 'sm' ? 'w-14 h-10' : size === 'lg' ? 'w-24 h-[68px]' : 'w-[72px] h-[52px]';
  const gradId = `buckle-grad-${tier}-${size}`;

  return (
    <svg
      viewBox="0 0 112 78"
      className={`${dims} shrink-0 drop-shadow-sm ${unlocked ? '' : 'opacity-40 grayscale'}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.rimHi} />
          <stop offset="48%" stopColor={p.rim} />
          <stop offset="100%" stopColor={p.rimHi} />
        </linearGradient>
      </defs>
      {/* Scalloped Western oval belt buckle plate */}
      <rect
        x="4"
        y="6"
        width="104"
        height="66"
        rx="28"
        fill={`url(#${gradId})`}
        stroke="#3B2314"
        strokeWidth="2.4"
      />
      {/* Engraved beaded inner rope border */}
      <rect
        x="11"
        y="12"
        width="90"
        height="54"
        rx="22"
        fill={p.inner}
        stroke={p.rimHi}
        strokeWidth="2"
        strokeDasharray="4 2.5"
      />
      {/* Corner western filigree studs */}
      {[
        [20, 21],
        [92, 21],
        [20, 57],
        [92, 57],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="3.4" fill={p.accent} stroke="#2B1B10" strokeWidth="0.9" />
      ))}
      {/* Center galloping horse silhouette & star crest */}
      <g transform="translate(56 34)">
        <path
          d="M -14 5 C -12 -3 -4 -6 5 -5 C 8 -10 13 -13 17 -11 C 19 -10 18 -6 14 -5 C 12 -1 12 4 14 10 L 10 10 L 8 3 L -4 4 L -8 10 L -12 10 L -10 3 C -14 4 -18 7 -19 10 C -20 6 -17 2 -14 5 Z"
          fill={p.emblem}
        />
        <polygon
          points="0,-16 2,-11 7,-11 3,-8 4.5,-3 0,-6 -4.5,-3 -3,-8 -7,-11 -2,-11"
          fill={p.accent}
        />
      </g>
      {/* Engraved bottom ribbon banner */}
      <rect x="26" y="51" width="60" height="12" rx="6" fill={p.rim} stroke={p.rimHi} strokeWidth="1.2" />
      <text
        x="56"
        y="59.5"
        textAnchor="middle"
        fill="#FFFDF5"
        fontSize="7.4"
        fontWeight="800"
        letterSpacing="0.6"
      >
        {p.label}
      </text>
    </svg>
  );
};

/* ============================================================================
 * HORSE COAT PALETTES FOR THE ARENA CANVAS
 * ========================================================================== */
interface HorseCoat {
  name: string;
  body: string;
  bodyDark: string;
  mane: string;
  blaze: string;
  saddle: string;
  blanket: string;
  dapple?: boolean;
}

const HORSE_COATS: HorseCoat[] = [
  {
    name: 'Chestnut',
    body: '#B45B2A',
    bodyDark: '#7C3714',
    mane: '#F6D8A4',
    blaze: '#FFFDF5',
    saddle: '#5C3116',
    blanket: '#DC2626',
  },
  {
    name: 'Dapple Gray',
    body: '#E2E8F0',
    bodyDark: '#94A3B8',
    mane: '#334155',
    blaze: '#FFFFFF',
    saddle: '#4A2B16',
    blanket: '#1D4ED8',
    dapple: true,
  },
  {
    name: 'Golden Palomino',
    body: '#DFA445',
    bodyDark: '#A86E1E',
    mane: '#FFFBEB',
    blaze: '#FFFFFF',
    saddle: '#6B3618',
    blanket: '#15803D',
  },
  {
    name: 'Bay',
    body: '#8B4513',
    bodyDark: '#542608',
    mane: '#1E1B18',
    blaze: '#FFFDF5',
    saddle: '#78350F',
    blanket: '#D97706',
  },
];

function drawRodeoHorse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  stridePhase: number,
  coat: HorseCoat,
  facing: number,
  pitchRad = 0,
  isJumping = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.rotate(pitchRad);

  const legA = isJumping ? 0.75 : Math.sin(stridePhase);
  const legB = isJumping ? -0.75 : Math.sin(stridePhase + Math.PI);
  const tailFlow = Math.sin(stridePhase * 1.4) * 4;

  // Flowing sculpted tail
  ctx.strokeStyle = coat.mane;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.quadraticCurveTo(-34, -3 + tailFlow * 0.4, -38, 9 + tailFlow * 0.6);
  ctx.stroke();

  // Back pair of legs (slightly shaded)
  const drawLeg = (lx: number, ang: number, isBack: boolean) => {
    ctx.save();
    ctx.translate(lx, 4);
    ctx.rotate(ang * 0.55);
    ctx.strokeStyle = isBack ? coat.bodyDark : coat.body;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ang * 4, 12);
    ctx.lineTo(ang * 7 - 2, 22);
    ctx.stroke();
    // White fetlock sock & dark hoof
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(ang * 5.6 - 1, 17);
    ctx.lineTo(ang * 6.8 - 1.8, 21);
    ctx.stroke();
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.ellipse(ang * 7 - 1.5, 23, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-15, legB, true);
  drawLeg(13, legA, true);

  // Muscular shaded torso
  const torsoGrad = ctx.createLinearGradient(0, -16, 0, 12);
  torsoGrad.addColorStop(0, coat.body);
  torsoGrad.addColorStop(1, coat.bodyDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#3B1F0F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -2, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle sunlit coat sheen on back
  ctx.strokeStyle = 'rgba(255, 253, 240, 0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -4, 16, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  if (coat.dapple) {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
    [
      [-9, -3, 3],
      [-2, 1, 2.6],
      [-12, 2, 2.5],
      [7, -2, 2.8],
    ].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Western saddle blanket + leather saddle
  ctx.fillStyle = coat.blanket;
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-10, -14, 19, 13, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = coat.saddle;
  ctx.strokeStyle = '#2B160A';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-9, -13);
  ctx.quadraticCurveTo(0, -8, 8, -14);
  ctx.lineTo(10, -18);
  ctx.lineTo(6, -15);
  ctx.quadraticCurveTo(-1, -12, -8, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front pair of legs
  drawLeg(-11, legA, false);
  drawLeg(16, legB, false);

  // Arched neck
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#3B1F0F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(13, -7);
  ctx.quadraticCurveTo(21, -24, 27, -25);
  ctx.lineTo(31, -18);
  ctx.quadraticCurveTo(25, -4, 19, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing windswept mane
  ctx.strokeStyle = coat.mane;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(13, -10);
  ctx.quadraticCurveTo(17, -21, 24, -25.5);
  ctx.stroke();

  // Proud sculpted head & white blaze
  ctx.fillStyle = coat.body;
  ctx.strokeStyle = '#3B1F0F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(32, -21, 9.5, 5.2, 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White forehead blaze
  ctx.fillStyle = coat.blaze;
  ctx.beginPath();
  ctx.ellipse(34.5, -22, 4.5, 1.5, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Alert pointed ears
  ctx.fillStyle = coat.body;
  ctx.beginPath();
  ctx.moveTo(25, -25);
  ctx.lineTo(27.5, -32.5);
  ctx.lineTo(30.5, -25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Western bridle & gleaming eye with catchlight
  ctx.strokeStyle = '#5C3116';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(28, -25);
  ctx.lineTo(37, -18);
  ctx.moveTo(35, -17);
  ctx.lineTo(10, -14);
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(31.5, -22.2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(32, -22.8, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Rosy friendly muzzle cheek
  ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
  ctx.beginPath();
  ctx.arc(33.5, -19.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

interface HorseRodeoModalProps {
  state: FarmState;
  initialHorseIndex?: number | null;
  onFinishRun: (eventId: RodeoEventId, horseIndex: number, score: number) => RodeoRunOutcome | null;
  onClose: () => void;
  nextStepBanner?: React.ReactNode;
}

type RodeoPhase = 'LOBBY' | 'COUNTDOWN' | 'PLAYING' | 'RESULTS';

interface RodeoParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

interface RodeoCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const EVENT_INFO: Record<
  RodeoEventId,
  {
    title: string;
    subtitle: string;
    howToPlay: string;
    buckleTitle: string;
    accentBg: string;
  }
> = {
  barrel_racing: {
    title: 'Barrel Racing',
    subtitle: 'Cloverleaf Sprint',
    howToPlay:
      'Move your finger or mouse cursor to steer your horse around each barrel and through every glowing golden gate! Tap or press Space for a Gallop Boost.',
    buckleTitle: 'Silver Cloverleaf Buckle',
    accentBg: '#B91C1C',
  },
  show_jumping: {
    title: 'Show Jumping',
    subtitle: 'Meadow Hurdles',
    howToPlay:
      'Guide your horse with your finger or mouse cursor — lift up into the sky (or tap / press Space) to leap cleanly over every fence!',
    buckleTitle: 'Emerald Hurdle Buckle',
    accentBg: '#15803D',
  },
  pole_bending: {
    title: 'Pole Bending',
    subtitle: 'Ribbon Slalom',
    howToPlay:
      'Slide your finger or mouse cursor up and down across the arena to weave smoothly around poles and scoop up golden horseshoes!',
    buckleTitle: 'Turquoise Slalom Buckle',
    accentBg: '#0F766E',
  },
};

const EVENT_ORDER: RodeoEventId[] = ['barrel_racing', 'show_jumping', 'pole_bending'];

export const HorseRodeoModal: React.FC<HorseRodeoModalProps> = ({
  state,
  initialHorseIndex,
  onFinishRun,
  onClose,
  nextStepBanner,
}) => {
  const horsesPen = state.animals.horses;
  const illHorseSet = useMemo(() => new Set(getIllIndices(horsesPen)), [horsesPen]);
  const horseHealths = useMemo(() => getAnimalHealths(horsesPen), [horsesPen]);
  const groomedSet = useMemo(() => new Set(horsesPen.groomedIndicesToday ?? []), [horsesPen.groomedIndicesToday]);

  const healthyHorses = useMemo(() => {
    if (!horsesPen.unlocked || horsesPen.count <= 0) return [];
    const list: { index: number; name: string; hp: number; groomed: boolean; coat: HorseCoat }[] = [];
    for (let i = 0; i < horsesPen.count; i++) {
      if (!illHorseSet.has(i)) {
        list.push({
          index: i,
          name: HORSE_NAMES[i % HORSE_NAMES.length] || `Horse #${i + 1}`,
          hp: horseHealths[i] ?? 90,
          groomed: groomedSet.has(i),
          coat: HORSE_COATS[i % HORSE_COATS.length],
        });
      }
    }
    return list;
  }, [horsesPen, illHorseSet, horseHealths, groomedSet]);

  const [selectedHorseIndex, setSelectedHorseIndex] = useState<number>(() => {
    if (
      initialHorseIndex !== undefined &&
      initialHorseIndex !== null &&
      healthyHorses.some((h) => h.index === initialHorseIndex)
    ) {
      return initialHorseIndex;
    }
    return healthyHorses[0]?.index ?? -1;
  });

  const [selectedEvent, setSelectedEvent] = useState<RodeoEventId>('barrel_racing');
  const [phase, setPhase] = useState<RodeoPhase>('LOBBY');
  const [countdownNum, setCountdownNum] = useState(3);
  const [liveScore, setLiveScore] = useState(0);
  const [liveProgressLabel, setLiveProgressLabel] = useState('');
  const [lastOutcome, setLastOutcome] = useState<RodeoRunOutcome | null>(null);
  const [lastFinalScore, setLastFinalScore] = useState(0);
  const [backdropErr, setBackdropErr] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  const actionTriggerRef = useRef<(() => void) | null>(null);
  const laneChangeRef = useRef<((lane: 0 | 1 | 2) => void) | null>(null);
  const finishHandledRef = useRef(false);
  const pointerRef = useRef<{
    x: number;
    y: number;
    active: boolean;
    down: boolean;
    lastMoveAt: number;
    overrideUntil: number;
  }>({
    x: 360,
    y: 260,
    active: false,
    down: false,
    lastMoveAt: 0,
    overrideUntil: 0,
  });

  const activeHorse = useMemo(() => {
    const found = healthyHorses.find((h) => h.index === selectedHorseIndex);
    if (found) return found;
    return {
      index: -1,
      name: 'Clover (Ranch Pony)',
      hp: 90,
      groomed: false,
      coat: HORSE_COATS[2],
    };
  }, [healthyHorses, selectedHorseIndex]);

  const poiseBonus = activeHorse.index >= 0 ? (activeHorse.groomed ? 8 : 4) : 0;
  const pursesLeft = getRodeoDailyPursesLeft(state);
  const earnedBuckleIds = useMemo(() => new Set(state.rodeoBuckles ?? []), [state.rodeoBuckles]);

  // Preload arena backdrop image for the HTML5 Canvas
  useEffect(() => {
    const img = new Image();
    img.src = rodeoArenaBackdrop;
    img.onload = () => {
      backdropImgRef.current = img;
    };
  }, []);

  const startEvent = useCallback(
    (eventId: RodeoEventId) => {
      setSelectedEvent(eventId);
      setLastOutcome(null);
      setLiveScore(0);
      setLiveProgressLabel('Get ready...');
      finishHandledRef.current = false;
      pointerRef.current.active = false;
      pointerRef.current.down = false;
      pointerRef.current.overrideUntil = 0;
      setCountdownNum(3);
      setPhase('COUNTDOWN');
      farmAudio.playSfx('horse', 1.04);
    },
    []
  );

  // 3-2-1 Countdown before action starts
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    const t1 = window.setTimeout(() => {
      setCountdownNum(2);
      farmAudio.playSfx('click');
    }, 600);
    const t2 = window.setTimeout(() => {
      setCountdownNum(1);
      farmAudio.playSfx('click');
    }, 1200);
    const t3 = window.setTimeout(() => {
      setPhase('PLAYING');
      farmAudio.playSfx('ribbon');
    }, 1800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase]);

  // Complete a run cleanly once
  const completeRun = useCallback(
    (rawScore: number) => {
      if (finishHandledRef.current) return;
      finishHandledRef.current = true;
      const clamped = Math.max(20, Math.min(100, Math.round(rawScore + poiseBonus)));
      setLastFinalScore(clamped);
      const outcome = onFinishRun(selectedEvent, activeHorse.index, clamped);
      setLastOutcome(outcome);
      setPhase('RESULTS');
      if (clamped >= 80) {
        farmAudio.playSfx('ribbon');
        window.setTimeout(() => farmAudio.playSfx('horse', 1.08), 220);
      } else {
        farmAudio.playSfx('coin');
      }
    },
    [onFinishRun, selectedEvent, activeHorse.index, poiseBonus]
  );

  // Main 60fps HTML5 Canvas Rodeo Game Loop
  useEffect(() => {
    if (phase !== 'PLAYING') {
      actionTriggerRef.current = null;
      laneChangeRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 390;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    const particles: RodeoParticle[] = [];
    const callouts: RodeoCallout[] = [];

    const spawnBurst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const sp = 40 + Math.random() * 90;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 25,
          r: 2.5 + Math.random() * 3,
          color,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.3,
        });
      }
    };

    const spawnDust = (x: number, y: number) => {
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + 16 + Math.random() * 6,
        vx: -40 - Math.random() * 35,
        vy: -12 - Math.random() * 18,
        r: 4 + Math.random() * 4,
        color: 'rgba(214, 178, 126, 0.65)',
        life: 0,
        maxLife: 0.48,
      });
    };

    const addCallout = (x: number, y: number, text: string, color: string) => {
      callouts.push({ x, y, text, color, life: 0 });
    };

    const drawArenaBackground = (scrollOffset = 0) => {
      if (backdropImgRef.current) {
        ctx.drawImage(backdropImgRef.current, 0, 0, W, H);
        ctx.fillStyle = 'rgba(43, 28, 14, 0.16)';
        ctx.fillRect(0, 0, W, H);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.42);
        sky.addColorStop(0, '#7DD3FC');
        sky.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H * 0.42);
        const dirt = ctx.createLinearGradient(0, H * 0.42, 0, H);
        dirt.addColorStop(0, '#D4A36A');
        dirt.addColorStop(1, '#A6723B');
        ctx.fillStyle = dirt;
        ctx.fillRect(0, H * 0.42, W, H * 0.58);
      }

      // Arena track dust band for crisp visual contrast under game sprites
      const arenaGrad = ctx.createLinearGradient(0, H * 0.36, 0, H);
      arenaGrad.addColorStop(0, 'rgba(212, 163, 106, 0.55)');
      arenaGrad.addColorStop(0.3, 'rgba(196, 143, 84, 0.82)');
      arenaGrad.addColorStop(1, 'rgba(166, 114, 59, 0.92)');
      ctx.fillStyle = arenaGrad;
      ctx.fillRect(0, H * 0.36, W, H * 0.64);

      // Top split-rail rodeo fence rail
      ctx.fillStyle = '#7C4B24';
      ctx.fillRect(0, H * 0.34, W, 6);
      ctx.fillRect(0, H * 0.38, W, 5);
      for (let px = -((scrollOffset * 0.5) % 90); px < W + 90; px += 90) {
        ctx.fillStyle = '#5A3519';
        ctx.fillRect(px, H * 0.31, 8, 36);
      }
    };

    const drawParticlesAndCallouts = (dt: number) => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 90 * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = callouts.length - 1; i >= 0; i--) {
        const c = callouts[i];
        c.life += dt;
        if (c.life >= 0.95) {
          callouts.splice(i, 1);
          continue;
        }
        c.y -= 42 * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - c.life / 0.95);
        ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.strokeText(c.text, c.x, c.y);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }
    };

    const drawCursorGuide = (
      horseX: number,
      horseY: number,
      guideX: number,
      guideY: number,
      accent = '#FDE047'
    ) => {
      if (!pointerRef.current.active) return;
      ctx.save();
      // Subtle translucent rein/guide arc from horse toward finger/cursor
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(horseX, horseY - 6);
      ctx.lineTo(guideX, guideY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Soft pulsing target beacon under the player's finger/cursor
      const pulse = 1 + Math.sin(elapsed * 8) * 0.14;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(guideX, guideY, 17 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(guideX, guideY, 12 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(guideX, guideY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    /* ----------------------------------------------------------------------
     * GAME 1: BARREL RACING (SMOOTH CURSOR/FINGER CLOVERLEAF STEERING)
     * -------------------------------------------------------------------- */
    if (selectedEvent === 'barrel_racing') {
      const barrels = [
        { x: 196, y: 250, label: 'Barrel 1' },
        { x: 524, y: 250, label: 'Barrel 2' },
        { x: 360, y: 174, label: 'Barrel 3' },
      ];
      // 6 glowing cloverleaf gates around all 3 barrels + home finish sprint
      const gates = [
        { x: 126, y: 238, name: 'Left of Barrel 1', barrelIdx: 0 },
        { x: 238, y: 196, name: 'Loop Barrel 1', barrelIdx: 0 },
        { x: 594, y: 238, name: 'Right of Barrel 2', barrelIdx: 1 },
        { x: 482, y: 196, name: 'Loop Barrel 2', barrelIdx: 1 },
        { x: 360, y: 122, name: 'Over Barrel 3', barrelIdx: 2 },
        { x: 360, y: 334, name: 'Finish Line!', barrelIdx: -1 },
      ];

      const MAX_RUN_SECONDS = 32;
      let gateIndex = 0;
      let gateElapsed = 0;
      let score = 0;
      let horseX = 360;
      let horseY = 342;
      let horseVx = 0;
      let horseVy = 0;
      let horseFacing = -1;
      let speedBoost = 0;
      let autoSteerTimer = 0;
      let dustTimer = 0;
      let hudTick = 0;
      const barrelFlash = [0, 0, 0];
      setLiveProgressLabel(`Gate 1 of ${gates.length} · ${gates[0].name}`);

      const handleBoost = () => {
        if (gateIndex >= gates.length) return;
        speedBoost = 1;
        // If player taps button/Space without moving cursor yet, nudge smoothly toward the next gate!
        if (!pointerRef.current.active) {
          autoSteerTimer = 0.85;
        }
        farmAudio.playSfx('horse', 1.12);
        spawnBurst(horseX, horseY + 8, '#FACC15', 9);
      };

      actionTriggerRef.current = handleBoost;

      const loop = (ts: number) => {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        elapsed += dt;
        gateElapsed += dt;
        speedBoost = Math.max(0, speedBoost - dt * 1.15);
        autoSteerTimer = Math.max(0, autoSteerTimer - dt);

        if (elapsed >= MAX_RUN_SECONDS && gateIndex < gates.length) {
          completeRun(Math.max(20, score));
          return;
        }

        const activeGate = gates[Math.min(gateIndex, gates.length - 1)];

        // Determine smooth steering target: follows finger/mouse cursor inside the arena!
        let targetX = horseX;
        let targetY = horseY;
        let hasTarget = false;
        if (pointerRef.current.active) {
          targetX = Math.max(44, Math.min(W - 44, pointerRef.current.x));
          targetY = Math.max(114, Math.min(H - 32, pointerRef.current.y));
          hasTarget = true;
        } else if (autoSteerTimer > 0) {
          targetX = activeGate.x;
          targetY = activeGate.y;
          hasTarget = true;
        }

        if (hasTarget) {
          const dx = targetX - horseX;
          const dy = targetY - horseY;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const maxSpeed = 305 + speedBoost * 145;
            const desiredSpeed = Math.min(maxSpeed, dist * 5.2);
            const desiredVx = (dx / dist) * desiredSpeed;
            const desiredVy = (dy / dist) * desiredSpeed;
            const blend = Math.min(1, dt * 10);
            horseVx += (desiredVx - horseVx) * blend;
            horseVy += (desiredVy - horseVy) * blend;
          } else {
            horseVx *= Math.max(0, 1 - dt * 9);
            horseVy *= Math.max(0, 1 - dt * 9);
          }
        } else {
          horseVx *= Math.max(0, 1 - dt * 6);
          horseVy *= Math.max(0, 1 - dt * 6);
        }

        horseX = Math.max(40, Math.min(W - 40, horseX + horseVx * dt));
        horseY = Math.max(114, Math.min(H - 32, horseY + horseVy * dt));

        // Gentle elastic barrel bumper so horse hugs cleanly around each barrel
        barrels.forEach((b) => {
          const bx = horseX - b.x;
          const by = horseY - b.y;
          const bDist = Math.hypot(bx, by);
          const minClear = 36;
          if (bDist > 0.01 && bDist < minClear) {
            const push = minClear - bDist;
            horseX += (bx / bDist) * push;
            horseY += (by / bDist) * push;
          }
        });

        if (Math.abs(horseVx) > 10) {
          horseFacing = horseVx >= 0 ? 1 : -1;
        }

        const horseSpeed = Math.hypot(horseVx, horseVy);
        dustTimer += dt;
        if (horseSpeed > 35 && dustTimer > 0.075) {
          dustTimer = 0;
          spawnDust(horseX - horseFacing * 14, horseY + 6);
        }

        // Check gate capture (generous, kid-friendly radius!)
        if (gateIndex < gates.length) {
          const gDist = Math.hypot(horseX - activeGate.x, horseY - activeGate.y);
          if (gDist <= 48) {
            const fastTurn = gateElapsed <= 4.4;
            const gained = fastTurn ? 16 : 13;
            score = Math.min(96, score + gained);
            setLiveScore(score);
            speedBoost = Math.max(speedBoost, 0.65);
            if (activeGate.barrelIdx >= 0) {
              barrelFlash[activeGate.barrelIdx] = 0.55;
            }
            farmAudio.playSfx('coin');
            spawnBurst(activeGate.x, activeGate.y - 8, '#FACC15', 16);
            addCallout(
              activeGate.x,
              activeGate.y - 32,
              activeGate.barrelIdx < 0
                ? `FINISH! +${gained}`
                : fastTurn
                ? `PERFECT TURN! +${gained}`
                : `GREAT TURN! +${gained}`,
              '#15803D'
            );

            gateIndex += 1;
            gateElapsed = 0;
            if (gateIndex >= gates.length) {
              window.setTimeout(() => completeRun(score), 280);
            } else {
              setLiveProgressLabel(
                `Gate ${gateIndex + 1} of ${gates.length} · ${gates[gateIndex].name}`
              );
            }
          }
        }

        hudTick += dt;
        if (hudTick >= 0.45 && gateIndex < gates.length) {
          hudTick = 0;
          const secsLeft = Math.max(1, Math.ceil(MAX_RUN_SECONDS - elapsed));
          setLiveProgressLabel(
            `Gate ${gateIndex + 1}/${gates.length} · ${gates[gateIndex].name} (${secsLeft}s)`
          );
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        drawArenaBackground(0);

        // Dashed cloverleaf track guide on the arena sand
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.36)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(360, 342);
        ctx.quadraticCurveTo(96, 260, 178, 198);
        ctx.quadraticCurveTo(360, 165, 544, 245);
        ctx.quadraticCurveTo(632, 235, 502, 192);
        ctx.quadraticCurveTo(360, 88, 290, 155);
        ctx.quadraticCurveTo(335, 245, 360, 342);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw completed gates softly + glowing active gate with guiding arrow!
        gates.forEach((g, idx) => {
          if (idx < gateIndex) {
            ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
            ctx.strokeStyle = 'rgba(34, 197, 94, 0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(g.x, g.y, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (idx === gateIndex) {
            // Dashed guide arrow from horse toward next cloverleaf gate
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
            ctx.lineWidth = 3;
            ctx.setLineDash([7, 7]);
            ctx.beginPath();
            ctx.moveTo(horseX, horseY);
            ctx.lineTo(g.x, g.y);
            ctx.stroke();
            ctx.setLineDash([]);

            const ringPulse = 1 + Math.sin(elapsed * 7) * 0.12;
            ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
            ctx.beginPath();
            ctx.arc(g.x, g.y, 34 * ringPulse, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(g.x, g.y, 28 * ringPulse, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#22C55E';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(g.x, g.y, 18, 0, Math.PI * 2);
            ctx.stroke();

            // Cheerful bouncing label pill above target gate
            const bob = Math.sin(elapsed * 6) * 4;
            ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = 'rgba(31, 20, 10, 0.85)';
            const gateText = g.barrelIdx < 0 ? 'FINISH!' : `GATE ${idx + 1}`;
            ctx.strokeText(gateText, g.x, g.y - 36 + bob);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText(gateText, g.x, g.y - 36 + bob);
          }
        });

        // Draw 3 red-white-blue Western Rodeo Barrels
        barrels.forEach((b, idx) => {
          barrelFlash[idx] = Math.max(0, barrelFlash[idx] - dt);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.fillStyle = 'rgba(43, 28, 14, 0.35)';
          ctx.beginPath();
          ctx.ellipse(0, 19, 20, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = barrelFlash[idx] > 0 ? '#FACC15' : '#DC2626';
          ctx.strokeStyle = '#450A0A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-14, -18, 28, 36, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFDF5';
          ctx.fillRect(-13, -5, 26, 10);
          ctx.fillStyle = '#1D4ED8';
          ctx.beginPath();
          ctx.ellipse(0, -18, 14, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Cursor/finger steering beacon
        if (pointerRef.current.active) {
          drawCursorGuide(
            horseX,
            horseY,
            Math.max(44, Math.min(W - 44, pointerRef.current.x)),
            Math.max(114, Math.min(H - 32, pointerRef.current.y))
          );
        }

        // Galloping horse with gentle banking pitch as it steers
        const gallopRate = horseSpeed > 25 ? 10 + (horseSpeed / 40) + speedBoost * 4 : 4;
        const turnPitch = Math.max(-0.18, Math.min(0.18, horseVy / 750));
        drawRodeoHorse(
          ctx,
          horseX,
          horseY,
          1.05,
          elapsed * gallopRate,
          activeHorse.coat,
          horseFacing,
          turnPitch
        );
        drawParticlesAndCallouts(dt);
        ctx.restore();

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(rafId);
    }

    /* ----------------------------------------------------------------------
     * GAME 2: SHOW JUMPING (CURSOR-GUIDED MEADOW HURDLES)
     * -------------------------------------------------------------------- */
    if (selectedEvent === 'show_jumping') {
      const TOTAL_HURDLES = 7;
      const groundY = 304;
      const jumpTriggerY = groundY - 82;
      let horseX = 168;
      let horseY = groundY;
      let horseVy = 0;
      let isAirborne = false;
      let wasPointerHigh = false;
      let scrollX = 0;
      let score = 0;
      let streak = 0;
      let hurdlesResolved = 0;
      let dustTimer = 0;

      interface Hurdle {
        id: number;
        x: number;
        kind: 'fence' | 'hay' | 'flowers';
        height: number;
        resolved: boolean;
        cleared: boolean;
      }

      const hurdles: Hurdle[] = Array.from({ length: TOTAL_HURDLES }, (_, i) => ({
        id: i,
        x: 580 + i * 335,
        kind: i % 3 === 0 ? 'fence' : i % 3 === 1 ? 'hay' : 'flowers',
        height: i % 3 === 1 ? 42 : 48,
        resolved: false,
        cleared: false,
      }));

      setLiveProgressLabel(`Hurdle 1 of ${TOTAL_HURDLES}`);

      const triggerJump = () => {
        if (isAirborne) return;
        isAirborne = true;
        horseVy = -515;
        farmAudio.playSfx('horse', 1.12);
        spawnBurst(horseX, groundY + 14, '#E6C68B', 8);
      };

      actionTriggerRef.current = triggerJump;

      const loop = (ts: number) => {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        elapsed += dt;

        const speed = 248 + hurdlesResolved * 10;
        scrollX += speed * dt;

        // Smooth horizontal cursor/finger tracking inside the riding zone!
        if (pointerRef.current.active) {
          const desiredX = Math.max(96, Math.min(335, pointerRef.current.x));
          horseX += (desiredX - horseX) * Math.min(1, dt * 9.5);

          // Lift finger or cursor up into the sky to jump gracefully over hurdles!
          const isPointerHigh = pointerRef.current.y < jumpTriggerY;
          const nextHurdle = hurdles.find((h) => !h.resolved);
          const nearTakeoff =
            nextHurdle !== undefined &&
            nextHurdle.x - horseX > 18 &&
            nextHurdle.x - horseX < 138;

          if (!isAirborne && isPointerHigh && (!wasPointerHigh || nearTakeoff)) {
            triggerJump();
          }
          wasPointerHigh = isPointerHigh;
        } else {
          wasPointerHigh = false;
        }

        if (isAirborne) {
          horseY += horseVy * dt;
          horseVy += 1160 * dt;
          if (horseY >= groundY) {
            horseY = groundY;
            horseVy = 0;
            isAirborne = false;
            spawnDust(horseX, groundY);
            spawnDust(horseX + 10, groundY);
          }
        } else {
          dustTimer += dt;
          if (dustTimer > 0.085) {
            dustTimer = 0;
            spawnDust(horseX, groundY);
          }
        }

        // Update hurdles & check clean leaps!
        hurdles.forEach((h) => {
          h.x -= speed * dt;
          if (!h.resolved && h.x < horseX - 18) {
            h.resolved = true;
            hurdlesResolved += 1;
            const clearance = groundY - horseY;
            if (clearance >= h.height - 8) {
              h.cleared = true;
              streak += 1;
              const pts = streak >= 3 ? 15 : 13;
              score = Math.min(96, score + pts);
              setLiveScore(score);
              farmAudio.playSfx('coin');
              spawnBurst(horseX, horseY, '#FACC15', 14);
              addCallout(
                horseX + 15,
                horseY - 46,
                streak >= 3 ? `CLEAN STREAK x${streak}! +${pts}` : `CLEAN LEAP! +${pts}`,
                '#15803D'
              );
            } else {
              streak = 0;
              score = Math.min(96, score + 4);
              setLiveScore(score);
              farmAudio.playSfx('click');
              spawnBurst(h.x, groundY - 12, '#B45309', 10);
              addCallout(horseX + 15, horseY - 40, 'BUMPED RAIL +4', '#DC2626');
            }
            if (hurdlesResolved >= TOTAL_HURDLES) {
              window.setTimeout(() => completeRun(score), 420);
            } else {
              setLiveProgressLabel(`Hurdle ${Math.min(TOTAL_HURDLES, hurdlesResolved + 1)} of ${TOTAL_HURDLES}`);
            }
          }
        });

        ctx.save();
        ctx.scale(dpr, dpr);
        drawArenaBackground(scrollX);

        // Subtle sky-lift jump threshold line so kids see lifting their cursor/finger leaps!
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(0, jumpTriggerY);
        ctx.lineTo(W, jumpTriggerY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = 'rgba(255, 253, 245, 0.85)';
        ctx.fillText('↑ Lift finger or cursor above line (or Tap) to Jump!', 16, jumpTriggerY - 8);
        ctx.restore();

        // Ground shadow follows horse
        const heightFactor = Math.max(0.45, 1 - (groundY - horseY) / 180);
        ctx.fillStyle = 'rgba(43, 28, 14, 0.32)';
        ctx.beginPath();
        ctx.ellipse(horseX, groundY + 24, 34 * heightFactor, 7 * heightFactor, 0, 0, Math.PI * 2);
        ctx.fill();

        // Draw hurdles + glowing golden takeoff marker right in front of each hurdle!
        hurdles.forEach((h) => {
          if (h.x < -80 || h.x > W + 80) return;

          if (!h.resolved) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
            ctx.beginPath();
            ctx.roundRect(h.x - 108, groundY + 10, 68, 16, 6);
            ctx.fill();
            ctx.strokeStyle = 'rgba(234, 179, 8, 0.85)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.save();
          ctx.translate(h.x, groundY + 20);
          if (h.kind === 'hay') {
            ctx.fillStyle = '#EAB308';
            ctx.strokeStyle = '#854D0E';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-22, -h.height, 44, h.height, 6);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = '#A16207';
            ctx.beginPath();
            ctx.moveTo(-22, -h.height * 0.5);
            ctx.lineTo(22, -h.height * 0.5);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#FFFDF5';
            ctx.strokeStyle = '#5C3A1E';
            ctx.lineWidth = 2;
            ctx.fillRect(-16, -h.height - 6, 7, h.height + 6);
            ctx.strokeRect(-16, -h.height - 6, 7, h.height + 6);
            ctx.fillRect(9, -h.height - 6, 7, h.height + 6);
            ctx.strokeRect(9, -h.height - 6, 7, h.height + 6);

            ctx.fillStyle = h.kind === 'flowers' ? '#16A34A' : '#DC2626';
            ctx.fillRect(-20, -h.height, 40, 10);
            ctx.strokeRect(-20, -h.height, 40, 10);
            ctx.fillStyle = '#FFFDF5';
            ctx.fillRect(-20, -h.height * 0.55, 40, 9);
            ctx.strokeRect(-20, -h.height * 0.55, 40, 9);

            if (h.kind === 'flowers') {
              ['#F472B6', '#FDE047', '#FB923C'].forEach((fc, fi) => {
                ctx.fillStyle = fc;
                ctx.beginPath();
                ctx.arc(-10 + fi * 10, -10, 5, 0, Math.PI * 2);
                ctx.fill();
              });
            }
          }
          ctx.restore();
        });

        if (pointerRef.current.active) {
          drawCursorGuide(
            horseX,
            horseY,
            Math.max(40, Math.min(W - 40, pointerRef.current.x)),
            Math.max(60, Math.min(groundY + 12, pointerRef.current.y)),
            pointerRef.current.y < jumpTriggerY ? '#4ADE80' : '#FDE047'
          );
        }

        const pitch = isAirborne ? Math.max(-0.35, Math.min(0.28, horseVy / 950)) : 0;
        drawRodeoHorse(ctx, horseX, horseY, 1.12, elapsed * 14.5, activeHorse.coat, 1, pitch, isAirborne);
        drawParticlesAndCallouts(dt);
        ctx.restore();

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(rafId);
    }

    /* ----------------------------------------------------------------------
     * GAME 3: POLE BENDING (SMOOTH CURSOR/FINGER RIBBON SLALOM)
     * -------------------------------------------------------------------- */
    const laneYs: [number, number, number] = [194, 260, 326];
    let currentLane: 0 | 1 | 2 = 1;
    let horseY = laneYs[1];
    let horseX = 160;
    let horseVy = 0;
    let scrollX = 0;
    let score = 0;
    let dustTimer = 0;
    let itemsResolved = 0;

    interface SlalomObj {
      x: number;
      lane: 0 | 1 | 2;
      kind: 'pole' | 'horseshoe';
      resolved: boolean;
    }

    // Build 8 alternating rodeo poles + 8 golden horseshoe pickups
    const objects: SlalomObj[] = [];
    const polePattern: (0 | 1 | 2)[] = [1, 0, 2, 1, 0, 2, 1, 0];
    polePattern.forEach((poleLane, idx) => {
      const baseX = 520 + idx * 218;
      objects.push({ x: baseX, lane: poleLane, kind: 'pole', resolved: false });
      const shoeLane = ((poleLane + 1 + (idx % 2)) % 3) as 0 | 1 | 2;
      objects.push({ x: baseX + 18, lane: shoeLane, kind: 'horseshoe', resolved: false });
    });

    const totalPoles = polePattern.length;
    setLiveProgressLabel(`Pole 1 of ${totalPoles}`);

    laneChangeRef.current = (lane: 0 | 1 | 2) => {
      pointerRef.current.overrideUntil = performance.now() + 950;
      if (currentLane !== lane) {
        currentLane = lane;
        farmAudio.playSfx('click');
      }
    };
    actionTriggerRef.current = () => {
      pointerRef.current.overrideUntil = performance.now() + 950;
      currentLane = ((currentLane + 1) % 3) as 0 | 1 | 2;
      farmAudio.playSfx('click');
    };

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      const speed = 250 + itemsResolved * 8;
      scrollX += speed * dt;

      const nowPerf = performance.now();
      const followPointer =
        pointerRef.current.active && nowPerf >= pointerRef.current.overrideUntil;

      const prevY = horseY;
      if (followPointer) {
        const targetY = Math.max(170, Math.min(344, pointerRef.current.y));
        const targetX = Math.max(106, Math.min(278, pointerRef.current.x));
        horseY += (targetY - horseY) * Math.min(1, dt * 14);
        horseX += (targetX - horseX) * Math.min(1, dt * 9);
        // Sync active lane highlight smoothly to horse position
        if (horseY < 227) currentLane = 0;
        else if (horseY < 293) currentLane = 1;
        else currentLane = 2;
      } else {
        horseY += (laneYs[currentLane] - horseY) * Math.min(1, dt * 13);
        horseX += (160 - horseX) * Math.min(1, dt * 6);
      }
      horseVy = dt > 0.001 ? (horseY - prevY) / dt : 0;

      dustTimer += dt;
      if (dustTimer > 0.085) {
        dustTimer = 0;
        spawnDust(horseX - 12, horseY + 6);
      }

      objects.forEach((obj) => {
        obj.x -= speed * dt;
        if (obj.resolved) return;

        if (
          obj.kind === 'horseshoe' &&
          Math.abs(obj.x - horseX) < 40 &&
          Math.abs(laneYs[obj.lane] - horseY) < 36
        ) {
          obj.resolved = true;
          score = Math.min(96, score + 7);
          setLiveScore(score);
          farmAudio.playSfx('coin');
          spawnBurst(obj.x, laneYs[obj.lane], '#FACC15', 12);
          addCallout(horseX + 18, horseY - 30, 'GOLD SHOE +7', '#B45309');
        } else if (obj.kind === 'pole' && obj.x < horseX - 10) {
          obj.resolved = true;
          itemsResolved += 1;
          const hit = Math.abs(laneYs[obj.lane] - horseY) < 24;
          if (hit) {
            farmAudio.playSfx('click');
            spawnBurst(obj.x, laneYs[obj.lane], '#EF4444', 10);
            addCallout(horseX + 15, horseY - 34, 'BUMPED POLE!', '#DC2626');
          } else {
            score = Math.min(96, score + 6);
            setLiveScore(score);
            spawnBurst(horseX, horseY - 12, '#34D399', 8);
            addCallout(horseX + 15, horseY - 34, 'CLEAN WEAVE +6', '#0F766E');
          }
          if (itemsResolved >= totalPoles) {
            window.setTimeout(() => completeRun(score), 360);
          } else {
            setLiveProgressLabel(`Pole ${Math.min(totalPoles, itemsResolved + 1)} of ${totalPoles}`);
          }
        }
      });

      ctx.save();
      ctx.scale(dpr, dpr);
      drawArenaBackground(scrollX);

      // Subtle 3-lane guide tracks
      laneYs.forEach((ly, idx) => {
        ctx.fillStyle =
          idx === currentLane ? 'rgba(254, 243, 199, 0.24)' : 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(0, ly - 26, W, 52);
        ctx.strokeStyle = 'rgba(255, 253, 245, 0.22)';
        ctx.setLineDash([12, 12]);
        ctx.beginPath();
        ctx.moveTo(0, ly + 26);
        ctx.lineTo(W, ly + 26);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Draw poles and golden horseshoes
      objects.forEach((obj) => {
        if (obj.x < -50 || obj.x > W + 50 || (obj.kind === 'horseshoe' && obj.resolved)) return;
        const oy = laneYs[obj.lane];
        ctx.save();
        ctx.translate(obj.x, oy);
        if (obj.kind === 'pole') {
          ctx.fillStyle = 'rgba(43, 28, 14, 0.32)';
          ctx.beginPath();
          ctx.ellipse(0, 14, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFDF5';
          ctx.strokeStyle = '#7F1D1D';
          ctx.lineWidth = 1.6;
          ctx.fillRect(-4.5, -36, 9, 50);
          ctx.strokeRect(-4.5, -36, 9, 50);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(-4, -30, 8, 9);
          ctx.fillRect(-4, -12, 8, 9);
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.moveTo(4, -36);
          ctx.lineTo(20, -30);
          ctx.lineTo(4, -24);
          ctx.closePath();
          ctx.fill();
        } else {
          const bob = Math.sin(elapsed * 5 + obj.x * 0.02) * 3;
          ctx.translate(0, bob);
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 11, Math.PI * 0.85, Math.PI * 2.15);
          ctx.stroke();
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      });

      if (followPointer) {
        drawCursorGuide(
          horseX,
          horseY,
          Math.max(106, Math.min(278, pointerRef.current.x)),
          Math.max(170, Math.min(344, pointerRef.current.y))
        );
      }

      const weavePitch = Math.max(-0.2, Math.min(0.2, horseVy / 700));
      drawRodeoHorse(ctx, horseX, horseY, 1.0, elapsed * 14.5, activeHorse.coat, 1, weavePitch);
      drawParticlesAndCallouts(dt);
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [phase, selectedEvent, activeHorse.coat, completeRun]);

  // Keyboard shortcuts during gameplay (Space / ArrowUp / ArrowDown)
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        actionTriggerRef.current?.();
      } else if (selectedEvent === 'pole_bending') {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          laneChangeRef.current?.(0);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          laneChangeRef.current?.(2);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          laneChangeRef.current?.(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, selectedEvent]);

  const updateCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(0, Math.min(720, ((e.clientX - rect.left) / rect.width) * 720));
    const y = Math.max(0, Math.min(390, ((e.clientY - rect.top) / rect.height) * 390));
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.active = true;
    pointerRef.current.lastMoveAt = performance.now();
    pointerRef.current.overrideUntil = 0;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    pointerRef.current.down = true;
    updateCanvasPointer(e);
    if (selectedEvent === 'show_jumping' || selectedEvent === 'barrel_racing') {
      actionTriggerRef.current?.();
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING') return;
    updateCanvasPointer(e);
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerRef.current.down = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const handleCanvasPointerLeave = () => {
    if (!pointerRef.current.down) {
      pointerRef.current.active = false;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F160E]/72 backdrop-blur-[2px] p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Meadowfarm Horse Rodeo Arena"
    >
      <div className="w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-2xl border-2 border-[#C9A66B] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden">
        {/* Clean Single-Row Rodeo Arena Header */}
        <header className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[#DFD2B8] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#9A3412] text-[#FEF3C7] flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight truncate">
                Meadowfarm Horse Rodeo Arena
              </h2>
              <div className="text-xs font-semibold text-[#5C4B3A] font-[var(--font-mono)] tabular-nums truncate">
                Buckles: {earnedBuckleIds.size}/{RODEO_BUCKLES.length} · Prize Purses Today: {pursesLeft}/{RODEO_DAILY_PURSE_LIMIT}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              farmAudio.playSfx('click');
              onClose();
            }}
            aria-label="Close Horse Rodeo Arena"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-white hover:bg-[#EFE6D4] flex items-center justify-center text-[#4A3D2C] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {phase !== 'COUNTDOWN' && phase !== 'PLAYING' && nextStepBanner}

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-5">
          {phase === 'LOBBY' && (
            <>
              {/* Hero Rodeo Arena Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-[#C9B38A] bg-[#5C3A1E] shadow-md">
                {!backdropErr ? (
                  <img
                    src={rodeoArenaBackdrop}
                    alt="Sunny Meadowfarm Horse Rodeo Arena"
                    referrerPolicy="no-referrer"
                    onError={() => setBackdropErr(true)}
                    className="w-full h-40 sm:h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-40 sm:h-48 bg-gradient-to-br from-[#9A3412] via-[#B45309] to-[#78350F]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F140A]/85 via-[#1F140A]/35 to-transparent flex flex-col justify-end p-4 sm:p-5 text-white">
                  <div className="text-xs font-semibold text-[#FDE68A]">
                    Afternoon Rodeo Games · Win Western Championship Buckles
                  </div>
                  <h3 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold leading-tight mt-0.5">
                    Saddle Up for Barrel Racing, Hurdles &amp; Slalom!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#FBF7EE]/90 mt-1 max-w-2xl">
                    Compete while your crops grow toward sunrise! Earn coin prize purses on your first {RODEO_DAILY_PURSE_LIMIT} rides each farm morning, and win gleaming Championship Belt Buckles anytime.
                  </p>
                </div>
              </div>

              {/* Step 1: Pick Your Horse */}
              <section aria-label="Choose Your Rodeo Horse" className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    1. Choose Your Horse
                  </h3>
                  <span className="text-xs font-medium text-[#5C4B3A]">
                    {healthyHorses.length > 0
                      ? 'Groomed farm horses earn +8 Champion Poise Bonus!'
                      : 'Unlock Horses at Level 3 for +8 Poise Bonus — ride Clover free today!'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {healthyHorses.length > 0 ? (
                    healthyHorses.map((h) => {
                      const active = h.index === activeHorse.index;
                      return (
                        <button
                          key={h.index}
                          type="button"
                          onClick={() => {
                            farmAudio.playSfx('horse', 0.94 + (h.index % 4) * 0.05);
                            setSelectedHorseIndex(h.index);
                          }}
                          className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left inline-flex items-center gap-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#9A3412] bg-[#FFF7ED] ring-2 ring-[#D97706]/35'
                              : 'border-[#DFD2B8] bg-white hover:bg-[#FAF4E8]'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-full border-2 border-[#3B1F0F] shrink-0"
                            style={{ backgroundColor: h.coat.body }}
                          />
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-[#263A1F] leading-tight">
                              {h.name}
                            </div>
                            <div className="text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                              HP {h.hp}% · {h.groomed ? '+8 Groomed Bonus' : '+4 Farm Horse'}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl border border-[#D97706]/50 bg-[#FFFBEB] inline-flex items-center gap-2.5">
                      <span
                        className="w-7 h-7 rounded-full border-2 border-[#3B1F0F] shrink-0"
                        style={{ backgroundColor: HORSE_COATS[2].body }}
                      />
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[#263A1F]">
                          Clover · Meadowbrook Loaner Pony
                        </div>
                        <div className="text-[11px] font-medium text-[#78350F]">
                          Ready for every rodeo event while you save up for your own Horses!
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Step 2: Pick & Start a Rodeo Event */}
              <section aria-label="Rodeo Arena Events" className="space-y-2.5">
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                  2. Pick a Rodeo Event to Ride
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {EVENT_ORDER.map((evId) => {
                    const info = EVENT_INFO[evId];
                    const best = state.rodeoBestScores?.[evId] ?? 0;
                    const wonGold = best >= 80;
                    return (
                      <article
                        key={evId}
                        className="rounded-2xl border border-[#DFD2B8] bg-white p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#8C5A2B]">
                            {info.subtitle} · Best {best}/100
                          </div>
                          <h4 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                            {info.title}
                          </h4>
                          <p className="text-xs text-[#574938] leading-relaxed">
                            {info.howToPlay}
                          </p>
                          <div className="text-[11px] font-semibold text-[#15803D] pt-1">
                            {wonGold ? `Gold Won · ${info.buckleTitle}` : `Gold Prize: ${info.buckleTitle}`}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => startEvent(evId)}
                          className="w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-transform active:scale-98 whitespace-nowrap"
                          style={{ backgroundColor: info.accentBg }}
                        >
                          <Play className="w-4 h-4 fill-current shrink-0" />
                          <span>Ride {info.title}</span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Step 3: Engraved Championship Belt Buckle Trophy Case */}
              <section aria-label="Championship Rodeo Buckle Case" className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Championship Rodeo Buckle Trophy Case
                  </h3>
                  <span className="text-xs font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
                    {earnedBuckleIds.size}/{RODEO_BUCKLES.length} Buckles · {state.rodeoGoldWins ?? 0} Gold Runs
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {RODEO_BUCKLES.map((buckle) => {
                    const won = earnedBuckleIds.has(buckle.id);
                    return (
                      <div
                        key={buckle.id}
                        className={`rounded-2xl border p-3.5 flex items-center gap-3.5 ${
                          won
                            ? 'border-[#D97706]/60 bg-[#FFFBEB]'
                            : 'border-[#DFD2B8] bg-white'
                        }`}
                      >
                        <RodeoBuckleBadge tier={buckle.tier} unlocked={won} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[#8C5A2B]">
                            {buckle.eventLabel} · +${buckle.rewardCoins}
                          </div>
                          <div className="font-[var(--font-display)] text-sm font-bold text-[#263A1F] leading-snug">
                            {buckle.title}
                          </div>
                          <p className="text-xs text-[#574938] mt-0.5 leading-snug">
                            {buckle.description}
                          </p>
                          <div className="mt-1 text-[11px] font-bold text-[#15803D]">
                            {won ? 'Won & Engraved!' : 'Ride in the Arena to Win'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {(phase === 'COUNTDOWN' || phase === 'PLAYING') && (
            <div className="space-y-3">
              {/* Unobtrusive Top Arena HUD */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFD2B8] bg-[#F4ECDC] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#263A1F]">
                <div>
                  {RODEO_EVENT_NAMES[selectedEvent]} · Riding {activeHorse.name}
                </div>
                <div className="font-[var(--font-mono)] tabular-nums text-[#9A3412]">
                  {liveProgressLabel} · Score {liveScore}
                </div>
              </div>

              {/* Interactive 60fps Rodeo Arena Canvas */}
              <div className="relative w-full aspect-[720/390] rounded-2xl overflow-hidden border-2 border-[#9A6B3A] bg-[#B88450] shadow-inner select-none">
                <canvas
                  ref={canvasRef}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  onPointerLeave={handleCanvasPointerLeave}
                  className="w-full h-full block cursor-pointer touch-none select-none"
                />

                {phase === 'COUNTDOWN' && (
                  <div className="absolute inset-0 bg-[#1F140A]/55 flex flex-col items-center justify-center text-white text-center p-4">
                    <div className="text-xs sm:text-sm font-bold text-[#FDE68A]">
                      {RODEO_EVENT_NAMES[selectedEvent]} · {activeHorse.name}
                    </div>
                    <div className="font-[var(--font-display)] text-6xl sm:text-7xl font-bold mt-1 tabular-nums drop-shadow-md">
                      {countdownNum}
                    </div>
                    <p className="text-xs sm:text-sm text-[#FFFDF5] mt-2 max-w-md">
                      {EVENT_INFO[selectedEvent].howToPlay}
                    </p>
                  </div>
                )}
              </div>

              {/* Big Responsive Touch Controls Underneath Arena */}
              {selectedEvent === 'pole_bending' ? (
                <div className="space-y-1.5">
                  <div className="text-center text-xs font-semibold text-[#5C4B3A]">
                    Slide your finger or mouse cursor anywhere on the arena to steer smoothly — or tap a lane below!
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      disabled={phase !== 'PLAYING'}
                      onPointerDown={() => laneChangeRef.current?.(0)}
                      className="min-h-[54px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] active:scale-95 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <ChevronUp className="w-5 h-5" />
                      <span>Top Lane</span>
                    </button>
                    <button
                      type="button"
                      disabled={phase !== 'PLAYING'}
                      onPointerDown={() => laneChangeRef.current?.(1)}
                      className="min-h-[54px] rounded-xl bg-[#D97706] hover:bg-[#B45309] active:scale-95 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <span>Middle Lane</span>
                    </button>
                    <button
                      type="button"
                      disabled={phase !== 'PLAYING'}
                      onPointerDown={() => laneChangeRef.current?.(2)}
                      className="min-h-[54px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] active:scale-95 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <ChevronDown className="w-5 h-5" />
                      <span>Bottom Lane</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={phase !== 'PLAYING'}
                  onPointerDown={() => actionTriggerRef.current?.()}
                  className="w-full min-h-[58px] rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] active:scale-98 text-white font-[var(--font-display)] text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Sparkles className="w-5 h-5 shrink-0" />
                  <span>
                    {selectedEvent === 'barrel_racing'
                      ? 'GALLOP BOOST! (Steer Horse with Finger or Cursor)'
                      : 'TAP TO JUMP! (or Lift Finger / Cursor Up)'}
                  </span>
                </button>
              )}
            </div>
          )}

          {phase === 'RESULTS' && (
            <div className="max-w-xl mx-auto rounded-2xl border-2 border-[#D97706]/60 bg-white p-5 sm:p-6 text-center space-y-4 shadow-md">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] mx-auto">
                <Award className="w-8 h-8" />
              </div>

              <div>
                <div className="text-xs font-bold text-[#8C5A2B]">
                  {RODEO_EVENT_NAMES[selectedEvent]} · {activeHorse.name}
                </div>
                <h3 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#263A1F] mt-1 tabular-nums">
                  {lastFinalScore}/100 ·{' '}
                  {lastFinalScore >= 80
                    ? 'Gold Champion Run!'
                    : lastFinalScore >= 55
                    ? 'Silver Ribbon Ride!'
                    : 'Bronze Trail Ride!'}
                </h3>
                {poiseBonus > 0 && (
                  <p className="text-xs font-semibold text-[#15803D] mt-1">
                    Includes +{poiseBonus} Farm Horse Poise Bonus!
                  </p>
                )}
              </div>

              {lastOutcome && (
                <div className="rounded-xl border border-[#DFD2B8] bg-[#FAF4E8] p-3.5 text-sm font-semibold text-[#263A1F] space-y-1">
                  <div className="font-[var(--font-mono)] tabular-nums text-[#9A3412]">
                    {lastOutcome.totalCoins > 0
                      ? `Prize Earned: +$${lastOutcome.totalCoins} · +${lastOutcome.totalXp} XP`
                      : `Practice Ride Complete · +${lastOutcome.totalXp} XP`}
                  </div>
                  <div className="text-xs font-medium text-[#5C4B3A]">
                    {lastOutcome.dailyPursesLeft > 0
                      ? `${lastOutcome.dailyPursesLeft} daily prize ${lastOutcome.dailyPursesLeft === 1 ? 'purse' : 'purses'} remaining today!`
                      : 'All 3 daily prize purses claimed today — practice for personal bests & Buckles anytime, and purses refresh at sunrise!'}
                  </div>
                </div>
              )}

              {/* Newly Won Engraved Championship Belt Buckles Showcase! */}
              {lastOutcome && lastOutcome.newlyEarnedBuckles.length > 0 && (
                <div className="rounded-2xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4 space-y-3">
                  <div className="text-xs font-bold text-[#B45309] inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>New Championship Rodeo Buckle Won!</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {lastOutcome.newlyEarnedBuckles.map((b) => (
                      <div key={b.id} className="flex flex-col items-center gap-1.5">
                        <RodeoBuckleBadge tier={b.tier} unlocked size="lg" />
                        <div className="font-[var(--font-display)] text-sm font-bold text-[#263A1F]">
                          {b.title}
                        </div>
                        <div className="text-xs font-semibold text-[#15803D] font-[var(--font-mono)] tabular-nums">
                          +${b.rewardCoins} Bonus · +{b.rewardXp} XP
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => startEvent(selectedEvent)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('click');
                    setPhase('LOBBY');
                  }}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#C9B38A] bg-[#F4ECDC] hover:bg-[#EAE0CB] text-sm font-bold text-[#263A1F] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2D5A27]" />
                  <span>All Rodeo Events &amp; Buckles</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
