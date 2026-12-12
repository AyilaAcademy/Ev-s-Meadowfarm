import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Flame, Hand, Play, RotateCcw, Shield, Trophy, X } from 'lucide-react';
import { farmAudio } from '../game/audio';
import { BULL_NAMES } from '../game/data';
import {
  BULL_RIDE_BUCKLES,
  BULL_RIDE_DAILY_PURSE_LIMIT,
  BullRideOutcome,
  getBullRideDailyPursesLeft,
} from '../game/engine';
import { BullRideDifficulty, FarmState } from '../game/types';
import { AnimalIcon } from './FarmIcons';
import { RodeoBuckleBadge } from './HorseRodeoModal';

interface BullRidingModalProps {
  state: FarmState;
  initialBullIndex?: number;
  onRecordRun: (params: {
    bullIndex: number;
    difficulty: BullRideDifficulty;
    survivedSeconds: number;
    accuracyPct: number;
    score: number;
    completed8Sec: boolean;
  }) => BullRideOutcome;
  onClose: () => void;
}

const RIDE_DURATION_SEC = 8.0;

const DIFFICULTY_CONFIG: Record<
  BullRideDifficulty,
  {
    label: string;
    subtitle: string;
    targetRadius: number;
    speedMult: number;
    kickFreq: number;
    drainRate: number;
    recoverRate: number;
    badgeBg: string;
    badgeText: string;
  }
> = {
  gentle: {
    label: 'Gentle Barn Bull',
    subtitle: 'Wide grip zone & steady bucking — great for younger riders!',
    targetRadius: 72,
    speedMult: 0.72,
    kickFreq: 0.9,
    drainRate: 24,
    recoverRate: 15,
    badgeBg: 'bg-[#DCFCE7]',
    badgeText: 'text-[#166534]',
  },
  rowdy: {
    label: 'Rowdy Ranch Bull',
    subtitle: 'Snappy spins, leaps & arena darts — true rodeo excitement!',
    targetRadius: 56,
    speedMult: 1.08,
    kickFreq: 1.35,
    drainRate: 36,
    recoverRate: 12,
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
  },
  thunder: {
    label: 'Thunder Champion Bull',
    subtitle: 'Fast wild bucking & sudden turns — win the Legend Buckle!',
    targetRadius: 46,
    speedMult: 1.44,
    kickFreq: 1.8,
    drainRate: 46,
    recoverRate: 10,
    badgeBg: 'bg-[#FEE2E2]',
    badgeText: 'text-[#991B1B]',
  },
};

const BULL_COAT_THEMES = [
  { body: '#7C321A', dark: '#4A1B0C', stripe: '#9A4326', horn: '#FEF3C7', hornTip: '#451A03' },
  { body: '#27272A', dark: '#09090B', stripe: '#3F3F46', horn: '#FDE68A', hornTip: '#1C1917' },
  { body: '#9A4A1C', dark: '#5C280B', stripe: '#B45D28', horn: '#FFFBEB', hornTip: '#78350F' },
  { body: '#57534E', dark: '#292524', stripe: '#78716C', horn: '#FEF3C7', hornTip: '#44403C' },
];

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  color: string;
  size: number;
}

export const BullRidingModal: React.FC<BullRidingModalProps> = ({
  state,
  initialBullIndex = 0,
  onRecordRun,
  onClose,
}) => {
  const bullsPen = state.animals.bulls;
  const ownedBullsCount = bullsPen?.unlocked ? bullsPen.count : 0;

  const [selectedBullIndex, setSelectedBullIndex] = useState<number>(
    ownedBullsCount > 0 ? Math.min(initialBullIndex, ownedBullsCount - 1) : 0
  );
  const [difficulty, setDifficulty] = useState<BullRideDifficulty>('rowdy');
  const [phase, setPhase] = useState<'ready' | 'countdown' | 'riding' | 'finished'>('ready');
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [hudTime, setHudTime] = useState<number>(0);
  const [hudGrip, setHudGrip] = useState<number>(100);
  const [hudOnBull, setHudOnBull] = useState<boolean>(true);
  const [hudScore, setHudScore] = useState<number>(0);
  const [runOutcome, setRunOutcome] = useState<{
    outcome: BullRideOutcome;
    survivedSeconds: number;
    accuracyPct: number;
    score: number;
    completed8Sec: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const bullName =
    ownedBullsCount > 0
      ? BULL_NAMES[selectedBullIndex % BULL_NAMES.length] || `Bull #${selectedBullIndex + 1}`
      : 'Thunder (Arena Bull)';

  const pursesLeft = getBullRideDailyPursesLeft(state);
  const ownedBuckles = new Set(state.bullRideBuckles ?? []);

  // Live simulation state kept in ref for crisp 60fps canvas animation
  const simRef = useRef({
    active: false,
    elapsed: 0,
    grip: 100,
    onBullTime: 0,
    totalTime: 0,
    isPointerOnBull: false,
    pointerX: 360,
    pointerY: 230,
    pointerInside: false,
    pointerDown: false,
    // Bull kinematics in normalized canvas coordinates (720 x 420 virtual space)
    bullX: 360,
    bullY: 242,
    bullVx: 0,
    bullVy: 0,
    targetX: 360,
    targetY: 242,
    nextShiftAt: 0.45,
    buckPhase: 0,
    headTilt: 0,
    hornToss: 0,
    shake: 0,
    snortCooldown: 0,
    dust: [] as DustPuff[],
    confetti: [] as ConfettiPiece[],
    lastHudSync: 0,
    buckedOff: false,
    completed8Sec: false,
  });

  const finishRide = useCallback(
    (survivedSeconds: number, onBullTime: number, completed8Sec: boolean) => {
      const sim = simRef.current;
      sim.active = false;
      sim.completed8Sec = completed8Sec;
      sim.buckedOff = !completed8Sec;

      const accuracyPct = survivedSeconds > 0.05 ? Math.round((onBullTime / survivedSeconds) * 100) : 0;
      const timeScore = (Math.min(RIDE_DURATION_SEC, survivedSeconds) / RIDE_DURATION_SEC) * 65;
      const gripBonus = (accuracyPct / 100) * 35;
      const score = Math.max(8, Math.min(100, Math.round(timeScore + gripBonus)));

      if (completed8Sec) {
        farmAudio.playSfx('levelUp');
        // Celebrate with bright rodeo confetti!
        const colors = ['#F59E0B', '#EF4444', '#16A34A', '#3B82F6', '#FDE047', '#EC4899'];
        sim.confetti = Array.from({ length: 58 }, () => ({
          x: 120 + Math.random() * 480,
          y: 40 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 210,
          vy: -60 - Math.random() * 140,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 5 + Math.random() * 5,
        }));
      } else {
        farmAudio.playSfx('bullRoar', 0.96);
      }

      const outcome = onRecordRun({
        bullIndex: selectedBullIndex,
        difficulty,
        survivedSeconds,
        accuracyPct,
        score,
        completed8Sec,
      });

      setHudTime(survivedSeconds);
      setHudGrip(completed8Sec ? Math.round(sim.grip) : 0);
      setHudScore(score);
      setRunOutcome({ outcome, survivedSeconds, accuracyPct, score, completed8Sec });
      setPhase('finished');
    },
    [difficulty, onRecordRun, selectedBullIndex]
  );

  const startRideSequence = useCallback(() => {
    farmAudio.playSfx('bull', 1.0);
    setRunOutcome(null);
    setHudTime(0);
    setHudGrip(100);
    setHudScore(0);
    setHudOnBull(true);

    const sim = simRef.current;
    sim.active = false;
    sim.elapsed = 0;
    sim.grip = 100;
    sim.onBullTime = 0;
    sim.totalTime = 0;
    sim.bullX = 360;
    sim.bullY = 246;
    sim.bullVx = 0;
    sim.bullVy = 0;
    sim.targetX = 360;
    sim.targetY = 246;
    sim.nextShiftAt = 0.35;
    sim.buckPhase = 0;
    sim.headTilt = 0;
    sim.hornToss = 0;
    sim.shake = 0;
    sim.snortCooldown = 0.8;
    sim.dust = [];
    sim.confetti = [];
    sim.buckedOff = false;
    sim.completed8Sec = false;

    setCountdownNum(3);
    setPhase('countdown');
  }, []);

  // 3-2-1 Open the Chute countdown
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdownNum <= 0) {
      farmAudio.playSfx('bullRoar', 1.0);
      simRef.current.active = true;
      setPhase('riding');
      return;
    }
    const timer = window.setTimeout(() => {
      farmAudio.playSfx('click');
      setCountdownNum((prev) => prev - 1);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [phase, countdownNum]);

  // Pointer & touch coordinate helper (maps CSS pixels to virtual 720x420 arena)
  const updatePointerFromEvent = useCallback((e: React.PointerEvent<HTMLCanvasElement>, isDown?: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 720;
    const y = ((e.clientY - rect.top) / rect.height) * 420;
    const sim = simRef.current;
    sim.pointerX = x;
    sim.pointerY = y;
    sim.pointerInside = true;
    if (typeof isDown === 'boolean') {
      sim.pointerDown = isDown;
    }
  }, []);

  // Main 60fps 1st/2nd-person Rodeo Arena Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let idleTime = 0;

    const cfg = DIFFICULTY_CONFIG[difficulty];
    const coat = BULL_COAT_THEMES[selectedBullIndex % BULL_COAT_THEMES.length];

    const render = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      idleTime += dt;

      const sim = simRef.current;
      const W = 720;
      const H = 420;

      // Update bull physics during active ride
      if (sim.active) {
        sim.elapsed += dt;
        sim.totalTime += dt;
        sim.buckPhase += dt * (5.2 + cfg.kickFreq * 2.4);
        sim.snortCooldown = Math.max(0, sim.snortCooldown - dt);

        // Ramp intensity smoothly through the 8 seconds!
        const ramp = 1 + (sim.elapsed / RIDE_DURATION_SEC) * 0.48;

        // Pick dynamic new darting/bucking waypoints around the arena
        if (sim.elapsed >= sim.nextShiftAt) {
          const marginX = 132;
          const minY = 175;
          const maxY = 315;
          // Encourage real cross-arena movement so bull doesn't just sit still!
          let nx = marginX + Math.random() * (W - marginX * 2);
          let ny = minY + Math.random() * (maxY - minY);
          if (Math.hypot(nx - sim.bullX, ny - sim.bullY) < 120) {
            nx = sim.bullX < W / 2 ? W - marginX - Math.random() * 140 : marginX + Math.random() * 140;
          }
          sim.targetX = nx;
          sim.targetY = ny;
          sim.nextShiftAt = sim.elapsed + Math.max(0.32, (0.95 - Math.random() * 0.35) / (cfg.kickFreq * ramp * 0.65));

          // Kick up a burst of sunlit arena dust on every sudden turn!
          for (let i = 0; i < 6; i++) {
            sim.dust.push({
              x: sim.bullX + (Math.random() - 0.5) * 90,
              y: sim.bullY + 62 + (Math.random() - 0.5) * 20,
              vx: (Math.random() - 0.5) * 110,
              vy: -25 - Math.random() * 55,
              r: 10 + Math.random() * 14,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.35,
              color: Math.random() > 0.35 ? 'rgba(217, 179, 130, 0.68)' : 'rgba(254, 243, 199, 0.55)',
            });
          }

          if (sim.snortCooldown <= 0 && Math.random() < 0.45) {
            farmAudio.playSfx('bullRoar', 0.95 + Math.random() * 0.12);
            sim.snortCooldown = 2.85;
          }
        }

        // Spring-chase target + rhythmic vertical bucking kick
        const steer = 5.6 * cfg.speedMult * ramp;
        const ax = (sim.targetX - sim.bullX) * steer;
        const ay = (sim.targetY - sim.bullY) * steer;
        sim.bullVx = (sim.bullVx + ax * dt) * Math.pow(0.14, dt);
        sim.bullVy = (sim.bullVy + ay * dt) * Math.pow(0.14, dt);

        // Add figure-8 sway & sudden buck hops
        const buckHop = Math.sin(sim.buckPhase * 1.45) * 34 * cfg.speedMult;
        const swayX = Math.cos(sim.buckPhase * 0.85) * 26 * cfg.speedMult;

        sim.bullX = Math.max(115, Math.min(W - 115, sim.bullX + (sim.bullVx + swayX) * dt));
        sim.bullY = Math.max(165, Math.min(325, sim.bullY + (sim.bullVy + buckHop) * dt));

        sim.headTilt = Math.max(-0.42, Math.min(0.42, sim.bullVx * 0.0018 + Math.sin(sim.buckPhase) * 0.14));
        sim.hornToss = Math.sin(sim.buckPhase * 1.6) * 16;

        // Check if player's cursor or finger is on the bull's saddle target zone!
        const saddleCenterX = sim.bullX;
        const saddleCenterY = sim.bullY + 6;
        const dist = Math.hypot(sim.pointerX - saddleCenterX, sim.pointerY - saddleCenterY);
        const onBull = sim.pointerInside && dist <= cfg.targetRadius + 14;
        sim.isPointerOnBull = onBull;

        if (onBull) {
          sim.onBullTime += dt;
          sim.grip = Math.min(100, sim.grip + cfg.recoverRate * dt);
          sim.shake = Math.max(0, sim.shake - dt * 12);
          // Sparkle dust when holding tight!
          if (Math.random() < 0.25) {
            sim.dust.push({
              x: saddleCenterX + (Math.random() - 0.5) * 55,
              y: saddleCenterY + (Math.random() - 0.5) * 35,
              vx: (Math.random() - 0.5) * 60,
              vy: -30 - Math.random() * 40,
              r: 3.5 + Math.random() * 3,
              life: 0,
              maxLife: 0.35,
              color: 'rgba(253, 224, 71, 0.92)',
            });
          }
        } else {
          sim.grip = Math.max(0, sim.grip - cfg.drainRate * dt);
          sim.shake = Math.min(7, sim.shake + dt * 18);
        }

        // Sync React HUD ~15x/sec so UI stays super responsive without over-rendering
        if (ts - sim.lastHudSync > 65) {
          sim.lastHudSync = ts;
          setHudTime(Math.min(RIDE_DURATION_SEC, sim.elapsed));
          setHudGrip(Math.round(sim.grip));
          setHudOnBull(onBull);
          const pct = sim.elapsed > 0.05 ? sim.onBullTime / sim.elapsed : 1;
          setHudScore(Math.round((Math.min(RIDE_DURATION_SEC, sim.elapsed) / RIDE_DURATION_SEC) * 65 + pct * 35));
        }

        // Check end conditions: 8-second buzzer OR bucked off!
        if (sim.elapsed >= RIDE_DURATION_SEC) {
          finishRide(RIDE_DURATION_SEC, sim.onBullTime, true);
        } else if (sim.grip <= 0) {
          finishRide(sim.elapsed, sim.onBullTime, false);
        }
      } else if (phase === 'ready' || phase === 'countdown') {
        // Breathing & pawing eagerly inside the rodeo chute
        sim.bullX = 360 + Math.sin(idleTime * 2.4) * 6;
        sim.bullY = 248 + Math.sin(idleTime * 4.2) * 4;
        sim.headTilt = Math.sin(idleTime * 2.1) * 0.08;
        sim.hornToss = Math.sin(idleTime * 3.4) * 5;
      }

      // Update dust & confetti
      sim.dust = sim.dust.filter((p) => {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += dt * 14;
        return p.life < p.maxLife;
      });
      sim.confetti.forEach((c) => {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 320 * dt;
        c.rot += c.vrot * dt;
      });

      /* ================== DRAW 1ST/2ND-PERSON RODEO ARENA ================== */
      ctx.save();
      // Subtle dynamic camera shake when bucking/slipping
      if (sim.active) {
        const jx = (Math.random() - 0.5) * (2.5 + sim.shake);
        const jy = (Math.random() - 0.5) * (2.5 + sim.shake);
        ctx.translate(jx, jy);
      }

      // 1. Warm golden sunset rodeo sky
      const sky = ctx.createLinearGradient(0, 0, 0, 155);
      sky.addColorStop(0, '#4E8CC7');
      sky.addColorStop(0.55, '#A6CBE8');
      sky.addColorStop(1, '#FDE7B7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 165);

      // Rolling sunlit hills in distance
      ctx.fillStyle = '#7AA866';
      ctx.beginPath();
      ctx.moveTo(0, 150);
      ctx.quadraticCurveTo(170, 92, 360, 128);
      ctx.quadraticCurveTo(550, 98, 720, 140);
      ctx.lineTo(720, 170);
      ctx.lineTo(0, 170);
      ctx.closePath();
      ctx.fill();

      // 2. Rodeo Grandstand & Festive Bunting Flags (Parallax shift opposite bull movement!)
      const parallaxX = (360 - sim.bullX) * 0.16;
      ctx.save();
      ctx.translate(parallaxX, 0);

      // Wooden grandstand bleachers
      ctx.fillStyle = '#8C5A34';
      ctx.fillRect(-50, 108, W + 100, 48);
      ctx.fillStyle = '#6B4223';
      ctx.fillRect(-50, 118, W + 100, 5);
      ctx.fillRect(-50, 132, W + 100, 5);
      ctx.fillRect(-50, 146, W + 100, 5);

      // Cheering storybook spectators (bobbing enthusiastically!)
      const crowdColors = ['#EF4444', '#F59E0B', '#2563EB', '#16A34A', '#9333EA', '#EC4899'];
      for (let i = 0; i < 28; i++) {
        const cx = -20 + i * 28;
        const bounce = sim.active ? Math.abs(Math.sin(idleTime * 7 + i * 1.3)) * 5 : Math.sin(idleTime * 2 + i) * 1.5;
        ctx.fillStyle = crowdColors[i % crowdColors.length];
        ctx.beginPath();
        ctx.arc(cx, 126 - bounce, 6.5, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#FCD9B6';
        ctx.beginPath();
        ctx.arc(cx, 116 - bounce, 4.2, 0, Math.PI * 2);
        ctx.fill();
        // Little cowboy hats on every third spectator
        if (i % 3 === 0) {
          ctx.fillStyle = '#D97706';
          ctx.fillRect(cx - 6, 111 - bounce, 12, 2.2);
          ctx.fillRect(cx - 3.5, 108 - bounce, 7, 3.5);
        }
      }

      // Festive triangular rodeo pennant flags
      const flagColors = ['#DC2626', '#F59E0B', '#FFFDF7', '#2D5A27', '#2563EB'];
      ctx.strokeStyle = '#5C3A1E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-40, 86);
      ctx.quadraticCurveTo(360, 102, W + 40, 86);
      ctx.stroke();
      for (let f = 0; f < 18; f++) {
        const fx = -10 + f * 42;
        const fy = 89 + Math.sin((f / 17) * Math.PI) * 11;
        ctx.fillStyle = flagColors[f % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + 18, fy + 1);
        ctx.lineTo(fx + 9, fy + 16);
        ctx.closePath();
        ctx.fill();
      }

      // Heavy timber & steel rodeo arena back rail
      ctx.fillStyle = '#A1622F';
      ctx.fillRect(-60, 150, W + 120, 8);
      ctx.fillRect(-60, 168, W + 120, 8);
      ctx.fillStyle = '#78441E';
      for (let p = -40; p <= W + 60; p += 56) {
        ctx.fillRect(p, 144, 9, 44);
      }
      ctx.restore();

      // 3. Sunlit Rodeo Dirt Arena Floor (1st/2nd-person perspective trapezoid)
      const dirt = ctx.createLinearGradient(0, 178, 0, H);
      dirt.addColorStop(0, '#E4BA80');
      dirt.addColorStop(0.5, '#D29E5E');
      dirt.addColorStop(1, '#AE793E');
      ctx.fillStyle = dirt;
      ctx.fillRect(0, 178, W, H - 178);

      // Perspective arena hoof-track arcs
      ctx.strokeStyle = 'rgba(138, 90, 43, 0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(360 + parallaxX * 0.5, 310, 310, 85, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(360 + parallaxX * 0.5, 325, 220, 56, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Chute gate steel bars when waiting in 'ready' / 'countdown'
      if (phase === 'ready' || phase === 'countdown') {
        ctx.fillStyle = 'rgba(120, 68, 30, 0.38)';
        ctx.fillRect(0, 178, 128, H - 178);
        ctx.fillRect(W - 128, 178, 128, H - 178);
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 7;
        for (let y = 205; y <= 375; y += 44) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(132, y);
          ctx.moveTo(W - 132, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
      }

      // 4. Dust Puffs behind bull
      sim.dust.forEach((p) => {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 5. THE BUCKING BULL (1st/2nd-Person Close-Up Looking Right Over the Bull's Broad Back & Curved Horns!)
      const bx = sim.bullX;
      const by = sim.bullY;
      const buckLift = sim.active ? Math.sin(sim.buckPhase * 1.45) * 14 : 0;

      // Ground shadow under bull (shrinks slightly when bull leaps!)
      ctx.fillStyle = 'rgba(66, 36, 12, 0.34)';
      ctx.beginPath();
      ctx.ellipse(bx, by + 98, 92 - Math.abs(buckLift) * 0.8, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(bx, by + buckLift * 0.4);
      ctx.rotate(sim.headTilt);

      // Kicking hind/front hooves peeking beneath broad torso
      const hoofKick = sim.active ? Math.sin(sim.buckPhase * 2.1) * 14 : 0;
      ctx.fillStyle = coat.dark;
      ctx.beginPath();
      ctx.roundRect(-62, 48 + hoofKick * 0.4, 22, 44, 8);
      ctx.roundRect(40, 48 - hoofKick * 0.4, 22, 44, 8);
      ctx.fill();
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-62, 82 + hoofKick * 0.4, 22, 11);
      ctx.fillRect(40, 82 - hoofKick * 0.4, 22, 11);

      // Whipping bull tail at bottom-center (2nd-person perspective)
      const tailSwing = Math.sin(idleTime * (sim.active ? 14 : 4)) * 22;
      ctx.strokeStyle = coat.dark;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 62);
      ctx.quadraticCurveTo(tailSwing * 0.6, 86, tailSwing, 106);
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.ellipse(tailSwing, 110, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Massive muscular bull hindquarters & broad barrel back
      const backGrad = ctx.createRadialGradient(-16, -8, 12, 0, 14, 108);
      backGrad.addColorStop(0, coat.stripe);
      backGrad.addColorStop(0.55, coat.body);
      backGrad.addColorStop(1, coat.dark);
      ctx.fillStyle = backGrad;
      ctx.strokeStyle = '#29150B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 14, 92, 64, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Powerful hunched bull shoulders & neck hump (front-facing over the bull's head!)
      ctx.fillStyle = coat.dark;
      ctx.beginPath();
      ctx.ellipse(0, -34, 62, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bull's head & sweeping curved rodeo horns tossing up & down ahead of rider!
      ctx.save();
      ctx.translate(0, -64 + sim.hornToss * 0.55);

      // Left & Right sweeping curved horns
      ctx.fillStyle = coat.horn;
      ctx.strokeStyle = coat.hornTip;
      ctx.lineWidth = 3;
      // Left horn
      ctx.beginPath();
      ctx.moveTo(-36, -2);
      ctx.quadraticCurveTo(-96, -12, -108, -54);
      ctx.quadraticCurveTo(-76, -28, -32, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right horn
      ctx.beginPath();
      ctx.moveTo(36, -2);
      ctx.quadraticCurveTo(96, -12, 108, -54);
      ctx.quadraticCurveTo(76, -28, 32, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ears flicking below horns
      ctx.fillStyle = coat.body;
      ctx.beginPath();
      ctx.ellipse(-48, 8, 16, 8, -0.35, 0, Math.PI * 2);
      ctx.ellipse(48, 8, 16, 8, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Broad poll / top of bull's head
      ctx.fillStyle = coat.body;
      ctx.beginPath();
      ctx.ellipse(0, -4, 42, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Curly forehead tuft
      ctx.fillStyle = coat.dark;
      ctx.beginPath();
      ctx.arc(-10, -14, 9, 0, Math.PI * 2);
      ctx.arc(0, -17, 10, 0, Math.PI * 2);
      ctx.arc(10, -14, 9, 0, Math.PI * 2);
      ctx.fill();

      // Playful steam snort puffs out the sides of bull's nose when bucking!
      if (sim.active && Math.sin(sim.buckPhase * 1.2) > 0.55) {
        ctx.fillStyle = 'rgba(255, 253, 245, 0.72)';
        ctx.beginPath();
        ctx.arc(-44, -22, 11, 0, Math.PI * 2);
        ctx.arc(44, -22, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Braided Rodeo Bull Rope strapped across the bull's ribs + cowbell!
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-84, 8);
      ctx.quadraticCurveTo(0, -10, 84, 8);
      ctx.stroke();
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(-84, 8);
      ctx.quadraticCurveTo(0, -10, 84, 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // 6. GLOWING SADDLE GRIP ZONE (Target to keep Cursor or Finger inside!)
      const ringRadius = cfg.targetRadius;
      const isHolding = sim.active ? sim.isPointerOnBull : true;
      const pulse = 1 + Math.sin(idleTime * 8) * 0.05;

      ctx.save();
      ctx.translate(0, 6);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius * pulse, 0, Math.PI * 2);
      ctx.fillStyle = isHolding
        ? 'rgba(34, 197, 94, 0.24)'
        : 'rgba(239, 68, 68, 0.28)';
      ctx.fill();
      ctx.lineWidth = isHolding ? 4.5 : 5.5;
      ctx.strokeStyle = isHolding ? '#4ADE80' : '#F87171';
      ctx.stroke();

      // Inner leather rope handhold handle
      ctx.fillStyle = isHolding ? '#FEF08A' : '#FCA5A5';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-24, -10, 48, 20, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#451A03';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sim.active ? (isHolding ? 'HOLD ON!' : 'GRAB HERE!') : 'ROPE GRIP', 0, 4);
      ctx.restore();

      ctx.restore(); // End bull transform

      // 7. Rider's Glove / Hand Indicator tracking Cursor or Finger in 1st-Person POV!
      if (sim.pointerInside && (sim.active || phase === 'countdown')) {
        const px = sim.pointerX;
        const py = sim.pointerY;
        const onTarget = sim.active ? sim.isPointerOnBull : true;

        ctx.save();
        ctx.translate(px, py);
        // Subtle glowing ring around finger/cursor
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fillStyle = onTarget ? 'rgba(74, 222, 128, 0.34)' : 'rgba(248, 113, 113, 0.36)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = onTarget ? '#16A34A' : '#DC2626';
        ctx.stroke();

        // Cozy leather rodeo riding glove icon
        ctx.fillStyle = '#D97706';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-10, -8, 20, 17, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(-7, 4, 14, 4);
        ctx.restore();
      }

      // 8. Celebration Confetti on 8-Second Win!
      sim.confetti.forEach((c) => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.65);
        ctx.restore();
      });

      // 9. Ready / Countdown Overlay inside Canvas
      if (phase === 'ready') {
        ctx.fillStyle = 'rgba(30, 20, 12, 0.44)';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#FFFDF7';
        ctx.font = '800 28px "Fraunces", serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Chute #1: ${bullName}`, W / 2, 112);

        ctx.fillStyle = '#FEF08A';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Keep your cursor or finger on the bucking bull for 8.0 seconds!', W / 2, 144);
      } else if (phase === 'countdown') {
        ctx.fillStyle = 'rgba(30, 20, 12, 0.25)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 7;
        ctx.font = '900 76px "Fraunces", serif';
        ctx.textAlign = 'center';
        const txt = countdownNum > 0 ? String(countdownNum) : 'RIDE!';
        ctx.strokeText(txt, W / 2, H / 2 + 24);
        ctx.fillText(txt, W / 2, H / 2 + 24);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Place your finger or cursor on the bull rope now!', W / 2, H / 2 + 64);
      }

      ctx.restore(); // End camera shake
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [bullName, countdownNum, difficulty, finishRide, phase, selectedBullIndex]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Bull Riding Rodeo Arena"
    >
      <div className="relative w-full max-w-4xl rounded-3xl border-4 border-[#9A5B2A] bg-[#FAF3E3] shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Top Rodeo Banner Header */}
        <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#B45309] px-4 sm:px-6 py-3.5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFDF7] border-2 border-[#FDE68A] flex items-center justify-center shrink-0 shadow-xs">
              <AnimalIcon type="bulls" variant={selectedBullIndex} className="w-9 h-9" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold leading-tight truncate">
                Bull Riding Rodeo Challenge
              </h2>
              <p className="text-xs text-[#FDE68A] font-medium truncate">
                1st-Person Chute POV · Hold your cursor or finger on the bucking bull for 8 seconds!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-black/25 px-3 py-1.5 text-xs font-bold font-[var(--font-mono)] tabular-nums text-[#FEF08A]">
              <Trophy className="w-3.5 h-3.5" />
              <span>
                Purses Left: {pursesLeft}/{BULL_RIDE_DAILY_PURSE_LIMIT}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                onClose();
              }}
              aria-label="Close Bull Riding Arena"
              className="min-h-[42px] min-w-[42px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Live Ride HUD Bar */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border-2 border-[#DFD2B8] bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                8-Second Clock
              </div>
              <div className="font-[var(--font-mono)] text-lg sm:text-xl font-extrabold text-[#263A1F] tabular-nums">
                {hudTime.toFixed(1)}s{' '}
                <span className="text-xs font-bold text-[#7A6A55]">/ {RIDE_DURATION_SEC.toFixed(1)}s</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-[#EFE6D5] overflow-hidden">
                <div
                  className="h-full bg-[#2D5A27] transition-all duration-75"
                  style={{ width: `${Math.min(100, (hudTime / RIDE_DURATION_SEC) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#DFD2B8] bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                Rope Grip Meter
              </div>
              <div
                className={`font-[var(--font-mono)] text-lg sm:text-xl font-extrabold tabular-nums ${
                  hudGrip >= 55 ? 'text-[#15803D]' : hudGrip >= 25 ? 'text-[#D97706]' : 'text-[#DC2626]'
                }`}
              >
                {hudGrip}%
              </div>
              <div className="mt-1 h-2 rounded-full bg-[#EFE6D5] overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    hudGrip >= 55 ? 'bg-[#22C55E]' : hudGrip >= 25 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, hudGrip))}%` }}
                />
              </div>
            </div>

            <div
              className={`rounded-2xl border-2 px-3 py-2 flex flex-col justify-center ${
                phase === 'riding'
                  ? hudOnBull
                    ? 'border-[#86EFAC] bg-[#ECFDF5]'
                    : 'border-[#FCA5A5] bg-[#FEF2F2]'
                  : 'border-[#DFD2B8] bg-white'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                Ride Status
              </div>
              <div
                className={`text-sm sm:text-base font-extrabold leading-tight ${
                  phase === 'riding'
                    ? hudOnBull
                      ? 'text-[#15803D]'
                      : 'text-[#DC2626]'
                    : 'text-[#9A3412]'
                }`}
              >
                {phase === 'riding'
                  ? hudOnBull
                    ? 'HOLDING ON!'
                    : 'STAY ON BULL!'
                  : phase === 'finished'
                  ? runOutcome?.completed8Sec
                    ? '8-SEC BUZZER!'
                    : 'BUCKED OFF!'
                  : 'IN THE CHUTE'}
              </div>
              <div className="text-[11px] font-bold font-[var(--font-mono)] text-[#5C4B3A] tabular-nums">
                Score: {hudScore}/100
              </div>
            </div>
          </div>

          {/* Interactive 1st/2nd-Person Arena Canvas */}
          <div className="relative rounded-2xl border-4 border-[#78441E] bg-[#D29E5E] overflow-hidden shadow-inner">
            <canvas
              ref={canvasRef}
              width={720}
              height={420}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                updatePointerFromEvent(e, true);
              }}
              onPointerMove={(e) => updatePointerFromEvent(e)}
              onPointerUp={(e) => updatePointerFromEvent(e, false)}
              onPointerCancel={() => {
                simRef.current.pointerDown = false;
                simRef.current.pointerInside = false;
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'touch') {
                  simRef.current.pointerInside = false;
                }
              }}
              className="w-full h-auto block aspect-[720/420] touch-none select-none cursor-crosshair"
            />

            {/* Floating Start Button when Ready */}
            {phase === 'ready' && (
              <div className="absolute inset-x-0 bottom-5 flex justify-center px-4 pointer-events-none">
                <button
                  type="button"
                  onClick={startRideSequence}
                  className="pointer-events-auto min-h-[54px] px-7 py-3 rounded-2xl bg-[#D97706] hover:bg-[#B45309] border-2 border-[#FEF08A] text-white font-[var(--font-display)] text-lg font-bold shadow-xl inline-flex items-center gap-2.5 cursor-pointer animate-bounce"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Open the Chute &amp; Ride!</span>
                </button>
              </div>
            )}

            {/* Post-Ride Celebration / Try Again Overlay */}
            {phase === 'finished' && runOutcome && (
              <div className="absolute inset-0 bg-[#1C130C]/75 backdrop-blur-[2px] flex items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border-3 border-[#F59E0B] bg-[#FFFDF7] p-5 text-center shadow-2xl space-y-3">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FEF3C7] border-2 border-[#F59E0B] mx-auto">
                    {runOutcome.completed8Sec ? (
                      <Trophy className="w-8 h-8 text-[#D97706]" />
                    ) : (
                      <Flame className="w-8 h-8 text-[#EA580C]" />
                    )}
                  </div>

                  <div>
                    <h3 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
                      {runOutcome.completed8Sec
                        ? 'YEEHAW! 8-Second Buzzer!'
                        : 'Tossed into the Soft Hay!'}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#5C4B3A] font-medium">
                      {runOutcome.outcome.message}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F6EFE0] p-2.5 text-center">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-[#75624E]">Time</div>
                      <div className="font-[var(--font-mono)] text-base font-extrabold text-[#263A1F] tabular-nums">
                        {runOutcome.survivedSeconds.toFixed(1)}s
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase text-[#75624E]">On-Bull Grip</div>
                      <div className="font-[var(--font-mono)] text-base font-extrabold text-[#15803D] tabular-nums">
                        {runOutcome.accuracyPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase text-[#75624E]">Reward</div>
                      <div className="font-[var(--font-mono)] text-base font-extrabold text-[#B45309] tabular-nums">
                        +${runOutcome.outcome.totalCoins}
                      </div>
                    </div>
                  </div>

                  {runOutcome.outcome.newlyEarnedBuckles.length > 0 && (
                    <div className="rounded-xl border border-[#F59E0B] bg-[#FFFBEB] p-2.5 flex items-center justify-center gap-2 text-xs font-bold text-[#92400E]">
                      <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                      <span>
                        New Buckle Won: {runOutcome.outcome.newlyEarnedBuckles.map((b) => b.title).join(', ')}!
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={startRideSequence}
                      className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Ride Again!</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        farmAudio.playSfx('click');
                        onClose();
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border-2 border-[#D5C6AA] bg-white hover:bg-[#F5EFE2] text-sm font-bold text-[#4A3D2C] cursor-pointer"
                    >
                      Back to Bull Pen
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Setup Controls: Pick Bull + Pick Difficulty + How to Play */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Difficulty Picker */}
            <div className="rounded-2xl border border-[#DFD2B8] bg-white p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#263A1F]">
                <Shield className="w-4 h-4 text-[#B45309]" />
                <span>Choose Bull Challenge Level</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {(['gentle', 'rowdy', 'thunder'] as BullRideDifficulty[]).map((diff) => {
                  const info = DIFFICULTY_CONFIG[diff];
                  const active = difficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      disabled={phase === 'riding' || phase === 'countdown'}
                      onClick={() => {
                        farmAudio.playSfx('click');
                        setDifficulty(diff);
                      }}
                      className={`min-h-[44px] text-left rounded-xl border-2 px-3 py-2 transition-colors cursor-pointer disabled:opacity-55 ${
                        active
                          ? 'border-[#B45309] bg-[#FFFBEB]'
                          : 'border-[#E8DEC8] bg-[#FCF9F2] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#263A1F]">{info.label}</span>
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${info.badgeBg} ${info.badgeText}`}>
                          {diff === 'gentle' ? 'Easy' : diff === 'rowdy' ? 'Medium' : 'Wild!'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5C4B3A] mt-0.5">{info.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bull Selector & Belt Buckle Trophy Shelf */}
            <div className="rounded-2xl border border-[#DFD2B8] bg-white p-3.5 space-y-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#263A1F] mb-2">
                  <Hand className="w-4 h-4 text-[#2D5A27]" />
                  <span>
                    {ownedBullsCount > 0 ? 'Choose Your Rodeo Bull' : 'Arena Practice Bull'}
                  </span>
                </div>
                {ownedBullsCount > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: ownedBullsCount }, (_, idx) => {
                      const name = BULL_NAMES[idx % BULL_NAMES.length] || `Bull #${idx + 1}`;
                      const selected = selectedBullIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={phase === 'riding' || phase === 'countdown'}
                          onClick={() => {
                            farmAudio.playSfx('bull', 0.94 + (idx % 3) * 0.05);
                            setSelectedBullIndex(idx);
                          }}
                          className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border-2 inline-flex items-center gap-2 text-xs font-bold cursor-pointer disabled:opacity-55 ${
                            selected
                              ? 'border-[#9A3412] bg-[#FFF7ED] text-[#7C2D12]'
                              : 'border-[#E8DEC8] bg-[#FCF9F2] text-[#4A3D2C]'
                          }`}
                        >
                          <AnimalIcon type="bulls" variant={idx} className="w-6 h-6 shrink-0" />
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#5C4B3A]">
                    Riding <strong>Thunder (Arena Bull)</strong>! Unlock your own <strong>Rodeo Bulls</strong> pen to boost your bulls&apos; happiness every ride!
                  </p>
                )}
              </div>

              {/* Bull Riding Belt Buckles */}
              <div className="pt-2 border-t border-[#EFE6D5]">
                <div className="flex items-center justify-between text-xs font-bold text-[#263A1F] mb-2">
                  <span>Bull Riding Belt Buckles ({ownedBuckles.size}/{BULL_RIDE_BUCKLES.length})</span>
                  {state.bullRideBestSeconds ? (
                    <span className="font-[var(--font-mono)] text-[11px] text-[#2D5A27] tabular-nums">
                      Best: {state.bullRideBestSeconds.toFixed(1)}s
                    </span>
                  ) : null}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {BULL_RIDE_BUCKLES.map((buckle) => {
                    const earned = ownedBuckles.has(buckle.id);
                    return (
                      <div
                        key={buckle.id}
                        className={`rounded-xl border p-2 text-center ${
                          earned ? 'border-[#F59E0B] bg-[#FFFBEB]' : 'border-[#E8DEC8] bg-[#FAF6EC] opacity-65'
                        }`}
                      >
                        <div className="flex justify-center">
                          <RodeoBuckleBadge tier={buckle.tier} unlocked={earned} size="sm" />
                        </div>
                        <div className="mt-1 text-[10px] font-bold text-[#263A1F] leading-tight">
                          {buckle.title}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
