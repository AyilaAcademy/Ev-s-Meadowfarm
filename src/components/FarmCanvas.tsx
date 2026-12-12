import React, { useEffect, useRef } from 'react';
import {
  ANIMAL_ORDER,
  ANIMAL_SPECS,
  CROPS,
  FIELD_COLS,
  FIELD_COUNT,
  FIELD_ROWS,
  PLOTS_PER_FIELD,
  SEASON_INFO,
} from '../game/data';
import {
  getDayKey,
  getFarmDayPhase,
  getIllIndices,
  getPenAverageHealth,
  getPenBuildingTier,
  getPenMaxCount,
  getScarecrowCoverage,
  getUnbristledPigIndices,
  getUncollectedDuckIndices,
  getUngroomedHorseIndices,
  getUnmilkedCowIndices,
  getUnmilkedGoatIndices,
  getUnpatrolledOwlIndices,
  getUnplayedSheepdogIndices,
  getUnshornSheepIndices,
  isAnimalCleanNow,
} from '../game/engine';
import { drawCustomFarmerOnCanvas, FarmerTendingProp } from '../game/farmerCanvasRenderer';
import { AnimalType, CanvasEffectEvent, CropId, FarmState, PlotState } from '../game/types';

export type CanvasViewMode = 'fields' | 'animals';

interface FarmCanvasProps {
  state: FarmState;
  viewMode: CanvasViewMode;
  effectsQueue: CanvasEffectEvent[];
  onConsumeEffects: () => void;
  onPlotClick: (plotIndex: number) => void;
  onAnimalPenClick?: (type: AnimalType) => void;
  readOnly?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'drop' | 'leaf' | 'heart' | 'spark';
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface TractorPass {
  row: number;
  progress: number; // 0..1
  type: 'tractor' | 'harvester';
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface WorldLayout {
  width: number;
  height: number;
  horizonY: number;
  plots: Rect[];
  fieldBoxes: Rect[];
  barnBox: Rect;
  pens: Record<AnimalType, Rect>;
}

function computeLayout(
  w: number,
  viewportH: number,
  mode: CanvasViewMode,
  fieldCount: number
): WorldLayout {
  if (mode === 'animals') {
    const isPhone = w < 640;
    const isTablet = w >= 640 && w < 960;
    const horizonY = isPhone ? 66 : isTablet ? 76 : Math.round(Math.min(viewportH * 0.18, 90));
    const padX = isPhone ? 12 : isTablet ? 14 : Math.max(16, Math.round(w * 0.025));
    const barnH = isPhone ? 52 : Math.min(82, Math.max(48, horizonY * 0.88));
    const barnW = Math.min(132, barnH * 1.55);
    const barnBox: Rect = {
      x: w - padX - barnW,
      y: Math.max(4, horizonY - barnH * 0.78),
      w: barnW,
      h: barnH,
    };

    const pensTop = Math.max(horizonY + 12, 48);
    const gap = isPhone ? 12 : isTablet ? 14 : 16;
    const fullW = Math.max(220, w - padX * 2);

    // One spacious pen per row on ALL screen sizes (phone, tablet, and desktop)
    // so large animal flocks/herds never bunch up and every pen item is easy to view!
    const penW = isPhone ? fullW : isTablet ? Math.min(fullW, 920) : Math.min(fullW, 1120);
    const penX = Math.round((w - penW) / 2);
    const rowH = isPhone ? 128 : isTablet ? 152 : 168;

    const penRects = {} as Record<AnimalType, Rect>;
    ANIMAL_ORDER.forEach((type, idx) => {
      penRects[type] = {
        x: penX,
        y: pensTop + idx * (rowH + gap),
        w: penW,
        h: rowH,
      };
    });
    const pens: Record<AnimalType, Rect> = penRects;
    const totalH = Math.max(
      viewportH,
      pensTop + ANIMAL_ORDER.length * rowH + (ANIMAL_ORDER.length - 1) * gap + 24
    );

    return {
      width: w,
      height: totalH,
      horizonY,
      plots: [],
      fieldBoxes: [],
      barnBox,
      pens,
    };
  }

  // Expandable Cropland Fields View: fenced 4x4 fields grow cleanly in rows going downward!
  const safeFieldCount = Math.max(FIELD_COUNT, fieldCount);
  const isNarrow = w < 540;
  const horizonY = isNarrow ? 54 : 66;
  const outerPadX = isNarrow ? 10 : Math.max(16, Math.round(w * 0.025));
  const fieldPad = isNarrow ? 6 : 8;
  const fieldGapX = isNarrow ? 10 : Math.max(14, Math.min(22, Math.round(w * 0.016)));
  const fieldGapY = isNarrow ? 22 : 26;
  const fieldsPerRow = isNarrow ? 2 : 3;

  const totalBoxesAvailW = Math.max(200, w - outerPadX * 2 - fieldGapX * (fieldsPerRow - 1));
  const perFieldInnerW = Math.floor(totalBoxesAvailW / fieldsPerRow) - fieldPad * 2;
  const maxGridSide = Math.max(64, Math.min(perFieldInnerW, isNarrow ? 205 : 288));
  const gap = Math.max(3, Math.floor(maxGridSide * 0.028));
  const cellSize = Math.max(14, Math.floor((maxGridSide - gap * (FIELD_COLS - 1)) / FIELD_COLS));
  const gridW = cellSize * FIELD_COLS + gap * (FIELD_COLS - 1);
  const gridH = cellSize * FIELD_ROWS + gap * (FIELD_ROWS - 1);
  const boxW = gridW + fieldPad * 2;
  const boxH = gridH + fieldPad * 2;

  const rowCount = Math.ceil(safeFieldCount / fieldsPerRow);
  const topSafe = horizonY + 20;
  const fieldsBlockH = rowCount * boxH + Math.max(0, rowCount - 1) * fieldGapY;
  const contentH = topSafe + fieldsBlockH + 20;
  const minFillH = Math.max(220, viewportH);
  const totalH = Math.max(contentH, minFillH);
  const startY =
    contentH < minFillH
      ? Math.round(topSafe + (minFillH - topSafe - fieldsBlockH) * 0.42)
      : topSafe;

  const plots: Rect[] = [];
  const fieldBoxes: Rect[] = [];

  for (let rr = 0; rr < rowCount; rr++) {
    const colsInRow = Math.min(fieldsPerRow, safeFieldCount - rr * fieldsPerRow);
    const rowW = colsInRow * boxW + (colsInRow - 1) * fieldGapX;
    const rowStartX = Math.round((w - rowW) / 2);
    const boxY = startY + rr * (boxH + fieldGapY);

    for (let fc = 0; fc < colsInRow; fc++) {
      const boxX = rowStartX + fc * (boxW + fieldGapX);
      fieldBoxes.push({ x: boxX, y: boxY, w: boxW, h: boxH });
      const gridX = boxX + fieldPad;
      const gridY = boxY + fieldPad;
      for (let r = 0; r < FIELD_ROWS; r++) {
        for (let c = 0; c < FIELD_COLS; c++) {
          plots.push({
            x: gridX + c * (cellSize + gap),
            y: gridY + r * (cellSize + gap),
            w: cellSize,
            h: cellSize,
          });
        }
      }
    }
  }

  // Scenic red barn perched peacefully on the upper-right hillside above the fields
  const barnW = Math.min(120, Math.max(76, w * 0.16));
  const barnH = Math.min(70, Math.max(46, horizonY * 0.92));
  const barnBox: Rect = {
    x: w - barnW - Math.max(14, w * 0.03),
    y: Math.max(4, horizonY - barnH * 0.72),
    w: barnW,
    h: barnH,
  };

  const zero: Rect = { x: 0, y: 0, w: 0, h: 0 };
  return {
    width: w,
    height: totalH,
    horizonY,
    plots,
    fieldBoxes,
    barnBox,
    pens: {
      chickens: zero,
      ducks: zero,
      cows: zero,
      goats: zero,
      sheep: zero,
      horses: zero,
      bulls: zero,
      pigs: zero,
      sheepdog: zero,
      owls: zero,
    },
  };
}

function hitRect(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export const FarmCanvas: React.FC<FarmCanvasProps> = ({
  state,
  viewMode,
  effectsQueue,
  onConsumeEffects,
  onPlotClick,
  onAnimalPenClick,
  readOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stateRef = useRef<FarmState>(state);
  stateRef.current = state;

  const viewModeRef = useRef<CanvasViewMode>(viewMode);
  viewModeRef.current = viewMode;

  const readOnlyRef = useRef<boolean>(readOnly);
  readOnlyRef.current = readOnly;

  const fieldCount = Math.max(FIELD_COUNT, Math.ceil(state.plots.length / PLOTS_PER_FIELD));
  const fieldCountRef = useRef<number>(fieldCount);
  fieldCountRef.current = fieldCount;

  const resizeRef = useRef<(() => void) | null>(null);

  const callbacksRef = useRef({
    onPlotClick,
    onAnimalPenClick,
  });
  callbacksRef.current = {
    onPlotClick,
    onAnimalPenClick,
  };

  const layoutRef = useRef<WorldLayout | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const labelsRef = useRef<FloatingLabel[]>([]);
  const tractorsRef = useRef<TractorPass[]>([]);
  const hoverTargetRef = useRef<{ kind: string; index?: number; animal?: AnimalType } | null>(null);
  const farmerWalkerRef = useRef<{
    initialized: boolean;
    mode: CanvasViewMode;
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    facing: 1 | -1;
    walkPhase: number;
    isTending: boolean;
    tendingTimer: number;
    visitIdx: number;
    activePen: AnimalType | null;
    tendingProp: FarmerTendingProp;
  }>({
    initialized: false,
    mode: 'fields',
    x: 80,
    y: 120,
    targetX: 80,
    targetY: 120,
    facing: 1,
    walkPhase: 0,
    isTending: false,
    tendingTimer: 0,
    visitIdx: 0,
    activePen: null,
    tendingProp: 'none',
  });
  const assistantWalkerRef = useRef<{
    initialized: boolean;
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    facing: 1 | -1;
    walkPhase: number;
    isTending: boolean;
    tendingTimer: number;
    visitIdx: number;
    activePen: AnimalType | null;
    tendingProp: FarmerTendingProp;
  }>({
    initialized: false,
    x: 120,
    y: 140,
    targetX: 120,
    targetY: 140,
    facing: -1,
    walkPhase: 0,
    isTending: false,
    tendingTimer: 2.2,
    visitIdx: 1,
    activePen: null,
    tendingProp: 'bucket',
  });

  // Ambient weather flecks (snowflakes, petals, autumn leaves, butterflies)
  const ambientRef = useRef(
    Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.015 + Math.random() * 0.025,
      sway: Math.random() * Math.PI * 2,
      size: 3 + (i % 4),
    }))
  );

  // Convert queued game events into tactile canvas particles & animations
  useEffect(() => {
    if (effectsQueue.length === 0) return;
    const layout = layoutRef.current;
    if (layout) {
      effectsQueue.forEach((ev) => {
        if (ev.type === 'tractor' && ev.row !== undefined) {
          const alreadyActive = tractorsRef.current.some(
            (t) => t.type === 'tractor' && t.row === ev.row && t.progress < 0.75
          );
          if (!alreadyActive) {
            tractorsRef.current.push({ row: ev.row, progress: 0, type: 'tractor' });
          }
        }
        if (ev.type === 'harvester') {
          const targetRow = ev.row ?? 1;
          const alreadyActive = tractorsRef.current.some(
            (t) => t.type === 'harvester' && t.row === targetRow && t.progress < 0.75
          );
          if (!alreadyActive) {
            tractorsRef.current.push({ row: targetRow, progress: 0, type: 'harvester' });
          }
        }

        let cx = layout.width * 0.4;
        let cy = layout.height * 0.5;
        if (ev.plotIndex !== undefined && layout.plots[ev.plotIndex]) {
          const r = layout.plots[ev.plotIndex];
          cx = r.x + r.w / 2;
          cy = r.y + r.h / 2;
        } else if (ev.animalType && layout.pens[ev.animalType]) {
          const r = layout.pens[ev.animalType];
          cx = r.x + r.w / 2;
          cy = r.y + r.h / 2;
        }

        if (ev.label) {
          labelsRef.current.push({
            x: cx,
            y: cy - 8,
            vy: -38,
            text: ev.label,
            color: ev.color || '#2B241A',
            life: 0,
            maxLife: 1.25,
          });
        }

        const count = ev.type === 'harvest' ? 14 : 9;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const speed = 35 + Math.random() * 70;
          let color = '#8B5E3C';
          let shape: Particle['shape'] = 'circle';
          if (ev.type === 'water' || ev.type === 'sprinkler') {
            color = '#38BDF8';
            shape = 'drop';
          } else if (ev.type === 'plant') {
            color = '#65A30D';
            shape = 'leaf';
          } else if (ev.type === 'compost') {
            color = '#D97706';
            shape = 'spark';
          } else if (ev.type === 'harvest') {
            color = ev.color || '#F59E0B';
            shape = 'spark';
          } else if (ev.type === 'animal') {
            color = '#EF4444';
            shape = 'heart';
          }
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 25,
            size: 3.5 + Math.random() * 3,
            color,
            alpha: 1,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.35,
            shape,
          });
        }
      });
    }
    onConsumeEffects();
  }, [effectsQueue, onConsumeEffects]);

  // Isolated 60fps simulation & render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const findScrollParent = (el: HTMLElement): HTMLElement | null => {
      let cur = el.parentElement;
      while (cur) {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === 'auto' || oy === 'scroll') return cur;
        cur = cur.parentElement;
      }
      return el.parentElement;
    };

    const scrollParent = findScrollParent(container);
    let lastMeasuredW = -1;
    let lastMeasuredViewportH = -1;
    let lastMode: CanvasViewMode | null = null;
    let lastFields = -1;

    const resize = (force = false) => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(240, container.clientWidth);
      const rawViewportH = scrollParent ? scrollParent.clientHeight : container.clientHeight;
      const viewportH = Math.max(
        220,
        viewModeRef.current === 'fields' ? rawViewportH - 72 : rawViewportH - 70
      );
      const modeNow = viewModeRef.current;
      const fieldsNow = fieldCountRef.current;

      if (
        !force &&
        width === lastMeasuredW &&
        viewportH === lastMeasuredViewportH &&
        modeNow === lastMode &&
        fieldsNow === lastFields
      ) {
        return;
      }
      lastMeasuredW = width;
      lastMeasuredViewportH = viewportH;
      lastMode = modeNow;
      lastFields = fieldsNow;

      const layout = computeLayout(width, viewportH, modeNow, fieldsNow);
      layoutRef.current = layout;

      container.style.height = `${layout.height}px`;
      canvas.width = Math.round(layout.width * dpr);
      canvas.height = Math.round(layout.height * dpr);
      canvas.style.width = `${layout.width}px`;
      canvas.style.height = `${layout.height}px`;
    };

    resizeRef.current = () => resize(true);
    resize(true);
    const ro = new ResizeObserver(() => resize(false));
    ro.observe(container);
    if (scrollParent && scrollParent !== container) {
      ro.observe(scrollParent);
    }

    const resolveHit = (px: number, py: number) => {
      const layout = layoutRef.current;
      if (!layout) return null;
      if (viewModeRef.current === 'fields') {
        for (let i = 0; i < layout.plots.length; i++) {
          if (hitRect(layout.plots[i], px, py)) {
            return { kind: 'plot', index: i };
          }
        }
        return null;
      }
      for (const type of ANIMAL_ORDER) {
        if (layout.pens[type].w > 0 && hitRect(layout.pens[type], px, py)) {
          return { kind: 'animal', animal: type };
        }
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (readOnlyRef.current) {
        hoverTargetRef.current = null;
        canvas.style.cursor = 'default';
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const hit = resolveHit(e.clientX - rect.left, e.clientY - rect.top);
      hoverTargetRef.current = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
    };

    let pointerDownOrigin: {
      x: number;
      y: number;
      plotIndex?: number;
      animal?: AnimalType;
    } | null = null;

    const handlePointerDown = (e: PointerEvent) => {
      if (readOnlyRef.current) {
        pointerDownOrigin = null;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const hit = resolveHit(e.clientX - rect.left, e.clientY - rect.top);
      if (!hit) {
        pointerDownOrigin = null;
        return;
      }
      if (hit.kind === 'plot' && hit.index !== undefined) {
        // Wait for pointerup so releasing the tap/click never triggers a newly opened seed picker button underneath
        pointerDownOrigin = { x: e.clientX, y: e.clientY, plotIndex: hit.index };
      } else if (hit.kind === 'animal' && hit.animal) {
        // Wait for pointerup in animals mode so touch-scrolling never accidentally opens a pen
        pointerDownOrigin = { x: e.clientX, y: e.clientY, animal: hit.animal };
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (readOnlyRef.current) {
        pointerDownOrigin = null;
        return;
      }
      if (!pointerDownOrigin) return;
      const dist = Math.hypot(e.clientX - pointerDownOrigin.x, e.clientY - pointerDownOrigin.y);
      const { plotIndex, animal: targetAnimal } = pointerDownOrigin;
      pointerDownOrigin = null;
      if (dist > 16) return;
      if (plotIndex !== undefined) {
        const plotRect = layoutRef.current?.plots[plotIndex];
        if (plotRect) {
          const walker = farmerWalkerRef.current;
          walker.targetX = plotRect.x + plotRect.w * 0.5;
          walker.targetY = plotRect.y + plotRect.h + 4;
          walker.isTending = false;
          walker.tendingTimer = 2.6;
        }
        callbacksRef.current.onPlotClick(plotIndex);
      } else if (targetAnimal && callbacksRef.current.onAnimalPenClick) {
        const penRect = layoutRef.current?.pens[targetAnimal];
        if (penRect && penRect.w > 0) {
          const walker = farmerWalkerRef.current;
          walker.targetX = penRect.x + penRect.w * 0.28;
          walker.targetY = penRect.y + penRect.h - 10;
          walker.activePen = targetAnimal;
          walker.isTending = false;
          walker.tendingTimer = 3.4;
        }
        callbacksRef.current.onAnimalPenClick(targetAnimal);
      }
    };

    const handlePointerCancel = () => {
      pointerDownOrigin = null;
    };

    const handlePointerLeave = () => {
      hoverTargetRef.current = null;
      canvas.style.cursor = 'default';
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerCancel);
    canvas.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const drawCropSprite = (
      c: CanvasRenderingContext2D,
      cropId: CropId,
      cx: number,
      cy: number,
      size: number,
      stageRatio: number,
      withered: boolean,
      time: number
    ) => {
      const sway = withered ? 0 : Math.sin(time * 2.2 + cx * 0.05) * 2.2;
      c.save();
      c.translate(cx + sway * 0.4, cy);

      if (withered) {
        c.strokeStyle = '#6B5B4A';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-6, 6);
        c.quadraticCurveTo(-2, -2, -8, -6);
        c.moveTo(4, 6);
        c.quadraticCurveTo(2, -1, 9, -4);
        c.stroke();
        c.restore();
        return;
      }

      // Sprout stage
      if (stageRatio < 0.45) {
        c.strokeStyle = '#4D9B45';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(0, 8);
        c.lineTo(0, -1);
        c.stroke();
        c.fillStyle = '#84CC16';
        c.beginPath();
        c.ellipse(-5, -2, 5, 3, -0.4, 0, Math.PI * 2);
        c.ellipse(5, -2, 5, 3, 0.4, 0, Math.PI * 2);
        c.fill();
        c.restore();
        return;
      }

      const mature = stageRatio >= 1;
      const scale = mature ? size * 0.42 : size * 0.3;

      // Leafy base
      c.fillStyle = cropId === 'kale' ? '#24583D' : '#3E8436';
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.ellipse(i * scale * 0.45, scale * 0.12, scale * 0.55, scale * 0.34, i * 0.35, 0, Math.PI * 2);
        c.fill();
      }

      if (mature) {
        switch (cropId) {
          case 'peas':
            c.fillStyle = '#86EFAC';
            c.strokeStyle = '#166534';
            c.lineWidth = 1.4;
            [-0.45, 0.1, 0.52].forEach((ox, idx) => {
              c.beginPath();
              c.ellipse(ox * scale, -scale * 0.15 + idx * 3, scale * 0.34, scale * 0.16, 0.4 - idx * 0.3, 0, Math.PI * 2);
              c.fill();
              c.stroke();
            });
            break;
          case 'lettuce':
            c.fillStyle = '#A3E635';
            c.beginPath();
            c.arc(0, 0, scale * 0.65, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#D9F99D';
            c.beginPath();
            c.arc(0, -2, scale * 0.38, 0, Math.PI * 2);
            c.fill();
            break;
          case 'strawberries':
            [
              [-0.4, 0.1],
              [0.42, 0.12],
              [0, -0.25],
            ].forEach(([ox, oy]) => {
              c.fillStyle = '#DC2626';
              c.beginPath();
              c.arc(ox * scale, oy * scale, scale * 0.28, 0, Math.PI * 2);
              c.fill();
              c.fillStyle = '#FEF08A';
              c.fillRect(ox * scale - 1, oy * scale - 1, 2, 2);
            });
            break;
          case 'corn':
            [-0.36, 0.36].forEach((ox) => {
              c.fillStyle = '#FACC15';
              c.strokeStyle = '#A16207';
              c.lineWidth = 1.3;
              c.beginPath();
              c.ellipse(ox * scale, -scale * 0.2, scale * 0.24, scale * 0.55, 0, 0, Math.PI * 2);
              c.fill();
              c.stroke();
            });
            break;
          case 'tomatoes':
            [
              [-0.38, 0.08],
              [0.36, 0.14],
              [0.02, -0.28],
            ].forEach(([ox, oy]) => {
              c.fillStyle = '#DC2626';
              c.beginPath();
              c.arc(ox * scale, oy * scale, scale * 0.3, 0, Math.PI * 2);
              c.fill();
              c.fillStyle = '#FCA5A5';
              c.beginPath();
              c.arc(ox * scale - 2, oy * scale - 2, 2.2, 0, Math.PI * 2);
              c.fill();
            });
            break;
          case 'hay':
          case 'wheat':
            c.strokeStyle = cropId === 'wheat' ? '#D99B26' : '#C8A24A';
            c.lineWidth = 2.6;
            [-0.5, -0.18, 0.18, 0.5].forEach((ox) => {
              c.beginPath();
              c.moveTo(ox * scale, scale * 0.45);
              c.quadraticCurveTo(ox * scale + sway * 0.5, -scale * 0.1, ox * scale + sway, -scale * 0.6);
              c.stroke();
              c.fillStyle = '#FDE047';
              c.beginPath();
              c.ellipse(ox * scale + sway, -scale * 0.62, 3.2, 5.5, 0.15, 0, Math.PI * 2);
              c.fill();
            });
            break;
          case 'pumpkins':
            c.fillStyle = '#EA580C';
            c.strokeStyle = '#9A3412';
            c.lineWidth = 1.6;
            c.beginPath();
            c.ellipse(0, 2, scale * 0.72, scale * 0.54, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.strokeStyle = '#4D7C0F';
            c.lineWidth = 2.6;
            c.beginPath();
            c.moveTo(0, -scale * 0.46);
            c.quadraticCurveTo(2, -scale * 0.8, 6, -scale * 0.75);
            c.stroke();
            break;
          case 'carrots':
            [-0.35, 0.35].forEach((ox) => {
              c.fillStyle = '#F97316';
              c.beginPath();
              c.arc(ox * scale, scale * 0.18, scale * 0.28, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = '#4D9B45';
              c.lineWidth = 2.2;
              c.beginPath();
              c.moveTo(ox * scale, 0);
              c.lineTo(ox * scale - 4, -scale * 0.55);
              c.moveTo(ox * scale, 0);
              c.lineTo(ox * scale + 4, -scale * 0.55);
              c.stroke();
            });
            break;
          case 'kale':
            c.fillStyle = '#15803D';
            c.beginPath();
            c.arc(0, 0, scale * 0.64, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = '#A7F3D0';
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(0, scale * 0.45);
            c.lineTo(0, -scale * 0.4);
            c.stroke();
            break;
        }
      }
      c.restore();
    };

    const drawPlot = (c: CanvasRenderingContext2D, plot: PlotState, rect: Rect, s: FarmState, time: number) => {
      const hovered = hoverTargetRef.current?.kind === 'plot' && hoverTargetRef.current.index === plot.id;
      const isMature =
        plot.stage === 'planted' && plot.cropId !== null && !plot.withered && plot.growthDays >= CROPS[plot.cropId].growthDays;

      // Tutorial highlight guidance
      const tutorialHighlight =
        s.tutorialActive &&
        ((s.tutorialStep === 0 && plot.id === 0 && plot.stage === 'fallow') ||
          (s.tutorialStep === 1 && plot.stage === 'tilled') ||
          (s.tutorialStep === 2 && plot.stage === 'planted' && !plot.wateredToday) ||
          (s.tutorialStep === 5 && isMature));

      // Soil fill
      let fill = s.season === 'Winter' ? '#CADAD8' : '#73AB52';
      let border = s.season === 'Winter' ? '#9EB6B8' : '#53863A';
      if (plot.stage === 'tilled' || plot.stage === 'planted') {
        if (plot.wateredToday) {
          fill = '#5B3A24';
          border = '#3F2616';
        } else {
          fill = '#946743';
          border = '#6D482C';
        }
      }

      const cornerR = Math.min(11, Math.max(5, rect.w * 0.14));

      // Soft ground shadow
      c.fillStyle = 'rgba(43, 36, 26, 0.14)';
      roundRect(c, rect.x + 2, rect.y + 3, rect.w, rect.h, cornerR);
      c.fill();

      c.fillStyle = fill;
      c.strokeStyle = hovered ? '#F59E0B' : tutorialHighlight ? '#FBBF24' : border;
      c.lineWidth = hovered || tutorialHighlight ? 3 : 1.5;
      roundRect(c, rect.x, rect.y, rect.w, rect.h, cornerR);
      c.fill();
      c.stroke();

      // Furrows for tilled/planted plots
      if (plot.stage !== 'fallow') {
        c.strokeStyle = plot.wateredToday ? 'rgba(30, 16, 8, 0.35)' : 'rgba(72, 43, 21, 0.25)';
        c.lineWidth = Math.max(1.2, Math.min(2, rect.w * 0.03));
        const furrowPad = Math.max(4, Math.min(8, rect.w * 0.12));
        const rows = 3;
        for (let i = 1; i <= rows; i++) {
          const ly = rect.y + (rect.h / (rows + 1)) * i;
          c.beginPath();
          c.moveTo(rect.x + furrowPad, ly);
          c.lineTo(rect.x + rect.w - furrowPad, ly);
          c.stroke();
        }
      } else {
        // Subtle grass tufts or snow dots on fallow plot
        c.fillStyle = s.season === 'Winter' ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)';
        c.beginPath();
        c.arc(rect.x + rect.w * 0.28, rect.y + rect.h * 0.32, 2.2, 0, Math.PI * 2);
        c.arc(rect.x + rect.w * 0.72, rect.y + rect.h * 0.65, 2.2, 0, Math.PI * 2);
        c.fill();
      }

      // Compost golden flecks
      if (plot.composted) {
        c.fillStyle = '#F59E0B';
        [
          [0.2, 0.22],
          [0.78, 0.26],
          [0.24, 0.78],
          [0.76, 0.75],
        ].forEach(([fx, fy]) => {
          c.beginPath();
          c.arc(rect.x + rect.w * fx, rect.y + rect.h * fy, 2.1, 0, Math.PI * 2);
          c.fill();
        });
      }

      // Crop drawing
      if (plot.stage === 'planted' && plot.cropId) {
        const crop = CROPS[plot.cropId];
        const ratio = plot.growthDays / crop.growthDays;
        drawCropSprite(
          c,
          plot.cropId,
          rect.x + rect.w / 2,
          rect.y + rect.h * 0.52,
          rect.w,
          ratio,
          plot.withered,
          time
        );

        // Mature golden harvest pulse ring
        if (isMature) {
          const pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + plot.id);
          c.strokeStyle = `rgba(250, 204, 21, ${0.45 + pulse * 0.45})`;
          c.lineWidth = 2.4;
          roundRect(c, rect.x + 2.5, rect.y + 2.5, rect.w - 5, rect.h - 5, Math.max(4, cornerR - 2));
          c.stroke();
        } else if (!plot.wateredToday && !plot.withered) {
          const isThirstyWarning = (plot.dryDays ?? 0) >= 1;
          if (isThirstyWarning) {
            const pulse = 0.5 + 0.5 * Math.sin(time * 6 + plot.id);
            c.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.45})`;
            c.lineWidth = 2.4;
            roundRect(c, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, Math.max(4, cornerR - 2));
            c.stroke();
          }
          // Water-needed droplet indicator in corner (orange-red pulsing when thirsty 1+ dry day!)
          c.fillStyle = isThirstyWarning ? '#EF4444' : '#38BDF8';
          c.strokeStyle = '#FFFFFF';
          c.lineWidth = 1.4;
          const dropScale = Math.min(1, rect.w / 56) * (isThirstyWarning ? 1.15 : 1);
          const dx = rect.x + rect.w - Math.max(7, Math.min(13, rect.w * 0.22));
          const dy = rect.y + Math.max(7, Math.min(13, rect.h * 0.22));
          c.beginPath();
          c.moveTo(dx, dy - 6 * dropScale);
          c.quadraticCurveTo(dx + 5 * dropScale, dy + 1 * dropScale, dx, dy + 5 * dropScale);
          c.quadraticCurveTo(dx - 5 * dropScale, dy + 1 * dropScale, dx, dy - 6 * dropScale);
          c.fill();
          c.stroke();
        }
      }

      // Tutorial pulsing beacon ring
      if (tutorialHighlight) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5);
        c.strokeStyle = `rgba(245, 158, 11, ${0.5 + pulse * 0.5})`;
        c.lineWidth = 3.5;
        roundRect(c, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, cornerR + 2);
        c.stroke();
      }

      // Subtle Soil Health indicator strip on hovered or tilled/planted plots
      if (hovered || plot.stage !== 'fallow') {
        const barPad = Math.max(4, Math.min(8, rect.w * 0.12));
        const barW = Math.max(8, rect.w - barPad * 2);
        const barX = rect.x + barPad;
        const barY = rect.y + rect.h - Math.max(5, Math.min(7, rect.h * 0.12));
        c.fillStyle = 'rgba(0,0,0,0.28)';
        roundRect(c, barX, barY, barW, 3.2, 2);
        c.fill();
        c.fillStyle = plot.soilHealth >= 75 ? '#86EFAC' : plot.soilHealth >= 50 ? '#FDE047' : '#FCA5A5';
        roundRect(c, barX, barY, Math.max(3, barW * (plot.soilHealth / 100)), 3.2, 2);
        c.fill();
      }
    };

    const drawAnimalPen = (
      c: CanvasRenderingContext2D,
      type: AnimalType,
      rect: Rect,
      s: FarmState,
      time: number
    ) => {
      const pen = s.animals[type];
      const hovered = hoverTargetRef.current?.kind === 'animal' && hoverTargetRef.current.animal === type;
      const tutorialHighlight = s.tutorialActive && s.tutorialStep === 3 && type === 'chickens';

      const tier = pen.unlocked ? getPenBuildingTier(pen) : 0;
      const nowMs = Date.now();
      const owlsActive = Boolean(s.animals.owls?.unlocked && s.animals.owls.count > 0);

      // Helper to draw a small perched Barn Owl watching over any barn roof ridge!
      const drawPerchedBarnOwl = (ox: number, oy: number, sc: number, seed: number) => {
        const blink = Math.sin(time * 2.1 + seed) > 0.94;
        const headTurn = Math.sin(time * 0.9 + seed) * 0.6;
        c.save();
        c.translate(ox, oy);
        c.scale(sc, sc);
        // Little talons gripping roof
        c.strokeStyle = '#92400E';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-2, 0);
        c.lineTo(-2, 2.2);
        c.moveTo(2, 0);
        c.lineTo(2, 2.2);
        c.stroke();
        // Warm tawny-gold & cream feather body
        c.fillStyle = '#C88D4B';
        c.strokeStyle = '#5C3A1E';
        c.lineWidth = 0.85;
        c.beginPath();
        c.ellipse(0, -4.5, 4.4, 5.4, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Snowy breast
        c.fillStyle = '#FFFDF5';
        c.beginPath();
        c.ellipse(0, -3.5, 2.6, 3.8, 0, 0, Math.PI * 2);
        c.fill();
        // Heart-shaped facial disc
        c.fillStyle = '#FFFDF5';
        c.strokeStyle = '#8C5A2B';
        c.lineWidth = 0.75;
        c.beginPath();
        c.arc(headTurn, -9.2, 3.8, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Dark soulful owl eyes
        if (blink) {
          c.strokeStyle = '#291D14';
          c.lineWidth = 0.85;
          c.beginPath();
          c.moveTo(headTurn - 2.3, -9.4);
          c.lineTo(headTurn - 0.7, -9.4);
          c.moveTo(headTurn + 0.7, -9.4);
          c.lineTo(headTurn + 2.3, -9.4);
          c.stroke();
        } else {
          c.fillStyle = '#1C1917';
          c.beginPath();
          c.arc(headTurn - 1.4, -9.5, 1.05, 0, Math.PI * 2);
          c.arc(headTurn + 1.4, -9.5, 1.05, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(headTurn - 1.1, -9.8, 0.35, 0, Math.PI * 2);
          c.arc(headTurn + 1.7, -9.8, 0.35, 0, Math.PI * 2);
          c.fill();
        }
        // Tiny golden beak
        c.fillStyle = '#EAB308';
        c.beginPath();
        c.moveTo(headTurn - 0.8, -8.3);
        c.lineTo(headTurn + 0.8, -8.3);
        c.lineTo(headTurn, -7);
        c.closePath();
        c.fill();
        c.restore();
      };

      // Wood Fence Palette: rustic split-rail cedar timber (Tier 0–1) -> crisp whitewashed ranch wood (Tier 2–3)
      const isWhiteWood = tier >= 2;
      const woodFill = isWhiteWood ? '#F5EFE2' : '#9C6639';
      const woodLight = isWhiteWood ? '#FFFDF8' : '#BC8352';
      const woodDark = hovered ? '#D97706' : tutorialHighlight ? '#F59E0B' : isWhiteWood ? '#B8A68E' : '#5A3519';
      const postFill = isWhiteWood ? '#EDE4D3' : '#7C4B24';

      // Pasture meadow inside wooden fence (richer, lusher meadow at higher tiers)
      c.fillStyle = pen.unlocked
        ? s.season === 'Winter'
          ? tier >= 2
            ? '#DCEAE5'
            : '#D6E4DF'
          : tier >= 2
          ? '#7FB852'
          : '#84B558'
        : 'rgba(130, 148, 112, 0.55)';
      roundRect(c, rect.x + 2, rect.y + 2, Math.max(4, rect.w - 4), Math.max(4, rect.h - 4), 10);
      c.fill();

      // Back (top) wooden post-and-rail fence & side rails behind the interior animals
      const drawWoodPost = (px: number, py: number, postH: number, showCap: boolean) => {
        c.fillStyle = postFill;
        c.strokeStyle = woodDark;
        c.lineWidth = 1;
        roundRect(c, px - 2.6, py, 5.2, postH, 1.4);
        c.fill();
        c.stroke();
        // Subtle sunlit wood-grain highlight strip
        c.fillStyle = woodLight;
        c.fillRect(px - 1.4, py + 1, 1.3, Math.max(2, postH - 2));
        if (showCap && tier >= 3) {
          c.fillStyle = '#F59E0B';
          c.fillRect(px - 2.8, py - 1.6, 5.6, 2.2);
        }
      };

      // Top double timber rails
      const railOffset1 = 2;
      const railOffset2 = 6.5;
      c.fillStyle = woodFill;
      c.strokeStyle = woodDark;
      c.lineWidth = hovered || tutorialHighlight ? 1.5 : 0.9;
      c.fillRect(rect.x + 1, rect.y + railOffset1, rect.w - 2, 2.6);
      c.strokeRect(rect.x + 1, rect.y + railOffset1, rect.w - 2, 2.6);
      c.fillRect(rect.x + 1, rect.y + railOffset2, rect.w - 2, 2.4);
      c.strokeRect(rect.x + 1, rect.y + railOffset2, rect.w - 2, 2.4);

      // Left & Right side vertical timber rails
      c.fillRect(rect.x + 1, rect.y + 2, 2.8, rect.h - 4);
      c.strokeRect(rect.x + 1, rect.y + 2, 2.8, rect.h - 4);
      c.fillRect(rect.x + rect.w - 3.8, rect.y + 2, 2.8, rect.h - 4);
      c.strokeRect(rect.x + rect.w - 3.8, rect.y + 2, 2.8, rect.h - 4);

      // Top fence posts & side middle fence posts (scales cleanly across full-width single-row pens)
      const topPostCount = Math.max(5, Math.min(18, Math.round(rect.w / 62)));
      for (let i = 0; i <= topPostCount; i++) {
        const px = rect.x + 2.5 + ((rect.w - 5) / topPostCount) * i;
        drawWoodPost(px, rect.y - 3, 12.5, true);
      }
      const sidePostCount = Math.max(2, Math.round(rect.h / 44));
      for (let j = 1; j < sidePostCount; j++) {
        const py = rect.y + (rect.h / sidePostCount) * j - 4;
        drawWoodPost(rect.x + 2.4, py, 9, false);
        drawWoodPost(rect.x + rect.w - 2.4, py, 9, false);
      }

      if (!pen.unlocked) {
        // Draw bottom wood fence rail even on locked pens so every pen has full wood fencing
        c.fillStyle = woodFill;
        c.strokeStyle = woodDark;
        c.lineWidth = 0.9;
        c.fillRect(rect.x + 1, rect.y + rect.h - 6.5, rect.w - 2, 2.4);
        c.strokeRect(rect.x + 1, rect.y + rect.h - 6.5, rect.w - 2, 2.4);
        c.fillRect(rect.x + 1, rect.y + rect.h - 3, rect.w - 2, 2.6);
        c.strokeRect(rect.x + 1, rect.y + rect.h - 3, rect.w - 2, 2.6);
        for (let i = 0; i <= topPostCount; i++) {
          const px = rect.x + 2.5 + ((rect.w - 5) / topPostCount) * i;
          drawWoodPost(px, rect.y + rect.h - 9.5, 11, false);
        }
        c.fillStyle = '#3A3022';
        c.font = '600 12px "Plus Jakarta Sans", sans-serif';
        c.textAlign = 'center';
        const spec = ANIMAL_SPECS[type];
        const label = `${spec.name} · Lv ${spec.unlockLevel}`;
        c.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
        return;
      }

      // Clip interior pasture & animals neatly inside the wooden fence so nothing ever overflows out of the pen
      c.save();
      roundRect(c, rect.x + 4, rect.y + 4, Math.max(4, rect.w - 8), Math.max(4, rect.h - 8), 8);
      c.clip();

      // Wildflower tufts appear in upgraded Tier 2 & Tier 3 pastures (non-winter)
      if (tier >= 2 && s.season !== 'Winter') {
        const flowerCount = tier >= 3 ? 8 : 4;
        const flowerColors = ['#FDE047', '#F472B6', '#FFFDF7', '#C084FC'];
        for (let f = 0; f < flowerCount; f++) {
          const fx = rect.x + rect.w * (0.28 + ((f * 0.13) % 0.66));
          const fy = rect.y + rect.h * (0.82 + (f % 2) * 0.08);
          c.fillStyle = flowerColors[f % flowerColors.length];
          c.beginPath();
          c.arc(fx, fy, 2.1, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#F59E0B';
          c.beginPath();
          c.arc(fx, fy, 0.85, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Subtle ground patches per species
      if (type === 'chickens') {
        c.fillStyle = s.season === 'Winter' ? 'rgba(180, 175, 165, 0.45)' : 'rgba(155, 122, 78, 0.32)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.58, rect.y + rect.h * 0.72, rect.w * 0.26, rect.h * 0.2, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#EAB308';
        for (let g = 0; g < 9; g++) {
          const gx = rect.x + rect.w * 0.42 + ((g * 19) % Math.max(24, Math.floor(rect.w * 0.34)));
          const gy = rect.y + rect.h * 0.68 + ((g * 7) % 12);
          c.beginPath();
          c.ellipse(gx, gy, 1.5, 0.9, g * 0.6, 0, Math.PI * 2);
          c.fill();
        }
      } else if (type === 'ducks') {
        // Shimmering Duck Pond with sandy rim, swaying cattails, animated ripples & blooming lily pads!
        const pondCx = rect.x + rect.w * 0.65;
        const pondCy = rect.y + rect.h * 0.66;
        const pondRx = Math.min(Math.max(46, rect.w * 0.28), 220);
        const pondRy = Math.min(Math.max(24, rect.h * 0.27), 46);

        // Warm sandy pebble shore rim
        c.fillStyle = s.season === 'Winter' ? 'rgba(203, 213, 225, 0.78)' : 'rgba(202, 170, 118, 0.62)';
        c.beginPath();
        c.ellipse(pondCx, pondCy, pondRx + 4.5, pondRy + 3.5, 0, 0, Math.PI * 2);
        c.fill();

        // Sparkling multi-depth pond water gradient
        const pGrad = c.createRadialGradient(
          pondCx - pondRx * 0.22,
          pondCy - pondRy * 0.24,
          3,
          pondCx,
          pondCy,
          pondRx * 1.05
        );
        pGrad.addColorStop(0, s.season === 'Winter' ? '#E0F2FE' : '#A5F3FC');
        pGrad.addColorStop(0.55, s.season === 'Winter' ? '#7DD3FC' : '#38BDF8');
        pGrad.addColorStop(1, '#0284C7');
        c.fillStyle = pGrad;
        c.beginPath();
        c.ellipse(pondCx, pondCy, pondRx, pondRy, 0, 0, Math.PI * 2);
        c.fill();

        // Inner shoreline water highlight ring
        c.strokeStyle = 'rgba(224, 242, 254, 0.55)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(pondCx, pondCy, pondRx - 2.5, pondRy - 2, 0, 0, Math.PI * 2);
        c.stroke();

        // Gentle animated sunlit water sparkles
        c.strokeStyle = 'rgba(255, 255, 255, 0.58)';
        c.lineWidth = 1.1;
        for (let w = 0; w < 4; w++) {
          const rx = pondCx - pondRx * 0.5 + w * pondRx * 0.34 + Math.sin(time * 1.9 + w * 1.3) * 3.2;
          const ry = pondCy - pondRy * 0.26 + (w % 2) * pondRy * 0.5;
          c.beginPath();
          c.arc(rx, ry, 4.8 + (w % 2) * 1.8, 0.18, Math.PI - 0.18);
          c.stroke();
        }

        // Cute green lily pads on the pond edges (with pink & cream blossoms!)
        const pads = [
          { x: pondCx - pondRx * 0.68, y: pondCy + pondRy * 0.28, r: 4.8, bloom: '#F472B6' },
          { x: pondCx + pondRx * 0.66, y: pondCy - pondRy * 0.34, r: 4.4, bloom: tier >= 2 ? '#F472B6' : '#FEF08A' },
        ];
        pads.forEach((pad) => {
          c.fillStyle = '#16A34A';
          c.strokeStyle = '#14532D';
          c.lineWidth = 0.7;
          c.beginPath();
          c.arc(pad.x, pad.y, pad.r, 0.35, Math.PI * 2 - 0.2);
          c.lineTo(pad.x, pad.y);
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = pad.bloom;
          c.beginPath();
          c.arc(pad.x - 0.5, pad.y - 1.3, 2, 0, Math.PI * 2);
          c.fill();
        });

        // Gently swaying shoreline cattails & reeds on pond edge
        const reedSway = Math.sin(time * 2.1) * 1.8;
        const reedBaseX = pondCx + pondRx * 0.86;
        const reedBaseY = pondCy + pondRy * 0.25;
        c.strokeStyle = '#15803D';
        c.lineWidth = 1.3;
        c.lineCap = 'round';
        [-3, 0, 3.2].forEach((ox, ri) => {
          const topX = reedBaseX + ox + reedSway * (0.8 + ri * 0.15);
          const topY = reedBaseY - 12 - (ri % 2) * 3;
          c.beginPath();
          c.moveTo(reedBaseX + ox, reedBaseY + 2);
          c.quadraticCurveTo(reedBaseX + ox + reedSway * 0.4, reedBaseY - 6, topX, topY);
          c.stroke();
          if (ri !== 1) {
            c.fillStyle = '#78350F';
            c.beginPath();
            c.ellipse(topX, topY + 2.5, 1.35, 3.1, reedSway * 0.06, 0, Math.PI * 2);
            c.fill();
          }
        });
      } else if (type === 'owls') {
        // Warm golden straw & timber roosting yard with wooden perch rail
        c.fillStyle = s.season === 'Winter' ? 'rgba(186, 178, 164, 0.48)' : 'rgba(161, 118, 66, 0.34)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.62, rect.y + rect.h * 0.74, rect.w * 0.28, rect.h * 0.19, 0, 0, Math.PI * 2);
        c.fill();
        // Rustic timber perch beam for barn owls to land on
        const perchX1 = rect.x + Math.max(58, rect.w * 0.36);
        const perchX2 = rect.x + rect.w - 16;
        const perchY = rect.y + rect.h * 0.78;
        c.strokeStyle = '#6B4223';
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(perchX1, perchY);
        c.lineTo(perchX2, perchY);
        c.moveTo(perchX1 + 8, perchY);
        c.lineTo(perchX1 + 8, rect.y + rect.h - 4);
        c.moveTo(perchX2 - 8, perchY);
        c.lineTo(perchX2 - 8, rect.y + rect.h - 4);
        c.stroke();
      } else if (type === 'bulls') {
        // Warm golden rodeo corral arena ring inside the Bull Pen!
        c.fillStyle = s.season === 'Winter' ? 'rgba(196, 174, 144, 0.56)' : 'rgba(198, 144, 78, 0.42)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.62, rect.y + rect.h * 0.72, rect.w * 0.3, rect.h * 0.22, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(138, 88, 36, 0.34)';
        c.lineWidth = 1.4;
        c.stroke();
      } else if (type === 'pigs') {
        // Golden straw bedding patch + cool mud wallow lounge side-by-side
        c.fillStyle = 'rgba(196, 152, 82, 0.38)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.44, rect.y + rect.h * 0.72, Math.min(rect.w * 0.18, 120), rect.h * 0.17, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = s.season === 'Winter' ? 'rgba(130, 108, 86, 0.5)' : 'rgba(116, 78, 45, 0.56)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.76, rect.y + rect.h * 0.72, Math.min(rect.w * 0.14, 96), rect.h * 0.14, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(161, 118, 76, 0.42)';
        c.beginPath();
        c.ellipse(rect.x + rect.w * 0.74, rect.y + rect.h * 0.69, Math.min(rect.w * 0.08, 52), rect.h * 0.06, -0.1, 0, Math.PI * 2);
        c.fill();
      }

      // Draw Tier 0 -> Tier 3 Upgradable Buildings on the left side of EVERY unlocked pen!
      const bScale = Math.min(1.18, Math.max(0.84, rect.h / 122));
      const baseFloorY = rect.y + rect.h - 8;
      const bx0 = rect.x + 8;

      if (type === 'chickens') {
        // HEN HOUSE TIERS 0..3
        const w = (28 + tier * 10) * bScale;
        const h = (20 + tier * 6) * bScale;
        const roofH = (11 + tier * 3.5) * bScale;
        const topY = baseFloorY - h;

        // Ground shadow under hen house
        c.fillStyle = 'rgba(38, 48, 28, 0.24)';
        c.beginPath();
        c.ellipse(bx0 + w * 0.52, baseFloorY + 1, w * 0.56, 3.8 * bScale, 0, 0, Math.PI * 2);
        c.fill();

        // Main coop body
        c.fillStyle = tier === 0 ? '#9A7452' : tier === 1 ? '#FFF8EB' : tier === 2 ? '#B93B2C' : '#FFFDF5';
        c.strokeStyle = tier === 0 ? '#5C4028' : tier === 2 ? '#6E1E16' : '#7C532E';
        c.lineWidth = 1.25;
        roundRect(c, bx0, topY, w, h, 2.5);
        c.fill();
        c.stroke();

        // Decorative horizontal siding or white trim on Tier 1+
        if (tier >= 1) {
          c.strokeStyle = tier === 2 ? '#FFF8EB' : '#E6D5B8';
          c.lineWidth = 1.1;
          c.strokeRect(bx0 + 1.5, topY + 1.5, w - 3, h - 3);
        }
        if (tier >= 3) {
          // Wrap-around storybook porch railing
          c.fillStyle = '#EAD8BA';
          c.fillRect(bx0 - 2, baseFloorY - 6 * bScale, w + 8, 6 * bScale);
          c.strokeStyle = '#9C7242';
          c.lineWidth = 1;
          c.strokeRect(bx0 - 2, baseFloorY - 6 * bScale, w + 8, 6 * bScale);
        }

        // Roof
        c.fillStyle = tier === 0 ? '#6B7280' : tier === 1 ? '#B93B2C' : tier === 2 ? '#8F241A' : '#C84B31';
        c.strokeStyle = '#4A1D15';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(bx0 - 4 * bScale, topY + 2);
        if (tier >= 2) {
          // Gambrel / gabled roof silhouette
          c.lineTo(bx0 + w * 0.2, topY - roofH * 0.65);
          c.lineTo(bx0 + w * 0.5, topY - roofH);
          c.lineTo(bx0 + w * 0.8, topY - roofH * 0.65);
        } else {
          c.lineTo(bx0 + w * 0.5, topY - roofH);
        }
        c.lineTo(bx0 + w + 4 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Tier 2 & 3 Cupola + Golden Weathervane Spire
        if (tier >= 2) {
          const cupW = 10 * bScale;
          const cupH = 8 * bScale;
          const cupX = bx0 + w * 0.5 - cupW / 2;
          const cupY = topY - roofH - cupH + 3;
          c.fillStyle = '#FFFDF5';
          c.strokeStyle = '#7C532E';
          c.lineWidth = 1;
          c.fillRect(cupX, cupY, cupW, cupH);
          c.strokeRect(cupX, cupY, cupW, cupH);
          c.fillStyle = tier === 3 ? '#D97706' : '#8F241A';
          c.beginPath();
          c.moveTo(cupX - 2, cupY);
          c.lineTo(cupX + cupW / 2, cupY - 5 * bScale);
          c.lineTo(cupX + cupW + 2, cupY);
          c.closePath();
          c.fill();
          // Golden weathervane needle
          c.strokeStyle = '#F59E0B';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(cupX + cupW / 2, cupY - 5 * bScale);
          c.lineTo(cupX + cupW / 2, cupY - 9 * bScale);
          c.moveTo(cupX + cupW / 2 - 3, cupY - 7.5 * bScale);
          c.lineTo(cupX + cupW / 2 + 3, cupY - 7.5 * bScale);
          c.stroke();
        }

        // Cute window + flower box on Tier 1+
        if (tier >= 1) {
          const wx = bx0 + 4.5 * bScale;
          const wy = topY + 5 * bScale;
          const ws = 7.5 * bScale;
          c.fillStyle = '#FEF08A';
          c.strokeStyle = '#6B4223';
          c.lineWidth = 0.9;
          c.fillRect(wx, wy, ws, ws);
          c.strokeRect(wx, wy, ws, ws);
          // Window pane cross
          c.beginPath();
          c.moveTo(wx + ws / 2, wy);
          c.lineTo(wx + ws / 2, wy + ws);
          c.moveTo(wx, wy + ws / 2);
          c.lineTo(wx + ws, wy + ws / 2);
          c.stroke();
          // Flower window box
          c.fillStyle = '#7C4F2B';
          c.fillRect(wx - 1, wy + ws, ws + 2, 2.5 * bScale);
          c.fillStyle = '#FB7185';
          c.beginPath();
          c.arc(wx + 1.5, wy + ws, 1.5, 0, Math.PI * 2);
          c.arc(wx + ws - 1.5, wy + ws, 1.5, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FDE047';
          c.beginPath();
          c.arc(wx + ws / 2, wy + ws - 0.5, 1.4, 0, Math.PI * 2);
          c.fill();
        }

        // Tier 3 festive bunting flags across roof eave
        if (tier >= 3) {
          const buntingColors = ['#F59E0B', '#EC4899', '#38BDF8', '#22C55E', '#F59E0B'];
          for (let b = 0; b < buntingColors.length; b++) {
            const fx = bx0 + 3 + (b / buntingColors.length) * (w - 4);
            c.fillStyle = buntingColors[b];
            c.beginPath();
            c.moveTo(fx, topY + 2);
            c.lineTo(fx + 5 * bScale, topY + 2);
            c.lineTo(fx + 2.5 * bScale, topY + 6.5 * bScale);
            c.closePath();
            c.fill();
          }
        }

        // Coop door & wooden ramp
        const dw = 7.5 * bScale;
        const dh = 11.5 * bScale;
        const dx = bx0 + w - dw - 4.5 * bScale;
        const dy = baseFloorY - dh;
        c.fillStyle = '#2B1D12';
        roundRect(c, dx, dy, dw, dh, 2);
        c.fill();
        c.strokeStyle = '#C69C6D';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(dx + dw * 0.7, baseFloorY - 1);
        c.lineTo(dx + dw + 7 * bScale, baseFloorY + 2.5);
        c.stroke();

        // Barn Owl perched proudly on the Hen House roof when Owls are unlocked!
        if (owlsActive) {
          drawPerchedBarnOwl(bx0 + w * 0.82, topY - roofH * 0.42, 0.72 * bScale, 1.4);
        }
      } else if (type === 'ducks') {
        // DUCK POND HUTCH / BOATHOUSE / PAVILION TIERS 0..3
        const w = (26 + tier * 9) * bScale;
        const h = (18 + tier * 5.5) * bScale;
        const roofH = (10 + tier * 3.2) * bScale;
        const topY = baseFloorY - h;

        // Wooden lakeside dock planks extending toward the pond
        c.fillStyle = '#B88450';
        c.strokeStyle = '#6B4223';
        c.lineWidth = 1;
        c.fillRect(bx0 + w - 2, baseFloorY - 4 * bScale, 14 * bScale, 4.2 * bScale);
        c.strokeRect(bx0 + w - 2, baseFloorY - 4 * bScale, 14 * bScale, 4.2 * bScale);

        // Duck house body (timber -> sky-blue boathouse -> cream & teal pavilion)
        c.fillStyle = tier === 0 ? '#A07449' : tier === 1 ? '#E0F2FE' : tier === 2 ? '#FFFDF5' : '#F0FDFA';
        c.strokeStyle = '#475569';
        c.lineWidth = 1.2;
        roundRect(c, bx0, topY, w, h, 2.5);
        c.fill();
        c.stroke();

        // Roof
        c.fillStyle = tier === 0 ? '#64748B' : tier === 1 ? '#0369A1' : tier === 2 ? '#0F766E' : '#1D4ED8';
        c.strokeStyle = '#1E293B';
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(bx0 - 4 * bScale, topY + 2);
        c.lineTo(bx0 + w * 0.5, topY - roofH);
        c.lineTo(bx0 + w + 4 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Cozy duck archway door + porthole window at Tier 1+
        c.fillStyle = '#2B1D12';
        roundRect(c, bx0 + w * 0.5 - 4 * bScale, baseFloorY - 10 * bScale, 8 * bScale, 10 * bScale, 3);
        c.fill();
        if (tier >= 1) {
          c.fillStyle = '#FEF08A';
          c.strokeStyle = '#0369A1';
          c.lineWidth = 1;
          c.beginPath();
          c.arc(bx0 + w * 0.5, topY + 5 * bScale, 3.2 * bScale, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
        if (tier >= 2) {
          // Cute cupola roof spire
          c.fillStyle = '#FFFDF5';
          c.fillRect(bx0 + w * 0.5 - 3.5 * bScale, topY - roofH - 4.5 * bScale, 7 * bScale, 5 * bScale);
          c.fillStyle = tier >= 3 ? '#F59E0B' : '#0284C7';
          c.beginPath();
          c.moveTo(bx0 + w * 0.5 - 4.5 * bScale, topY - roofH - 4.5 * bScale);
          c.lineTo(bx0 + w * 0.5, topY - roofH - 8.5 * bScale);
          c.lineTo(bx0 + w * 0.5 + 4.5 * bScale, topY - roofH - 4.5 * bScale);
          c.closePath();
          c.fill();
        }
        if (owlsActive) {
          drawPerchedBarnOwl(bx0 + w * 0.2, topY - roofH * 0.45, 0.68 * bScale, 2.3);
        }
      } else if (type === 'bulls') {
        // RODEO BULL CHUTE & CORRAL SHED TIERS 0..3
        const w = (30 + tier * 9) * bScale;
        const h = (20 + tier * 5.5) * bScale;
        const roofH = (9 + tier * 3) * bScale;
        const topY = baseFloorY - h;

        c.fillStyle = 'rgba(38, 48, 28, 0.24)';
        c.beginPath();
        c.ellipse(bx0 + w * 0.52, baseFloorY + 1, w * 0.56, 3.6 * bScale, 0, 0, Math.PI * 2);
        c.fill();

        // Rugged ranch timber & crimson rodeo chute structure
        c.fillStyle = tier === 0 ? '#9A5B2A' : tier === 1 ? '#991B1B' : tier === 2 ? '#7C2D12' : '#B45309';
        c.strokeStyle = '#3B1F0F';
        c.lineWidth = 1.3;
        roundRect(c, bx0, topY, w, h, 2.5);
        c.fill();
        c.stroke();

        // Steel rodeo chute bars on front
        c.strokeStyle = '#E2E8F0';
        c.lineWidth = 1.35;
        for (let bar = 1; bar <= 3; bar++) {
          const by = topY + (h / 4) * bar;
          c.beginPath();
          c.moveTo(bx0 + 3, by);
          c.lineTo(bx0 + w - 3, by);
          c.stroke();
        }

        // Slanted corrugated metal rodeo roof
        c.fillStyle = tier >= 2 ? '#475569' : '#64748B';
        c.strokeStyle = '#1E293B';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(bx0 - 3 * bScale, topY + 2);
        c.lineTo(bx0 + w * 0.5, topY - roofH);
        c.lineTo(bx0 + w + 3 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Festive golden rodeo star plaque
        c.fillStyle = '#FDE047';
        c.beginPath();
        c.arc(bx0 + w * 0.5, topY - roofH * 0.25, 2.8 * bScale, 0, Math.PI * 2);
        c.fill();
      } else if (type === 'owls') {
        // BARN OWL LOFT / BELFRY ROOST / MOONLIT TOWER TIERS 0..3
        const w = (26 + tier * 8.5) * bScale;
        const h = (24 + tier * 6.5) * bScale;
        const roofH = (11 + tier * 3.5) * bScale;
        const topY = baseFloorY - h;

        // Ground shadow
        c.fillStyle = 'rgba(38, 48, 28, 0.24)';
        c.beginPath();
        c.ellipse(bx0 + w * 0.52, baseFloorY + 1, w * 0.56, 3.6 * bScale, 0, 0, Math.PI * 2);
        c.fill();

        // Tall cedar/mahogany barn owl tower body
        c.fillStyle = tier === 0 ? '#8C5A2B' : tier === 1 ? '#7C2D12' : tier === 2 ? '#58311F' : '#432818';
        c.strokeStyle = '#2B1B10';
        c.lineWidth = 1.25;
        roundRect(c, bx0, topY, w, h, 2.5);
        c.fill();
        c.stroke();

        // Warm trim frame
        if (tier >= 1) {
          c.strokeStyle = tier >= 3 ? '#FDE68A' : '#EFE3CE';
          c.lineWidth = 1.1;
          c.strokeRect(bx0 + 1.5, topY + 1.5, w - 3, h - 3);
        }

        // Steep gabled loft roof
        c.fillStyle = tier === 0 ? '#4B3621' : tier === 1 ? '#3F2718' : tier === 2 ? '#1E293B' : '#312E81';
        c.strokeStyle = '#1C1917';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(bx0 - 4 * bScale, topY + 2);
        c.lineTo(bx0 + w * 0.5, topY - roofH);
        c.lineTo(bx0 + w + 4 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Circular owl nesting loft window with wooden perch peg
        const loftCx = bx0 + w * 0.5;
        const loftCy = topY + h * 0.36;
        const loftR = (4.8 + tier * 0.7) * bScale;
        c.fillStyle = '#1E1510';
        c.strokeStyle = tier >= 2 ? '#F59E0B' : '#E6D5B8';
        c.lineWidth = 1.3;
        c.beginPath();
        c.arc(loftCx, loftCy, loftR, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        // Perch dowel beneath loft opening
        c.strokeStyle = '#C9965B';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(loftCx - loftR, loftCy + loftR + 1.5);
        c.lineTo(loftCx + loftR, loftCy + loftR + 1.5);
        c.stroke();

        // Golden crescent moon crest at Tier 2+
        if (tier >= 2) {
          c.fillStyle = '#FDE047';
          c.beginPath();
          c.arc(loftCx, topY - roofH - 4 * bScale, 3.6 * bScale, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#7FB852';
          c.beginPath();
          c.arc(loftCx + 1.6 * bScale, topY - roofH - 4.5 * bScale, 2.8 * bScale, 0, Math.PI * 2);
          c.fill();
        }
      } else if (type === 'sheepdog') {
        // DOG HOUSE TIERS 0..3
        const w = (25 + tier * 9) * bScale;
        const h = (18 + tier * 5.5) * bScale;
        const roofH = (10 + tier * 3) * bScale;
        const topY = baseFloorY - h;

        c.fillStyle = 'rgba(38, 48, 28, 0.24)';
        c.beginPath();
        c.ellipse(bx0 + w * 0.52, baseFloorY + 1, w * 0.56, 3.6 * bScale, 0, 0, Math.PI * 2);
        c.fill();

        // Cozy porch deck at Tier 1+
        if (tier >= 1) {
          c.fillStyle = '#C9965B';
          c.strokeStyle = '#6E4720';
          c.lineWidth = 1;
          c.fillRect(bx0 - 2, baseFloorY - 3.5 * bScale, w + 9 * bScale, 4 * bScale);
          c.strokeRect(bx0 - 2, baseFloorY - 3.5 * bScale, w + 9 * bScale, 4 * bScale);
        }

        // Chimney at Tier 2+
        if (tier >= 2) {
          c.fillStyle = '#9A3412';
          c.strokeStyle = '#5C1E0B';
          c.lineWidth = 1;
          c.fillRect(bx0 + w - 9 * bScale, topY - roofH - 3 * bScale, 6 * bScale, 11 * bScale);
          c.strokeRect(bx0 + w - 9 * bScale, topY - roofH - 3 * bScale, 6 * bScale, 11 * bScale);
        }

        // Dog house walls
        c.fillStyle = tier === 0 ? '#B87C44' : tier === 1 ? '#FFF6E5' : tier === 2 ? '#D99B5E' : '#FFFDF5';
        c.strokeStyle = '#5C3A1E';
        c.lineWidth = 1.25;
        roundRect(c, bx0, topY, w, h, 2.5);
        c.fill();
        c.stroke();

        // Roof
        c.fillStyle = tier === 0 ? '#8C4327' : tier === 1 ? '#1E6F5C' : tier === 2 ? '#9F2B2B' : '#1E40AF';
        c.strokeStyle = '#291D14';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(bx0 - 4 * bScale, topY + 2);
        c.lineTo(bx0 + w * 0.5, topY - roofH);
        c.lineTo(bx0 + w + 4 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Cupola at Tier 3
        if (tier >= 3) {
          c.fillStyle = '#FFFDF5';
          c.strokeStyle = '#5C3A1E';
          c.lineWidth = 0.9;
          c.fillRect(bx0 + w * 0.5 - 4 * bScale, topY - roofH - 5 * bScale, 8 * bScale, 6 * bScale);
          c.fillStyle = '#F59E0B';
          c.beginPath();
          c.moveTo(bx0 + w * 0.5 - 5 * bScale, topY - roofH - 5 * bScale);
          c.lineTo(bx0 + w * 0.5, topY - roofH - 9 * bScale);
          c.lineTo(bx0 + w * 0.5 + 5 * bScale, topY - roofH - 5 * bScale);
          c.closePath();
          c.fill();
        }

        // Arched kennel entrance
        const archR = (5 + tier * 0.9) * bScale;
        const archCx = bx0 + w * 0.5;
        const archCy = baseFloorY - archR * 1.45;
        c.fillStyle = '#2B1D12';
        c.beginPath();
        c.arc(archCx, archCy, archR, Math.PI, 0);
        c.lineTo(archCx + archR, baseFloorY - (tier >= 1 ? 2.5 * bScale : 0));
        c.lineTo(archCx - archR, baseFloorY - (tier >= 1 ? 2.5 * bScale : 0));
        c.closePath();
        c.fill();

        // Cute golden bone plaque above doorway at Tier 1+
        if (tier >= 1) {
          const py = topY + 3.8 * bScale;
          c.fillStyle = '#FDE047';
          c.strokeStyle = '#92400E';
          c.lineWidth = 0.7;
          c.fillRect(archCx - 4 * bScale, py - 1.1 * bScale, 8 * bScale, 2.2 * bScale);
          c.beginPath();
          c.arc(archCx - 4 * bScale, py - 1, 1.5, 0, Math.PI * 2);
          c.arc(archCx - 4 * bScale, py + 1, 1.5, 0, Math.PI * 2);
          c.arc(archCx + 4 * bScale, py - 1, 1.5, 0, Math.PI * 2);
          c.arc(archCx + 4 * bScale, py + 1, 1.5, 0, Math.PI * 2);
          c.fill();
        }
      } else {
        // BARNS & STABLES TIERS 0..3 for Cows, Goats, Sheep, Horses, Pigs
        const barnPalettes: Record<
          Exclude<AnimalType, 'chickens' | 'ducks' | 'owls' | 'sheepdog' | 'bulls'>,
          { wall: string; wallHi: string; roof: string; trim: string }
        > = {
          cows: { wall: '#A83226', wallHi: '#B93B2C', roof: '#4A3628', trim: '#FFFDF5' },
          goats: { wall: '#4B7B52', wallHi: '#3E6B47', roof: '#7C4328', trim: '#FFF9EC' },
          sheep: { wall: '#4B6B8A', wallHi: '#3B5875', roof: '#374151', trim: '#FFFDF7' },
          horses: { wall: '#8F4A23', wallHi: '#7C3E1D', roof: '#2D5A27', trim: '#FEF3C7' },
          pigs: { wall: '#C25947', wallHi: '#B24B3B', roof: '#5C3A21', trim: '#FFF8EB' },
        };
        const pal = barnPalettes[type];
        const w = (30 + tier * 11) * bScale;
        const h = (20 + tier * 6.5) * bScale;
        const roofH = (10 + tier * 4) * bScale;
        const topY = baseFloorY - h;

        // Soft shadow
        c.fillStyle = 'rgba(38, 48, 28, 0.24)';
        c.beginPath();
        c.ellipse(bx0 + w * 0.52, baseFloorY + 1, w * 0.58, 4 * bScale, 0, 0, Math.PI * 2);
        c.fill();

        // Attached mini silo beside barn at Tier 2 & Tier 3!
        if (tier >= 2) {
          const sw = (10 + (tier === 3 ? 2 : 0)) * bScale;
          const sh = h + roofH * 0.55;
          const sx = bx0 + w - 2;
          const sy = baseFloorY - sh;
          c.fillStyle = tier === 3 ? '#F4EFE4' : '#DDD2BE';
          c.strokeStyle = '#6B5B4A';
          c.lineWidth = 1;
          c.fillRect(sx, sy, sw, sh);
          c.strokeRect(sx, sy, sw, sh);
          // Silo bands
          c.strokeStyle = 'rgba(107, 91, 74, 0.45)';
          c.beginPath();
          c.moveTo(sx, sy + sh * 0.35);
          c.lineTo(sx + sw, sy + sh * 0.35);
          c.moveTo(sx, sy + sh * 0.68);
          c.lineTo(sx + sw, sy + sh * 0.68);
          c.stroke();
          // Silo dome cap
          c.fillStyle = tier === 3 ? '#D97706' : pal.roof;
          c.beginPath();
          c.arc(sx + sw / 2, sy, sw / 2, Math.PI, 0);
          c.fill();
          c.stroke();
        }

        // Barn body
        c.fillStyle = tier === 0 ? '#9C6B3B' : tier >= 2 ? pal.wallHi : pal.wall;
        c.strokeStyle = '#3F2312';
        c.lineWidth = 1.25;
        roundRect(c, bx0, topY, w, h, 2);
        c.fill();
        c.stroke();

        // Tier 3 stone foundation band
        if (tier >= 3) {
          c.fillStyle = '#9CA3AF';
          c.fillRect(bx0, baseFloorY - 4.5 * bScale, w, 4.5 * bScale);
          c.strokeStyle = '#4B5563';
          c.lineWidth = 0.8;
          c.strokeRect(bx0, baseFloorY - 4.5 * bScale, w, 4.5 * bScale);
        }

        // Barn roof (sloped shelter at Tier 0, classic pitched at Tier 1, classic gambrel at Tier 2–3)
        c.fillStyle = tier === 0 ? '#6E5035' : pal.roof;
        c.strokeStyle = '#2B1B10';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(bx0 - 4 * bScale, topY + 2);
        if (tier >= 2) {
          c.lineTo(bx0 + w * 0.18, topY - roofH * 0.66);
          c.lineTo(bx0 + w * 0.5, topY - roofH);
          c.lineTo(bx0 + w * 0.82, topY - roofH * 0.66);
        } else {
          c.lineTo(bx0 + w * 0.5, topY - roofH);
        }
        c.lineTo(bx0 + w + 4 * bScale, topY + 2);
        c.closePath();
        c.fill();
        c.stroke();

        // Crisp white gable trim at Tier 1+
        if (tier >= 1) {
          c.strokeStyle = pal.trim;
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(bx0 - 2.5 * bScale, topY + 1.5);
          if (tier >= 2) {
            c.lineTo(bx0 + w * 0.18, topY - roofH * 0.64);
            c.lineTo(bx0 + w * 0.5, topY - roofH + 0.6);
            c.lineTo(bx0 + w * 0.82, topY - roofH * 0.64);
          } else {
            c.lineTo(bx0 + w * 0.5, topY - roofH + 0.8);
          }
          c.lineTo(bx0 + w + 2.5 * bScale, topY + 1.5);
          c.stroke();
        }

        // Tier 2 & 3 Roof Cupola + Golden Weathervane
        if (tier >= 2) {
          const cw = 9.5 * bScale;
          const ch = 7 * bScale;
          const cx = bx0 + w * 0.5 - cw / 2;
          const cy = topY - roofH - ch + 2.5;
          c.fillStyle = pal.trim;
          c.strokeStyle = '#4B3621';
          c.lineWidth = 0.9;
          c.fillRect(cx, cy, cw, ch);
          c.strokeRect(cx, cy, cw, ch);
          c.fillStyle = tier === 3 ? '#D97706' : pal.roof;
          c.beginPath();
          c.moveTo(cx - 2, cy);
          c.lineTo(cx + cw / 2, cy - 4.5 * bScale);
          c.lineTo(cx + cw + 2, cy);
          c.closePath();
          c.fill();
          if (tier >= 3) {
            c.strokeStyle = '#F59E0B';
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(cx + cw / 2, cy - 4.5 * bScale);
            c.lineTo(cx + cw / 2, cy - 8.5 * bScale);
            c.moveTo(cx + cw / 2 - 3, cy - 7 * bScale);
            c.lineTo(cx + cw / 2 + 3, cy - 7 * bScale);
            c.stroke();
          }
        }

        // Barn X-Doors (open dark stall at Tier 0, crisp white-framed X-doors at Tier 1+)
        const dw = (11 + tier * 2.5) * bScale;
        const dh = (12 + tier * 2.5) * bScale;
        const dx = bx0 + w * 0.5 - dw / 2;
        const dy = baseFloorY - dh - (tier >= 3 ? 1.5 * bScale : 0);
        c.fillStyle = tier === 0 ? '#2B1D12' : '#5B2219';
        c.fillRect(dx, dy, dw, dh);
        if (tier >= 1) {
          c.strokeStyle = pal.trim;
          c.lineWidth = 1.3;
          c.strokeRect(dx, dy, dw, dh);
          c.beginPath();
          c.moveTo(dx, dy);
          c.lineTo(dx + dw, dy + dh);
          c.moveTo(dx + dw, dy);
          c.lineTo(dx, dy + dh);
          c.stroke();

          // Warm hayloft window above doors
          const lSize = 5.5 * bScale;
          c.fillStyle = '#FEF08A';
          c.fillRect(bx0 + w * 0.5 - lSize / 2, topY + 2.5 * bScale, lSize, lSize * 0.85);
          c.strokeStyle = pal.trim;
          c.lineWidth = 0.9;
          c.strokeRect(bx0 + w * 0.5 - lSize / 2, topY + 2.5 * bScale, lSize, lSize * 0.85);
        }

        // Glowing warm porch lanterns at Tier 2 & Tier 3!
        if (tier >= 2) {
          const drawLantern = (lx: number, ly: number) => {
            c.fillStyle = 'rgba(253, 224, 71, 0.32)';
            c.beginPath();
            c.arc(lx, ly, 4.2 * bScale, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FEF08A';
            c.beginPath();
            c.arc(lx, ly, 1.8 * bScale, 0, Math.PI * 2);
            c.fill();
          };
          drawLantern(dx - 3.5 * bScale, dy + 3.5 * bScale);
          if (tier >= 3) {
            drawLantern(dx + dw + 3.5 * bScale, dy + 3.5 * bScale);
          }
        }

        // Perched Barn Owl guarding this barn's roof ridge whenever Barn Owls are unlocked!
        if (owlsActive) {
          drawPerchedBarnOwl(
            bx0 + w * (tier >= 2 ? 0.8 : 0.5),
            topY - roofH * (tier >= 2 ? 0.68 : 1.02),
            0.76 * bScale,
            type.length * 1.3
          );
        }
      }

      if (type === 'horses' && (pen.manurePilesToday ?? 0) > 0) {
        // Visible horse manure piles in paddock waiting to be shoveled for free compost soil
        const piles = Math.min(4, pen.manurePilesToday ?? 0);
        for (let m = 0; m < piles; m++) {
          const mx = rect.x + Math.max(96, rect.w * 0.26) + m * 28;
          const my = rect.y + rect.h - 14;
          c.fillStyle = '#6B4423';
          c.beginPath();
          c.ellipse(mx, my, 5.5, 3, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#7E522B';
          c.beginPath();
          c.arc(mx, my - 2, 3, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Spacious Pen Furnishings & Enrichment Stuff (feeders, water troughs, toys, nests & stations)
      // Clearly viewable across each full-width single-row pen without crowding the animals!
      const buildingClearance = Math.min(rect.w * 0.24, (58 + tier * 13) * bScale);
      const backPropY = rect.y + Math.max(40, rect.h * 0.37);
      const propLeftX = rect.x + buildingClearance + Math.min(34, rect.w * 0.04);
      const propMidX = rect.x + buildingClearance + (rect.w - buildingClearance) * 0.34;
      const propRightX = rect.x + rect.w - Math.min(76, Math.max(46, rect.w * 0.11));

      const drawWaterTrough = (tx: number, ty: number, filled: boolean) => {
        // Galvanized farm water trough with sparkling blue water when watered!
        c.fillStyle = 'rgba(38, 48, 28, 0.2)';
        c.beginPath();
        c.ellipse(tx, ty + 8, 18, 4, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#94A3B8';
        c.strokeStyle = '#475569';
        c.lineWidth = 1.1;
        roundRect(c, tx - 16, ty - 2, 32, 10, 3);
        c.fill();
        c.stroke();
        c.fillStyle = filled ? '#38BDF8' : '#CBD5E1';
        c.beginPath();
        c.ellipse(tx, ty - 1, 13.5, 3.2, 0, 0, Math.PI * 2);
        c.fill();
        if (filled) {
          c.strokeStyle = 'rgba(255,255,255,0.75)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(tx - 6 + Math.sin(time * 2.5) * 1.5, ty - 1.5);
          c.lineTo(tx + 3 + Math.sin(time * 2.5) * 1.5, ty - 1.5);
          c.stroke();
        }
      };

      const drawHayManger = (hx: number, hy: number, filled: boolean) => {
        // Wooden hay rack / feed manger showing golden alfalfa hay when fed!
        c.fillStyle = 'rgba(38, 48, 28, 0.2)';
        c.beginPath();
        c.ellipse(hx, hy + 9, 17, 3.8, 0, 0, Math.PI * 2);
        c.fill();
        if (filled) {
          c.fillStyle = '#EAB308';
          c.strokeStyle = '#A16207';
          c.lineWidth = 0.9;
          c.beginPath();
          c.ellipse(hx, hy - 3, 14, 6.2, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = '#FDE047';
          c.beginPath();
          c.ellipse(hx - 2, hy - 5, 8, 2.6, -0.1, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#8C5A2B';
        c.strokeStyle = '#523217';
        c.lineWidth = 1;
        roundRect(c, hx - 15, hy - 2, 30, 9.5, 2);
        c.fill();
        c.stroke();
        c.strokeStyle = '#C9965B';
        c.lineWidth = 1;
        for (let sIdx = -10; sIdx <= 10; sIdx += 5) {
          c.beginPath();
          c.moveTo(hx + sIdx, hy - 2);
          c.lineTo(hx + sIdx, hy + 7.5);
          c.stroke();
        }
      };

      if (type === 'chickens') {
        // Hanging red grain feeder + galvanized poultry water fount + egg nesting shelf
        const fx = propLeftX + 10;
        const fy = backPropY + 4;
        c.fillStyle = '#DC2626';
        c.strokeStyle = '#7F1D1D';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(fx - 9, fy + 4);
        c.lineTo(fx - 5, fy - 7);
        c.lineTo(fx + 5, fy - 7);
        c.lineTo(fx + 9, fy + 4);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = pen.fedToday ? '#FACC15' : '#94A3B8';
        c.beginPath();
        c.ellipse(fx, fy + 5, 11, 3.2, 0, 0, Math.PI * 2);
        c.fill();

        // Poultry water fount
        const wx = propLeftX + 46;
        c.fillStyle = '#E2E8F0';
        c.strokeStyle = '#475569';
        c.lineWidth = 1;
        roundRect(c, wx - 5, fy - 7, 10, 11, 3);
        c.fill();
        c.stroke();
        c.fillStyle = pen.wateredToday ? '#38BDF8' : '#CBD5E1';
        c.beginPath();
        c.ellipse(wx, fy + 4.5, 9, 2.8, 0, 0, Math.PI * 2);
        c.fill();

        // Wooden nesting box shelf on the right-rear with visible fresh eggs
        const nx = propRightX;
        const ny = backPropY + 2;
        c.fillStyle = '#9C6639';
        c.strokeStyle = '#5A3519';
        c.lineWidth = 1;
        roundRect(c, nx - 18, ny - 7, 36, 14, 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#EAB308';
        c.fillRect(nx - 15, ny + 1, 30, 4);
        if (pen.readyProduce > 0) {
          const eggsShown = Math.min(4, pen.readyProduce);
          for (let e = 0; e < eggsShown; e++) {
            c.fillStyle = '#FFFBEB';
            c.strokeStyle = '#D6C7A9';
            c.lineWidth = 0.7;
            c.beginPath();
            c.ellipse(nx - 10 + e * 6.5, ny + 0.5, 2.4, 3.1, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          }
        }
      } else if (type === 'ducks') {
        // Lakeside grain tray + woven shoreline duck-egg nest basket
        const fx = propLeftX + 12;
        const fy = backPropY + 8;
        c.fillStyle = '#8C5A2B';
        c.strokeStyle = '#523217';
        c.lineWidth = 1;
        roundRect(c, fx - 12, fy, 24, 6, 2);
        c.fill();
        c.stroke();
        if (pen.fedToday) {
          c.fillStyle = '#FACC15';
          c.beginPath();
          c.ellipse(fx, fy, 10, 2.8, 0, 0, Math.PI * 2);
          c.fill();
        }
        // Woven reed duck-egg nest basket near shore
        const nx = propRightX;
        const ny = backPropY + 2;
        c.fillStyle = '#C89B5B';
        c.strokeStyle = '#785022';
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(nx, ny + 3, 13, 6, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        if (getUncollectedDuckIndices(pen).length > 0) {
          [-4, 0, 4].forEach((ox) => {
            c.fillStyle = '#E0F2FE';
            c.strokeStyle = '#7DD3FC';
            c.lineWidth = 0.7;
            c.beginPath();
            c.ellipse(nx + ox, ny + 1, 2.3, 3, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          });
        }
      } else if (type === 'cows') {
        drawHayManger(propLeftX + 18, backPropY + 4, pen.fedToday);
        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);
        // Silver milk pail + wooden milking stool on right-rear
        const px = propRightX;
        const py = backPropY + 4;
        c.fillStyle = '#E2E8F0';
        c.strokeStyle = '#475569';
        c.lineWidth = 1;
        roundRect(c, px - 6, py - 5, 12, 12, 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.ellipse(px, py - 4, 5, 1.8, 0, 0, Math.PI * 2);
        c.fill();
        // Stool beside pail
        c.fillStyle = '#9C6639';
        c.fillRect(px + 10, py + 1, 11, 2.8);
        c.fillRect(px + 11.5, py + 3.5, 2, 5);
        c.fillRect(px + 17.5, py + 3.5, 2, 5);
      } else if (type === 'goats') {
        drawHayManger(propLeftX + 16, backPropY + 4, pen.fedToday);
        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);
        // Playful wooden goat climbing ramp & stump platform!
        const gx = propRightX;
        const gy = backPropY + 5;
        c.fillStyle = '#A06C3E';
        c.strokeStyle = '#5C3A1E';
        c.lineWidth = 1;
        c.fillRect(gx - 12, gy - 6, 24, 5);
        c.strokeRect(gx - 12, gy - 6, 24, 5);
        c.fillRect(gx - 9, gy - 1, 4, 9);
        c.fillRect(gx + 5, gy - 1, 4, 9);
        c.beginPath();
        c.moveTo(gx - 22, gy + 8);
        c.lineTo(gx - 11, gy - 5);
        c.lineTo(gx - 7, gy - 3);
        c.lineTo(gx - 17, gy + 8);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (type === 'pigs') {
        // Wooden grain slop trough + water trough + bristle brush workbench
        drawHayManger(propLeftX + 16, backPropY + 4, pen.fedToday);
        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);
        const bx = propRightX;
        const by = backPropY + 4;
        c.fillStyle = '#8C5A2B';
        c.strokeStyle = '#4B2E14';
        c.lineWidth = 1;
        c.fillRect(bx - 13, by - 4, 26, 4.5);
        c.strokeRect(bx - 13, by - 4, 26, 4.5);
        c.fillRect(bx - 10, by + 0.5, 3, 7);
        c.fillRect(bx + 7, by + 0.5, 3, 7);
        // Little wooden bristle brush resting on bench
        c.fillStyle = '#D97706';
        roundRect(c, bx - 5, by - 8, 10, 4, 1.5);
        c.fill();
      } else if (type === 'sheep') {
        // Round golden hay bale + water trough + woven wool fleece basket
        const bx = propLeftX + 16;
        const by = backPropY + 4;
        c.fillStyle = pen.fedToday ? '#EAB308' : '#C2A878';
        c.strokeStyle = '#854D0E';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(bx, by, 10.5, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.strokeStyle = 'rgba(133, 77, 14, 0.45)';
        c.beginPath();
        c.arc(bx, by, 6, 0, Math.PI * 1.6);
        c.stroke();

        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);

        // Woven wool basket
        const wx = propRightX;
        const wy = backPropY + 4;
        c.fillStyle = '#B88450';
        c.strokeStyle = '#6B4223';
        c.lineWidth = 1;
        roundRect(c, wx - 11, wy - 2, 22, 10, 3);
        c.fill();
        c.stroke();
        c.fillStyle = '#FFFDF9';
        [-5, 0, 5].forEach((ox) => {
          c.beginPath();
          c.arc(wx + ox, wy - 3, 4.2, 0, Math.PI * 2);
          c.fill();
        });
      } else if (type === 'horses') {
        drawHayManger(propLeftX + 16, backPropY + 4, pen.fedToday);
        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);
        // Red-and-white rodeo practice barrel + wooden jump rail on right-rear!
        const rx = propRightX;
        const ry = backPropY + 4;
        c.fillStyle = '#DC2626';
        c.strokeStyle = '#7F1D1D';
        c.lineWidth = 1;
        roundRect(c, rx - 8, ry - 8, 16, 16, 2.5);
        c.fill();
        c.stroke();
        c.fillStyle = '#FFFDF7';
        c.fillRect(rx - 7.5, ry - 2.5, 15, 5);
        // Practice jump rail beside barrel
        c.strokeStyle = '#FFFDF7';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(rx - 28, ry + 1);
        c.lineTo(rx - 10, ry + 1);
        c.stroke();
        c.strokeStyle = '#7C4B24';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(rx - 27, ry - 4);
        c.lineTo(rx - 27, ry + 8);
        c.stroke();
      } else if (type === 'bulls') {
        drawHayManger(propLeftX + 16, backPropY + 4, pen.fedToday);
        drawWaterTrough(propMidX, backPropY + 4, pen.wateredToday);
        // Rodeo bull chute banner post & coiled lasso on right-rear!
        const rx = propRightX;
        const ry = backPropY + 4;
        c.strokeStyle = '#7C2D12';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(rx - 8, ry - 8);
        c.lineTo(rx - 8, ry + 8);
        c.moveTo(rx + 8, ry - 8);
        c.lineTo(rx + 8, ry + 8);
        c.moveTo(rx - 9, ry - 7);
        c.lineTo(rx + 9, ry - 7);
        c.stroke();
        // Coiled golden bull rope hanging on post
        c.strokeStyle = '#F59E0B';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(rx + 8, ry, 4.2, 0, Math.PI * 2);
        c.stroke();
      } else if (type === 'sheepdog') {
        // Food & water dog bowls + cozy quilt mat + bright red fetch ball!
        const dx = propLeftX + 12;
        const dy = backPropY + 8;
        c.fillStyle = '#DC2626';
        c.beginPath();
        c.ellipse(dx, dy + 2, 8, 3.6, 0, 0, Math.PI * 2);
        c.fill();
        if (pen.fedToday) {
          c.fillStyle = '#92400E';
          c.beginPath();
          c.ellipse(dx, dy + 0.8, 5.5, 2, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#2563EB';
        c.beginPath();
        c.ellipse(dx + 22, dy + 2, 8, 3.6, 0, 0, Math.PI * 2);
        c.fill();
        if (pen.wateredToday) {
          c.fillStyle = '#7DD3FC';
          c.beginPath();
          c.ellipse(dx + 22, dy + 0.8, 5.8, 2, 0, 0, Math.PI * 2);
          c.fill();
        }
        // Bright red fetch ball with white stripe
        const bx = propRightX;
        const by = backPropY + 6 + Math.abs(Math.sin(time * 2.4)) * -2;
        c.fillStyle = '#EF4444';
        c.strokeStyle = '#991B1B';
        c.lineWidth = 0.9;
        c.beginPath();
        c.arc(bx, by, 5.2, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.strokeStyle = '#FEF3C7';
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(bx, by, 3, -0.6, 1.3);
        c.stroke();
      } else if (type === 'owls') {
        // Cozy water bath dish + glowing hanging barn lantern on wooden post!
        drawWaterTrough(propLeftX + 18, backPropY + 4, pen.wateredToday);
        const lx = propRightX;
        const ly = backPropY;
        c.strokeStyle = '#5C3A1E';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(lx + 10, ly + 12);
        c.lineTo(lx + 10, ly - 10);
        c.lineTo(lx, ly - 10);
        c.stroke();
        c.fillStyle = 'rgba(253, 224, 71, 0.34)';
        c.beginPath();
        c.arc(lx, ly - 4, 8.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#FEF08A';
        c.strokeStyle = '#92400E';
        c.lineWidth = 1;
        roundRect(c, lx - 3.5, ly - 8, 7, 8, 2);
        c.fill();
        c.stroke();
      }

      // Draw lifelike animated farm animals strolling, grazing, and pecking
      // Dynamically scaled to full single-row width so big flocks/herds spread cleanly without bunching!
      const availableAnimalSpan = Math.max(100, rect.w - buildingClearance - 30);
      const minSpacing = type === 'chickens' || type === 'ducks' || type === 'owls' ? 44 : 62;
      const maxVisible = Math.max(5, Math.min(16, Math.floor(availableAnimalSpan / minSpacing)));
      const showCount = Math.min(pen.count, maxVisible);
      const henBreeds = [
        // 0: Rhode Island Red
        { body: '#9B381E', belly: '#752512', wing: '#7E2B15', tail: '#2E1A12', neck: '#B44524', speck: null as string | null, leg: '#D49A3A' },
        // 1: Buff Orpington
        { body: '#DFA243', belly: '#BC7D27', wing: '#C8892D', tail: '#9A631B', neck: '#E9B45A', speck: null as string | null, leg: '#D6A86C' },
        // 2: Speckled Sussex / Light Heritage Hen
        { body: '#F4EEE1', belly: '#D8CEBA', wing: '#E6DEC9', tail: '#2D2A27', neck: '#FAF6ED', speck: '#2D2A27', leg: '#C9A26B' },
        // 3: Barred Plymouth Rock
        { body: '#5C5852', belly: '#423F3B', wing: '#706B63', tail: '#2B2926', neck: '#7A756D', speck: '#E7E2D6', leg: '#D49A3A' },
      ];

      const perSlotGap = availableAnimalSpan / Math.max(1, showCount + 1);
      const walkAmp = Math.min(type === 'chickens' ? 14 : 12, Math.max(4, perSlotGap * 0.24));
      const pondCx = rect.x + rect.w * 0.65;
      const pondCy = rect.y + rect.h * 0.66;
      const pondRx = Math.min(Math.max(46, rect.w * 0.28), 220);
      const pondRy = Math.min(Math.max(24, rect.h * 0.27), 46);

      // Helper for expressive blinking eyes with dual catchlights
      const drawCuteEye = (ex: number, ey: number, radius: number, blinkFlag: boolean, irisColor = '#1C1917') => {
        if (blinkFlag) {
          c.strokeStyle = '#292524';
          c.lineWidth = 1.05;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(ex, ey + 0.3, radius, 0.15, Math.PI - 0.15);
          c.stroke();
        } else {
          c.fillStyle = irisColor;
          c.beginPath();
          c.arc(ex, ey, radius, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(ex + radius * 0.32, ey - radius * 0.34, Math.max(0.32, radius * 0.36), 0, Math.PI * 2);
          c.fill();
        }
      };

      for (let i = 0; i < showCount; i++) {
        const isClean = isAnimalCleanNow(pen, i, nowMs);
        const frac = (i + 1) / (showCount + 1);
        const phase = time * 0.85 + i * 2.35;
        const walkCos = Math.cos(phase);
        const isPecking = type === 'chickens' && Math.sin(phase * 1.7 + i) > 0.55;
        const walkX = Math.sin(phase) * walkAmp;
        let facing = walkCos >= 0 ? 1 : -1;
        const stride = isPecking ? 0 : Math.sin(time * 6.5 + i * 2.1);
        const animalBlink = Math.sin(time * 1.9 + i * 2.7 + type.length) > 0.94;
        const earTwitch = Math.sin(time * 5.2 + i * 1.7) > 0.78 ? Math.sin(time * 16 + i) * 0.18 : 0;

        let ax: number;
        let ay: number;

        if (type === 'ducks') {
          // Ducks swim smoothly around inside the shimmering pond in overlapping oval & figure-8 loops!
          const swimSpeed = (i % 2 === 0 ? 0.58 : -0.46) * (0.9 + (i % 3) * 0.12);
          const swimAngle = time * swimSpeed + i * ((Math.PI * 2) / Math.max(2, showCount));
          const laneScaleX = 0.52 + (i % 3) * 0.14;
          const laneScaleY = 0.44 + ((i + 1) % 2) * 0.2;
          const figureWobble = i % 2 === 0 ? Math.sin(swimAngle * 2) * pondRy * 0.14 : 0;
          ax = pondCx + Math.cos(swimAngle) * (pondRx * laneScaleX);
          ay = pondCy + Math.sin(swimAngle) * (pondRy * laneScaleY) + figureWobble;
          // Velocity X derivative determines true swimming facing direction
          const vx = -Math.sin(swimAngle) * swimSpeed;
          facing = vx >= 0 ? 1 : -1;
        } else {
          const baseX = rect.x + buildingClearance + 14 + availableAnimalSpan * frac;
          ax = Math.max(
            rect.x + buildingClearance + 14,
            Math.min(rect.x + rect.w - 24, baseX + walkX)
          );
          const laneOffset =
            showCount >= 6
              ? [-0.07, 0.04, 0.12][i % 3]
              : i % 2 === 0
              ? -0.04
              : 0.07;
          ay = rect.y + rect.h * (0.66 + laneOffset);
        }

        c.save();
        c.translate(ax, ay);

        // Soft natural ground shadow (skipped for ducks floating on pond water)
        if (type !== 'ducks') {
          c.fillStyle = 'rgba(38, 48, 28, 0.24)';
          c.beginPath();
          c.ellipse(0, 10, type === 'chickens' || type === 'owls' ? 10 : 17, 3.6, 0, 0, Math.PI * 2);
          c.fill();
        }

        // Face movement direction
        c.scale(facing, 1);

        if (type === 'chickens') {
          const breed = henBreeds[i % henBreeds.length];
          const peckDip = isPecking ? Math.max(0, Math.sin(time * 13 + i) * 0.5 + 0.5) : 0;
          const bodyPitch = peckDip * 0.42;
          const wingBreath = Math.sin(time * 4.2 + i) * 0.05;

          // Two jointed slender bird legs + 3-toed feet
          const drawLeg = (lx: number, swing: number) => {
            c.strokeStyle = breed.leg;
            c.lineWidth = 1.45;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(lx, 3);
            c.lineTo(lx - 1.5 + swing * 2.5, 6.5);
            c.lineTo(lx + swing * 3.2, 10.5);
            c.moveTo(lx + swing * 3.2, 10.5);
            c.lineTo(lx + 3.4 + swing * 3.2, 11);
            c.moveTo(lx + swing * 3.2, 10.5);
            c.lineTo(lx + 1.8 + swing * 3.2, 12);
            c.moveTo(lx + swing * 3.2, 10.5);
            c.lineTo(lx - 2.3 + swing * 3.2, 10.8);
            c.stroke();
          };
          drawLeg(-2, -stride * 0.7);
          drawLeg(2.2, stride * 0.7);

          c.save();
          c.rotate(bodyPitch);

          // Layered upturned tail feather plumes
          c.fillStyle = breed.tail;
          c.strokeStyle = 'rgba(35, 22, 14, 0.55)';
          c.lineWidth = 0.9;
          [
            { ang: -0.95, len: 11, w: 3.4, ox: -8, oy: -2 },
            { ang: -0.68, len: 12.5, w: 3.6, ox: -9, oy: -3 },
            { ang: -0.4, len: 10.5, w: 3.2, ox: -9.5, oy: -1 },
          ].forEach((tf) => {
            c.save();
            c.translate(tf.ox, tf.oy);
            c.rotate(tf.ang);
            c.beginPath();
            c.ellipse(-tf.len * 0.45, 0, tf.len * 0.55, tf.w * 0.55, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.restore();
          });

          // Anatomically curved boat-shaped hen body & arched neck
          const bodyGrad = c.createLinearGradient(0, -10, 0, 8);
          bodyGrad.addColorStop(0, breed.neck);
          bodyGrad.addColorStop(0.55, breed.body);
          bodyGrad.addColorStop(1, breed.belly);
          c.fillStyle = bodyGrad;
          c.strokeStyle = 'rgba(46, 28, 16, 0.65)';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(4, -7.5);
          c.bezierCurveTo(-1, -6.5, -7.5, -6, -11, -3.5);
          c.bezierCurveTo(-11.5, 2.5, -6.5, 6.2, 1.5, 6);
          c.bezierCurveTo(8, 5.8, 10.5, 1.2, 9.2, -3.8);
          c.bezierCurveTo(8.8, -6.8, 8.2, -9.5, 6.4, -10.5);
          c.bezierCurveTo(4.4, -10.8, 4.2, -9, 4, -7.5);
          c.closePath();
          c.fill();
          c.stroke();

          // Warm sunlit sheen on upper back
          c.fillStyle = 'rgba(255, 250, 235, 0.22)';
          c.beginPath();
          c.ellipse(-2, -4.4, 5.2, 1.5, -0.08, 0, Math.PI * 2);
          c.fill();

          if (breed.speck) {
            c.fillStyle = breed.speck;
            [
              [5.5, -6.5],
              [7.2, -5.4],
              [4.2, -4.6],
              [6.2, -3.5],
              [-2.5, -1.5],
              [0.8, 0.5],
              [-4.8, 1.2],
            ].forEach(([sx, sy]) => {
              c.beginPath();
              c.ellipse(sx, sy, 1.2, 0.65, 0.3, 0, Math.PI * 2);
              c.fill();
            });
          }

          // Sculpted folded wing with gentle breathing lift
          c.save();
          c.rotate(wingBreath);
          c.fillStyle = breed.wing;
          c.strokeStyle = 'rgba(46, 28, 16, 0.45)';
          c.lineWidth = 0.95;
          c.beginPath();
          c.moveTo(4.2, -3.6);
          c.bezierCurveTo(-1, -4.6, -7.2, -2.5, -8.4, 0.8);
          c.bezierCurveTo(-5.5, 3.6, 1.8, 3.4, 4.6, 0.2);
          c.closePath();
          c.fill();
          c.stroke();
          c.strokeStyle = 'rgba(255, 248, 232, 0.32)';
          c.lineWidth = 0.85;
          c.beginPath();
          c.moveTo(1.5, -1.8);
          c.quadraticCurveTo(-2.5, -0.5, -5.8, 0.6);
          c.moveTo(2.4, 0.2);
          c.quadraticCurveTo(-1.2, 1.4, -4.4, 1.8);
          c.stroke();
          c.restore();

          // Natural chicken head
          const hx = 7.4;
          const hy = -10.2;
          c.fillStyle = breed.neck;
          c.strokeStyle = 'rgba(46, 28, 16, 0.6)';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(hx, hy, 4.2, 3.4, 0.15, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Rosy cheek blush
          c.fillStyle = 'rgba(244, 114, 182, 0.38)';
          c.beginPath();
          c.ellipse(hx + 1.2, hy + 0.9, 1.25, 0.75, 0, 0, Math.PI * 2);
          c.fill();

          // Multi-lobed scalloped red comb on top of head
          c.fillStyle = '#DC2626';
          c.beginPath();
          c.moveTo(hx - 2.6, hy - 2.6);
          c.quadraticCurveTo(hx - 2.2, hy - 6.8, hx - 0.5, hy - 4.4);
          c.quadraticCurveTo(hx + 0.5, hy - 7.5, hx + 1.6, hy - 4.5);
          c.quadraticCurveTo(hx + 2.8, hy - 6.4, hx + 3.0, hy - 2.6);
          c.closePath();
          c.fill();

          // Red chin wattle below beak
          c.fillStyle = '#DC2626';
          c.beginPath();
          c.ellipse(hx + 2.3, hy + 2.7, 1.3, 1.9, 0.15, 0, Math.PI * 2);
          c.fill();

          // Curved two-part golden-horn beak
          c.fillStyle = '#EAB308';
          c.strokeStyle = '#784A0C';
          c.lineWidth = 0.7;
          c.beginPath();
          c.moveTo(hx + 3.6, hy - 1.0);
          c.quadraticCurveTo(hx + 6.6, hy - 0.5, hx + 7.4, hy + 1.0);
          c.lineTo(hx + 3.6, hy + 1.1);
          c.closePath();
          c.fill();
          c.stroke();

          // Alert blinking eye with sparkle catchlight
          drawCuteEye(hx + 1.5, hy - 0.6, 1.1, animalBlink);

          c.restore();
        } else if (type === 'cows') {
          const isJersey = i % 2 === 1;
          const coat = isJersey ? '#CC8F4E' : '#FAF8F2';
          const shade = isJersey ? '#9E662D' : '#DFDBD0';
          const outline = isJersey ? '#593718' : '#334155';
          const grazing = Math.sin(phase * 1.4 + i) > 0.35;
          const tailSwish = Math.sin(time * 4.8 + i * 1.9) * 3.6;

          // Swishing tufted tail
          c.strokeStyle = outline;
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(-14, -4);
          c.quadraticCurveTo(-18.5, 2, -16 + tailSwish * 0.55, 7);
          c.stroke();
          c.fillStyle = isJersey ? '#4A2C12' : '#1E293B';
          c.beginPath();
          c.ellipse(-16 + tailSwish * 0.55, 8.2, 2.3, 3.1, 0.2, 0, Math.PI * 2);
          c.fill();

          // Four hoofed legs with walking stride
          const drawCowLeg = (lx: number, swing: number, isBack: boolean) => {
            c.strokeStyle = isBack ? shade : coat;
            c.lineWidth = 3;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(lx, 3);
            c.lineTo(lx + swing * 2.4, 11);
            c.stroke();
            c.strokeStyle = outline;
            c.lineWidth = 1;
            c.stroke();
            c.fillStyle = '#292524';
            c.fillRect(lx + swing * 2.4 - 1.6, 10.2, 3.2, 2.2);
          };
          drawCowLeg(-11, -stride * 0.5, true);
          drawCowLeg(7, stride * 0.5, true);
          drawCowLeg(-8, stride * 0.5, false);
          drawCowLeg(10, -stride * 0.5, false);

          // Pink udder
          c.fillStyle = '#F7B9C6';
          c.beginPath();
          c.ellipse(-4, 5.2, 4.2, 2.5, 0, 0, Math.PI * 2);
          c.fill();

          // Anatomical cow torso with soft sunlit highlight
          const cowGrad = c.createLinearGradient(0, -10, 0, 6);
          cowGrad.addColorStop(0, coat);
          cowGrad.addColorStop(1, shade);
          c.fillStyle = cowGrad;
          c.strokeStyle = outline;
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(-14, -5.5);
          c.bezierCurveTo(-6, -8.5, 7, -8.2, 13, -5.2);
          c.bezierCurveTo(15.5, -2.5, 15, 3.8, 11, 5.2);
          c.bezierCurveTo(3, 6.4, -7, 6.2, -13, 4.2);
          c.bezierCurveTo(-15.5, 2, -16, -3.5, -14, -5.5);
          c.closePath();
          c.fill();
          c.stroke();

          if (!isJersey) {
            c.fillStyle = '#1E293B';
            c.beginPath();
            c.ellipse(-5, -2.5, 5.2, 3.8, 0.25, 0, Math.PI * 2);
            c.ellipse(5, 0.5, 4.2, 3.2, -0.35, 0, Math.PI * 2);
            c.ellipse(-11, 1.2, 2.6, 2.1, 0.1, 0, Math.PI * 2);
            c.fill();
          }

          // Top back highlight sheen
          c.fillStyle = 'rgba(255, 255, 255, 0.24)';
          c.beginPath();
          c.ellipse(-1, -5.8, 7.5, 1.6, 0, 0, Math.PI * 2);
          c.fill();

          // Red leather collar & cheerful golden brass cowbell!
          c.strokeStyle = '#B91C1C';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(10.5, -5.8);
          c.quadraticCurveTo(13, -1.5, 11, 3);
          c.stroke();
          c.fillStyle = '#F59E0B';
          c.strokeStyle = '#92400E';
          c.lineWidth = 0.8;
          c.beginPath();
          c.arc(12.2, 3.2 + Math.sin(time * 6 + i) * 0.4, 2.1, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Neck & head (dips smoothly to graze grass)
          c.save();
          c.translate(12, -4);
          c.rotate(grazing ? 0.55 : 0.08);
          c.fillStyle = coat;
          c.strokeStyle = outline;
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(4.5, -1.5, 6.2, 4.4, 0.12, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          // Little ivory horns
          c.fillStyle = '#FEF3C7';
          c.strokeStyle = '#92400E';
          c.lineWidth = 0.7;
          c.beginPath();
          c.moveTo(2.4, -5.2);
          c.quadraticCurveTo(1.2, -7.8, 3.4, -7.4);
          c.lineTo(4.2, -5.3);
          c.closePath();
          c.fill();
          c.stroke();
          // Animated twitching ear with pink inner
          c.save();
          c.translate(1.5, -5.2);
          c.rotate(-0.5 + earTwitch);
          c.fillStyle = isJersey ? '#8A5624' : '#1E293B';
          c.beginPath();
          c.ellipse(0, 0, 3.2, 1.6, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FBCFE8';
          c.beginPath();
          c.ellipse(0.3, 0.2, 1.7, 0.7, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
          // Warm pink/tan muzzle
          c.fillStyle = isJersey ? '#784621' : '#F8C4D1';
          c.beginPath();
          c.ellipse(9.5, -0.4, 3.4, 3.2, 0, 0, Math.PI * 2);
          c.fill();
          // Rosy cheek blush
          c.fillStyle = 'rgba(244, 114, 182, 0.32)';
          c.beginPath();
          c.ellipse(6.2, -0.6, 1.6, 0.95, 0, 0, Math.PI * 2);
          c.fill();
          // Expressive eye & gentle nostril
          drawCuteEye(5.6, -2.8, 1.25, animalBlink);
          c.fillStyle = '#3F2A1D';
          c.beginPath();
          c.arc(10.4, -0.8, 0.75, 0, Math.PI * 2);
          c.fill();
          c.restore();
        } else if (type === 'goats') {
          // Friendly cream & caramel dairy goat with curved horns, bell & twitching ear
          const isTanSpot = i % 2 === 1;
          const coat = '#FCF9F2';
          const shade = '#E7DEC9';
          const outline = '#5C4430';
          const grazing = Math.sin(phase * 1.45 + i) > 0.35;
          const tailWag = Math.sin(time * 7 + i * 2) * 0.25;

          // Slender goat legs + dark hooves
          c.strokeStyle = '#5C4430';
          c.lineWidth = 2;
          c.lineCap = 'round';
          [
            [-7, -stride * 0.5],
            [-4, stride * 0.5],
            [5, stride * 0.5],
            [8, -stride * 0.5],
          ].forEach(([lx, sw]) => {
            c.beginPath();
            c.moveTo(lx, 3);
            c.lineTo(lx + sw * 2.2, 10.5);
            c.stroke();
            c.fillStyle = '#292524';
            c.fillRect(lx + sw * 2.2 - 1.2, 9.8, 2.4, 1.8);
          });

          // Perky wagging tail
          c.save();
          c.translate(-11.2, -3.2);
          c.rotate(-0.5 + tailWag);
          c.fillStyle = isTanSpot ? '#B9783E' : '#F2EBDC';
          c.strokeStyle = outline;
          c.lineWidth = 0.8;
          c.beginPath();
          c.ellipse(0, 0, 2.2, 3.8, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();

          // Shaded goat torso
          const goatGrad = c.createLinearGradient(0, -8, 0, 6);
          goatGrad.addColorStop(0, coat);
          goatGrad.addColorStop(1, shade);
          c.fillStyle = goatGrad;
          c.strokeStyle = outline;
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(0, -1, 11.5, 6.2, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          if (isTanSpot) {
            c.fillStyle = '#C98443';
            c.beginPath();
            c.ellipse(-2.5, -1.5, 5.2, 4, 0.2, 0, Math.PI * 2);
            c.fill();
          }

          // Cute meadow-green collar & gold bell
          c.strokeStyle = '#15803D';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(8, -5.2);
          c.lineTo(9.2, 1.6);
          c.stroke();
          c.fillStyle = '#FBBF24';
          c.beginPath();
          c.arc(9.8, 2.2, 1.6, 0, Math.PI * 2);
          c.fill();

          // Neck, head, horns, ear & beard
          c.save();
          c.translate(9.5, -4);
          c.rotate(grazing ? 0.5 : 0.04);
          c.fillStyle = isTanSpot ? '#C98443' : coat;
          c.strokeStyle = outline;
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(4.5, -1.5, 5.2, 3.3, 0.22, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          // Cute twitching ear
          c.save();
          c.translate(1.2, -3.2);
          c.rotate(-0.6 + earTwitch);
          c.fillStyle = isTanSpot ? '#A1622E' : '#E7DEC9';
          c.beginPath();
          c.ellipse(0, 0, 2.8, 1.25, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
          // Curved horns
          c.strokeStyle = '#7C5D41';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(2.5, -4.5);
          c.quadraticCurveTo(0, -8.5, -2.5, -7.5);
          c.stroke();
          // Cute goat beard
          c.fillStyle = '#EFE6D5';
          c.beginPath();
          c.moveTo(6.8, 1.4);
          c.lineTo(5.6, 5.2);
          c.lineTo(8.3, 2.2);
          c.closePath();
          c.fill();
          // Rosy cheek & blinking eye
          c.fillStyle = 'rgba(244, 114, 182, 0.34)';
          c.beginPath();
          c.ellipse(6.2, -0.4, 1.3, 0.75, 0, 0, Math.PI * 2);
          c.fill();
          drawCuteEye(5.4, -2.2, 1.05, animalBlink);
          c.restore();
        } else if (type === 'horses') {
          // Spruced glossy horses (Chestnut, Dapple Gray, Golden Palomino, Warm Bay)
          const horsePalettes = [
            { coat: '#B5602B', shade: '#8A441A', mane: '#F5D69E', outline: '#5A2D12', dapple: false },
            { coat: '#E5EAF0', shade: '#BAC5D2', mane: '#475569', outline: '#475569', dapple: true },
            { coat: '#DBA04B', shade: '#B27A2B', mane: '#FFF8E1', outline: '#6E4816', dapple: false },
            { coat: '#7E4322', shade: '#5A2C13', mane: '#1F2937', outline: '#3B1C0B', dapple: false },
          ];
          const hp = horsePalettes[i % horsePalettes.length];
          const tailWave = Math.sin(time * 4.4 + i * 1.6) * 3.2;
          const headNod = Math.sin(time * 2.3 + i * 1.4) * 0.06;

          // Lush flowing multi-strand horse tail
          c.strokeStyle = hp.mane;
          c.lineWidth = 3.8;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-14, -4);
          c.quadraticCurveTo(-20.5, 1, -17.5 + tailWave * 0.45, 9.5);
          c.stroke();
          c.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(-14.5, -3.5);
          c.quadraticCurveTo(-19, 1, -17 + tailWave * 0.45, 8);
          c.stroke();

          // Tall slender horse legs with white fetlock socks & dark hooves
          const drawHorseLeg = (lx: number, sw: number, back: boolean) => {
            const footX = lx + sw * 3.4;
            c.strokeStyle = back ? hp.shade : hp.coat;
            c.lineWidth = 2.7;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(lx, 2);
            c.lineTo(footX, 11.6);
            c.stroke();
            // Crisp white lower sock
            c.strokeStyle = '#FFFDF7';
            c.lineWidth = 2.5;
            c.beginPath();
            c.moveTo(lx + (footX - lx) * 0.68, 8.6);
            c.lineTo(footX, 11.3);
            c.stroke();
            c.fillStyle = '#292524';
            c.fillRect(footX - 1.6, 11, 3.2, 2.2);
          };
          drawHorseLeg(-10, -stride * 0.65, true);
          drawHorseLeg(7, stride * 0.65, true);
          drawHorseLeg(-6, stride * 0.65, false);
          drawHorseLeg(10, -stride * 0.65, false);

          // Glossy shaded muscular horse torso
          const horseGrad = c.createLinearGradient(0, -10, 0, 5);
          horseGrad.addColorStop(0, hp.coat);
          horseGrad.addColorStop(1, hp.shade);
          c.fillStyle = horseGrad;
          c.strokeStyle = hp.outline;
          c.lineWidth = 1.3;
          c.beginPath();
          c.ellipse(0, -2.5, 14.8, 7.2, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Glossy sunlit sheen along horse back & shoulder
          c.fillStyle = 'rgba(255, 252, 240, 0.24)';
          c.beginPath();
          c.ellipse(-1, -6.2, 8.5, 1.8, -0.05, 0, Math.PI * 2);
          c.fill();

          if (hp.dapple) {
            c.fillStyle = 'rgba(100, 116, 139, 0.34)';
            [
              [-6, -3],
              [-1, -1],
              [-8, 0],
              [4, -3],
            ].forEach(([dx, dy]) => {
              c.beginPath();
              c.arc(dx, dy, 2.1, 0, Math.PI * 2);
              c.fill();
            });
          }

          // Arched neck, flowing mane & proud nodding head
          c.save();
          c.translate(10, -5);
          c.rotate(headNod);

          c.fillStyle = horseGrad;
          c.strokeStyle = hp.outline;
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(-1, 0);
          c.quadraticCurveTo(4, -9, 7, -9.2);
          c.lineTo(5.2, 2.2);
          c.closePath();
          c.fill();
          c.stroke();

          // Flowing multi-wave mane
          c.strokeStyle = hp.mane;
          c.lineWidth = 3.0;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-1.2, -1.5);
          c.quadraticCurveTo(1, -8.2, 5.2, -9.8);
          c.stroke();

          // Sculpted horse head, white blaze & perky ears
          c.fillStyle = hp.coat;
          c.strokeStyle = hp.outline;
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(9.5, -7.2, 5.6, 3.1, 0.4, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          // White facial blaze stripe
          c.strokeStyle = '#FFFDF5';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(8.8, -9.2);
          c.lineTo(13.6, -5.8);
          c.stroke();
          // Twitching ear
          c.save();
          c.translate(6.6, -9.6);
          c.rotate(earTwitch);
          c.fillStyle = hp.coat;
          c.strokeStyle = hp.outline;
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-1.2, 0);
          c.lineTo(0.2, -4.4);
          c.lineTo(1.8, 0);
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
          // Rosy cheek & expressive blinking eye
          c.fillStyle = 'rgba(244, 114, 182, 0.28)';
          c.beginPath();
          c.ellipse(10.2, -6.2, 1.3, 0.75, 0, 0, Math.PI * 2);
          c.fill();
          drawCuteEye(9.2, -8.2, 1.05, animalBlink);
          c.restore();
        } else if (type === 'pigs') {
          // Spruced rosy heritage pigs with wiggling curly tail, rosy cheeks & glossy eyes
          const isSpotted = i % 2 === 1;
          const tailWiggle = Math.sin(time * 8 + i * 2) * 1.1;

          // Springy curly tail
          c.strokeStyle = '#D96B7D';
          c.lineWidth = 1.6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-11, -1.5);
          c.bezierCurveTo(-15.5, -4.5 + tailWiggle, -16.5, 0.5 + tailWiggle, -13.2, 0.2 + tailWiggle * 0.5);
          c.stroke();

          // Short rosy legs + tiny dark trotters
          c.strokeStyle = '#E89BA7';
          c.lineWidth = 2.5;
          c.lineCap = 'round';
          [
            [-6, -stride * 0.4],
            [-3, stride * 0.4],
            [4, stride * 0.4],
            [7, -stride * 0.4],
          ].forEach(([lx, sw]) => {
            c.beginPath();
            c.moveTo(lx, 3);
            c.lineTo(lx + sw * 2, 10);
            c.stroke();
            c.fillStyle = '#4A2C35';
            c.fillRect(lx + sw * 2 - 1.2, 9.5, 2.4, 1.6);
          });

          // Plump gradient pink pig body
          const pigGrad = c.createRadialGradient(2, -4, 2, 0, 0, 13);
          pigGrad.addColorStop(0, '#FFE4E8');
          pigGrad.addColorStop(0.65, '#FBC2CB');
          pigGrad.addColorStop(1, '#E897A6');
          c.fillStyle = pigGrad;
          c.strokeStyle = '#9D4E59';
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(0, -1, 11.8, 7.4, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          if (isSpotted) {
            c.fillStyle = 'rgba(124, 86, 75, 0.42)';
            c.beginPath();
            c.ellipse(-2, -2, 3.8, 2.8, 0.2, 0, Math.PI * 2);
            c.fill();
          }

          // Head, bouncing floppy ear & twin-nostril pink snout
          c.fillStyle = pigGrad;
          c.beginPath();
          c.arc(10.5, -2.2, 5.4, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.save();
          c.translate(9, -6.4);
          c.rotate(-0.4 + earTwitch);
          c.fillStyle = '#F29CA8';
          c.strokeStyle = '#9D4E59';
          c.lineWidth = 0.85;
          c.beginPath();
          c.ellipse(0, 0, 3.3, 1.9, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();
          c.fillStyle = '#F48FB1';
          c.beginPath();
          c.ellipse(15.4, -1.2, 2.6, 2.1, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          // Cute nostrils
          c.fillStyle = '#881337';
          c.beginPath();
          c.arc(14.7, -1.3, 0.55, 0, Math.PI * 2);
          c.arc(16.1, -1.3, 0.55, 0, Math.PI * 2);
          c.fill();
          // Rosy cheek & blinking eye
          c.fillStyle = 'rgba(244, 63, 94, 0.26)';
          c.beginPath();
          c.ellipse(12.2, -1.2, 1.4, 0.85, 0, 0, Math.PI * 2);
          c.fill();
          drawCuteEye(11.6, -3.5, 1.05, animalBlink);
        } else if (type === 'sheepdog') {
          // Energetic Border Collie sheepdog with joyful tail wag, bandana & happy tongue
          const wag = Math.sin(time * 13 + i) * 3.8;
          c.strokeStyle = '#1F2937';
          c.lineWidth = 2.8;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-10, -2);
          c.quadraticCurveTo(-16.5, -7.5 + wag * 0.45, -14.2, -11.5 + wag * 0.55);
          c.stroke();
          // White tail tip
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(-14.2, -11.5 + wag * 0.55, 1.5, 0, Math.PI * 2);
          c.fill();

          // Agile white-stocking legs
          c.strokeStyle = '#F8FAFC';
          c.lineWidth = 2.3;
          [
            [-7, -stride * 0.7],
            [-4, stride * 0.7],
            [5, stride * 0.7],
            [8, -stride * 0.7],
          ].forEach(([lx, sw]) => {
            c.beginPath();
            c.moveTo(lx, 2);
            c.lineTo(lx + sw * 2.8, 10.5);
            c.stroke();
          });

          // Black & white glossy Border Collie torso
          c.fillStyle = '#1F2937';
          c.strokeStyle = '#0F172A';
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(0, -1.5, 11.2, 5.9, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = 'rgba(255, 255, 255, 0.16)';
          c.beginPath();
          c.ellipse(-2, -4.5, 5.5, 1.4, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.ellipse(6, -0.5, 4.6, 4.6, 0, 0, Math.PI * 2);
          c.fill();
          // Red bandana with crisp white dot accent
          c.fillStyle = '#DC2626';
          c.beginPath();
          c.moveTo(5.5, -3.5);
          c.lineTo(10.2, -3.5);
          c.lineTo(8.1, 2.5);
          c.closePath();
          c.fill();
          c.fillStyle = '#FEF3C7';
          c.beginPath();
          c.arc(8, -1.2, 0.75, 0, Math.PI * 2);
          c.fill();

          // Collie head, perky ears, happy pink tongue & warm amber eye
          c.fillStyle = '#1F2937';
          c.beginPath();
          c.arc(10.5, -6.5, 5.1, 0, Math.PI * 2);
          c.fill();
          c.save();
          c.translate(8.4, -10.8);
          c.rotate(earTwitch);
          c.beginPath();
          c.moveTo(-2, 1);
          c.lineTo(-0.5, -2.8);
          c.lineTo(2, 0.8);
          c.closePath();
          c.fill();
          c.restore();
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.ellipse(14.5, -5.2, 3.3, 2.1, 0.1, 0, Math.PI * 2);
          c.fill();
          // Happy pink panting tongue
          c.fillStyle = '#FB7185';
          c.beginPath();
          c.ellipse(15.2, -3.2 + Math.abs(Math.sin(time * 9 + i)) * 0.6, 1.0, 1.4, 0.15, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#0F172A';
          c.beginPath();
          c.arc(17.3, -5.5, 1.15, 0, Math.PI * 2);
          c.fill();
          drawCuteEye(11.8, -7.2, 1.1, animalBlink, '#F59E0B');
        } else if (type === 'sheep') {
          // Fluffy shaded cream Merino pasture sheep with rosy cheeks & blinking eyes
          const grazing = Math.sin(phase * 1.3 + i) > 0.4;

          c.strokeStyle = '#3E362E';
          c.lineWidth = 2.2;
          c.lineCap = 'round';
          [
            [-7, -stride * 0.4],
            [-4, stride * 0.4],
            [5, stride * 0.4],
            [8, -stride * 0.4],
          ].forEach(([lx, sw]) => {
            c.beginPath();
            c.moveTo(lx, 3);
            c.lineTo(lx + sw * 2, 10.5);
            c.stroke();
          });

          // Textured layered warm ivory fleece silhouette
          const fleeceGrad = c.createRadialGradient(-1, -4, 2, 0, 1, 13);
          fleeceGrad.addColorStop(0, '#FFFDF9');
          fleeceGrad.addColorStop(0.7, '#F5EFE2');
          fleeceGrad.addColorStop(1, '#E2D6C1');
          c.fillStyle = fleeceGrad;
          const puffs: [number, number, number][] = [
            [-8, 0, 6.5],
            [-3, -3.6, 6.9],
            [3, -3.2, 6.7],
            [7.5, 0.2, 6.1],
            [2, 2.3, 6.6],
            [-4, 2.3, 6.5],
          ];
          puffs.forEach(([px, py, pr]) => {
            c.beginPath();
            c.arc(px, py, pr, 0, Math.PI * 2);
            c.fill();
          });
          c.strokeStyle = 'rgba(130, 116, 96, 0.42)';
          c.lineWidth = 1.05;
          puffs.forEach(([px, py, pr]) => {
            c.beginPath();
            c.arc(px, py, pr - 0.5, -0.5, 1.8);
            c.stroke();
          });

          // Tapered natural ovine head, pink-lined ear & gentle face
          c.save();
          c.translate(10, -2);
          c.rotate(grazing ? 0.52 : 0.1);
          c.fillStyle = '#EBE2D2';
          c.strokeStyle = '#6B5E4E';
          c.lineWidth = 1.1;
          c.beginPath();
          c.ellipse(4.5, 0.5, 5.5, 3.6, 0.25, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = '#FFFDF9';
          c.beginPath();
          c.arc(1.2, -2.7, 3, 0, Math.PI * 2);
          c.fill();
          c.save();
          c.translate(0.4, -0.5);
          c.rotate(-0.6 + earTwitch);
          c.fillStyle = '#C7B8A1';
          c.beginPath();
          c.ellipse(0, 0, 3.0, 1.5, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#FBCFE8';
          c.beginPath();
          c.ellipse(0.2, 0.1, 1.6, 0.65, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
          c.fillStyle = 'rgba(244, 114, 182, 0.34)';
          c.beginPath();
          c.ellipse(6.2, 1.0, 1.35, 0.8, 0, 0, Math.PI * 2);
          c.fill();
          drawCuteEye(4.8, -0.5, 1.05, animalBlink);
          c.fillStyle = '#292524';
          c.beginPath();
          c.arc(9.4, 1.4, 0.9, 0, Math.PI * 2);
          c.fill();
          c.restore();
        } else if (type === 'ducks') {
          // Spruced Swimming Pond Duck (snowy white Pekin & iridescent emerald Mallard) gliding with trailing wakes!
          const isMallard = i % 2 === 1;
          const bob = Math.sin(time * 4.2 + i * 1.7) * 1.5;
          const paddle = Math.sin(time * 9.5 + i * 1.9);
          c.translate(0, bob);

          // Trailing V-shaped water wake arcs behind the swimming duck!
          c.strokeStyle = 'rgba(255, 255, 255, 0.68)';
          c.lineWidth = 1.15;
          c.lineCap = 'round';
          const wakePulse = (time * 1.6 + i * 0.7) % 1;
          c.beginPath();
          c.moveTo(-8, 4.6);
          c.quadraticCurveTo(-15 - wakePulse * 5, 2.4 - wakePulse * 1.5, -20 - wakePulse * 6, 1.2 - wakePulse * 2);
          c.moveTo(-8, 5.4);
          c.quadraticCurveTo(-15 - wakePulse * 5, 7.6 + wakePulse * 1.5, -20 - wakePulse * 6, 8.8 + wakePulse * 2);
          c.stroke();

          // Soft water ripple ring hugging duck waterline
          c.strokeStyle = 'rgba(224, 242, 254, 0.72)';
          c.lineWidth = 1.05;
          c.beginPath();
          c.ellipse(0, 5.2, 11.2 + Math.sin(time * 3.8 + i) * 1.6, 3.1, 0, 0, Math.PI * 2);
          c.stroke();

          // Subtle orange webbed paddling glimpse below waterline
          c.fillStyle = 'rgba(249, 115, 22, 0.55)';
          c.beginPath();
          c.ellipse(-2 + paddle * 2.2, 5.8, 2.4, 1.1, 0.2, 0, Math.PI * 2);
          c.fill();

          // Multi-tone buoyant duck body
          const duckGrad = c.createLinearGradient(0, -4, 0, 6);
          if (isMallard) {
            duckGrad.addColorStop(0, '#BCAAA4');
            duckGrad.addColorStop(0.6, '#8D6E63');
            duckGrad.addColorStop(1, '#5D4037');
          } else {
            duckGrad.addColorStop(0, '#FFFFFF');
            duckGrad.addColorStop(0.75, '#FFFDF5');
            duckGrad.addColorStop(1, '#DCEBF7');
          }
          c.fillStyle = duckGrad;
          c.strokeStyle = isMallard ? '#4E342E' : '#94A3B8';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(-1, 1.4, 9.2, 5.3, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Tail flick
          c.fillStyle = isMallard ? '#3E2723' : '#F1F5F9';
          c.beginPath();
          c.moveTo(-8, 0.5);
          c.lineTo(-13, -2.8 + Math.sin(time * 6 + i) * 0.7);
          c.lineTo(-9.5, 3);
          c.closePath();
          c.fill();

          // Folded wing feather patch (iridescent royal-blue speculum on Mallard!)
          c.fillStyle = isMallard ? '#2563EB' : '#F8FAFC';
          c.strokeStyle = isMallard ? '#1E3A8A' : '#CBD5E1';
          c.lineWidth = 0.85;
          c.beginPath();
          c.ellipse(-1.4, 1.1, 5.4, 2.7, -0.1, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Graceful curved neck & white collar ring on Mallard
          c.fillStyle = isMallard ? '#15803D' : '#FFFDF8';
          c.beginPath();
          c.ellipse(5.8, -2.8, 3.5, 4.5, 0.15, 0, Math.PI * 2);
          c.fill();
          if (isMallard) {
            c.strokeStyle = '#FFFFFF';
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(3.6, -1.2);
            c.lineTo(8.3, -1.2);
            c.stroke();
          }

          // Sunlit duck head
          c.fillStyle = isMallard ? '#16A34A' : '#FFFFFF';
          c.strokeStyle = isMallard ? '#052E16' : '#94A3B8';
          c.lineWidth = 0.9;
          c.beginPath();
          c.arc(7.2, -6.2, 3.9, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Rosy cheek dot
          c.fillStyle = 'rgba(244, 114, 182, 0.36)';
          c.beginPath();
          c.ellipse(7.2, -5.0, 1.25, 0.7, 0, 0, Math.PI * 2);
          c.fill();

          // Classic flat orange-gold duck bill
          c.fillStyle = isMallard ? '#FACC15' : '#FB923C';
          c.strokeStyle = '#9A3412';
          c.lineWidth = 0.75;
          c.beginPath();
          c.ellipse(12.2, -5.6, 3.7, 1.65, 0.08, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Bright blinking eye with sparkle catchlight
          drawCuteEye(8.4, -7.0, 1.05, animalBlink);
        } else if (type === 'owls') {
          // Spruced Heart-Faced Barn Owl perching & fluttering gracefully!
          const wingFlutter = Math.sin(time * 2.6 + i * 2.1) > 0.72 ? Math.sin(time * 14) * 0.38 : 0;
          c.translate(0, -3 + Math.sin(time * 2.2 + i) * 1.3);

          // Talons
          c.strokeStyle = '#92400E';
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(-2.5, 6);
          c.lineTo(-2.5, 9.5);
          c.moveTo(2.5, 6);
          c.lineTo(2.5, 9.5);
          c.stroke();

          // Golden-tawny wings (gently spread during flutter!)
          const owlWingGrad = c.createLinearGradient(0, -6, 0, 7);
          owlWingGrad.addColorStop(0, '#D49A54');
          owlWingGrad.addColorStop(1, '#9E6327');
          c.fillStyle = owlWingGrad;
          c.strokeStyle = '#5C3A1E';
          c.lineWidth = 0.9;
          c.save();
          c.rotate(-wingFlutter);
          c.beginPath();
          c.ellipse(-6.5, 0.5, 3.7, 7.3, 0.25, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();
          c.save();
          c.rotate(wingFlutter);
          c.beginPath();
          c.ellipse(6.5, 0.5, 3.7, 7.3, -0.25, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();

          // Cream speckled belly & tawny back
          c.fillStyle = '#C88D4B';
          c.strokeStyle = '#5C3A1E';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(0, 0.5, 6.9, 7.9, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = '#FFFDF5';
          c.beginPath();
          c.ellipse(0.5, 1.5, 4.7, 5.9, 0, 0, Math.PI * 2);
          c.fill();
          // Tiny golden chest feather speckles
          c.fillStyle = 'rgba(180, 120, 56, 0.55)';
          [
            [-1.6, 0.2],
            [1.6, 0.4],
            [0, 2.2],
            [-1.5, 3.8],
            [1.7, 3.6],
          ].forEach(([sx, sy]) => {
            c.beginPath();
            c.arc(sx, sy, 0.65, 0, Math.PI * 2);
            c.fill();
          });

          // Iconic Barn Owl heart-shaped white facial disc
          c.fillStyle = '#FFFDF5';
          c.strokeStyle = '#9A632C';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(0, -3.5);
          c.bezierCurveTo(-6.8, -5.8, -6.5, -13.5, 0, -11);
          c.bezierCurveTo(6.5, -13.5, 6.8, -5.8, 0, -3.5);
          c.closePath();
          c.fill();
          c.stroke();

          // Soft rosy owl cheeks
          c.fillStyle = 'rgba(244, 114, 182, 0.28)';
          c.beginPath();
          c.ellipse(-3.2, -6.8, 1.1, 0.65, 0, 0, Math.PI * 2);
          c.ellipse(3.2, -6.8, 1.1, 0.65, 0, 0, Math.PI * 2);
          c.fill();

          // Watchful blinking owl eyes with bright catchlights
          drawCuteEye(-2.3, -8.6, 1.45, animalBlink);
          drawCuteEye(2.3, -8.6, 1.45, animalBlink);

          // Small curved golden beak
          c.fillStyle = '#EAB308';
          c.beginPath();
          c.moveTo(-1.1, -7.2);
          c.lineTo(1.1, -7.2);
          c.lineTo(0, -5);
          c.closePath();
          c.fill();
        } else if (type === 'bulls') {
          // Strong Rodeo Bull with curved ivory horns, muscular shoulder hump & gold nose ring!
          const bullPalettes = [
            { body: '#8B3A22', hump: '#6D2B18', face: '#FFF8EC', stroke: '#4A1D10' },
            { body: '#27272A', hump: '#18181B', face: '#3F3F46', stroke: '#09090B' },
            { body: '#A15424', hump: '#7C3D18', face: '#B96B35', stroke: '#4E230B' },
            { body: '#57534E', hump: '#44403C', face: '#E7E5E4', stroke: '#292524' },
          ];
          const bp = bullPalettes[i % bullPalettes.length];
          const pawLift = Math.sin(time * 4.5 + i * 2.1) > 0.7 ? -2.2 : 0;

          // Sturdy legs & hooves
          c.strokeStyle = bp.hump;
          c.lineWidth = 3.2;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-8, 4);
          c.lineTo(-8, 12);
          c.moveTo(-3.5, 4);
          c.lineTo(-3.5, 12);
          c.moveTo(4.5, 4);
          c.lineTo(4.5, 12);
          c.moveTo(8.5, 4);
          c.lineTo(9.2, 12 + pawLift);
          c.stroke();

          // Swishing bull tail
          const tailWag = Math.sin(time * 5 + i) * 3.2;
          c.strokeStyle = bp.hump;
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(-13.5, -1);
          c.quadraticCurveTo(-18, 2 + tailWag * 0.5, -17, 7 + tailWag);
          c.stroke();

          // Broad muscular torso + shoulder hump
          c.fillStyle = bp.body;
          c.strokeStyle = bp.stroke;
          c.lineWidth = 1.2;
          c.beginPath();
          c.ellipse(0, 0, 14.5, 8.6, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          c.fillStyle = bp.hump;
          c.beginPath();
          c.ellipse(6.5, -4.5, 7.6, 6.2, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();

          // Strong bull head & muzzle
          c.fillStyle = bp.face;
          c.strokeStyle = bp.stroke;
          c.lineWidth = 1.15;
          c.beginPath();
          c.roundRect(10, -8.5, 9.5, 9.5, 3.6);
          c.fill();
          c.stroke();

          // Sweeping curved ivory horns
          c.fillStyle = '#FEF3C7';
          c.strokeStyle = '#92400E';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(12.2, -7.8);
          c.quadraticCurveTo(9.5, -13.5, 14, -14.8);
          c.quadraticCurveTo(13, -11, 14.8, -8);
          c.closePath();
          c.fill();
          c.stroke();
          c.beginPath();
          c.moveTo(16.8, -7.8);
          c.quadraticCurveTo(21.5, -12.5, 22.8, -14.2);
          c.quadraticCurveTo(20, -10.5, 18.6, -8);
          c.closePath();
          c.fill();
          c.stroke();

          // Brass rodeo nose ring
          c.strokeStyle = '#F59E0B';
          c.lineWidth = 1.4;
          c.beginPath();
          c.arc(19.2, -0.5, 1.8, 0, Math.PI * 2);
          c.stroke();

          // Determined cute eye
          drawCuteEye(15.5, -4.5, 1.1, animalBlink);
        }

        // Dirty mud smudges when animal needs cleaning, or twinkling sparkles when freshly cleaned!
        if (!isClean) {
          const isSmall = type === 'chickens' || type === 'ducks' || type === 'owls';
          c.fillStyle = 'rgba(104, 65, 32, 0.72)';
          c.beginPath();
          c.ellipse(isSmall ? -2 : -5, isSmall ? 1.5 : 1, isSmall ? 2.6 : 4.6, isSmall ? 1.7 : 2.8, -0.25, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = 'rgba(128, 82, 42, 0.68)';
          c.beginPath();
          c.ellipse(isSmall ? 2.2 : 4.5, isSmall ? -0.5 : -2, isSmall ? 2.1 : 3.6, isSmall ? 1.4 : 2.3, 0.3, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = 'rgba(84, 52, 24, 0.74)';
          c.beginPath();
          c.arc(isSmall ? -0.5 : -1.5, isSmall ? 4.5 : 5.5, isSmall ? 1.3 : 2.1, 0, Math.PI * 2);
          c.arc(isSmall ? 3.2 : 6.5, isSmall ? 4.2 : 4.8, isSmall ? 1.1 : 1.8, 0, Math.PI * 2);
          c.fill();
        } else {
          const isSmall = type === 'chickens' || type === 'ducks' || type === 'owls';
          const starOffsets = isSmall
            ? [
                { x: -7, y: -10, ph: 0 },
                { x: 9, y: -12, ph: 2.1 },
              ]
            : [
                { x: -12, y: -12, ph: 0 },
                { x: 4, y: -16, ph: 1.8 },
                { x: 14, y: -7, ph: 3.4 },
              ];
          starOffsets.forEach((st) => {
            const pulse = 0.45 + 0.55 * Math.sin(time * 4.5 + i * 1.9 + st.ph);
            const r = (isSmall ? 2.8 : 3.6) * (0.72 + pulse * 0.45);
            c.save();
            c.translate(st.x, st.y);
            c.globalAlpha = 0.45 + pulse * 0.55;
            c.fillStyle = pulse > 0.7 ? '#FFFFFF' : '#FEF08A';
            c.beginPath();
            c.moveTo(0, -r);
            c.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
            c.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
            c.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
            c.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
            c.closePath();
            c.fill();
            c.restore();
          });
        }
        c.restore();
      }

      // Proud Heritage Rooster ("Sunny") keeping watch over the chicken yard!
      if (type === 'chickens' && pen.count > 0) {
        const rPhase = time * 0.65 + 1.1;
        const rCos = Math.cos(rPhase);
        const rFacing = rCos >= 0 ? 1 : -1;
        const rCrow = Math.sin(time * 0.9) > 0.82;
        const rStride = rCrow ? 0 : Math.sin(time * 5.8);
        const rx = rect.x + Math.max(46, rect.w * 0.74) + Math.sin(rPhase) * 10;
        const ry = rect.y + rect.h * 0.72;

        c.save();
        c.translate(rx, ry);
        c.fillStyle = 'rgba(38, 48, 28, 0.28)';
        c.beginPath();
        c.ellipse(0, 11, 13, 4, 0, 0, Math.PI * 2);
        c.fill();

        c.scale(rFacing, 1);

        // Tall golden-amber legs with tiny rooster spur
        const drawRoosterLeg = (lx: number, sw: number) => {
          c.strokeStyle = '#D99B26';
          c.lineWidth = 1.7;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(lx, 3);
          c.lineTo(lx - 1 + sw * 2.2, 7.5);
          c.lineTo(lx + sw * 3, 11.5);
          c.moveTo(lx + sw * 3, 11.5);
          c.lineTo(lx + 3.6 + sw * 3, 12);
          c.moveTo(lx + sw * 3, 11.5);
          c.lineTo(lx - 2.4 + sw * 3, 11.8);
          c.stroke();
        };
        drawRoosterLeg(-2.4, -rStride * 0.65);
        drawRoosterLeg(2.4, rStride * 0.65);

        c.save();
        c.rotate(rCrow ? -0.18 : 0);

        // Sweeping iridescent dark emerald-black sickle tail plumes
        [
          { color: '#113A2F', ang: -1.15, len: 17, w: 4.5, ox: -9, oy: -4 },
          { color: '#184E3E', ang: -0.82, len: 18, w: 4.6, ox: -10, oy: -5 },
          { color: '#0F2922', ang: -0.46, len: 15, w: 4.0, ox: -10, oy: -2 },
        ].forEach((tf) => {
          c.save();
          c.translate(tf.ox, tf.oy);
          c.rotate(tf.ang);
          c.fillStyle = tf.color;
          c.strokeStyle = 'rgba(10, 20, 16, 0.65)';
          c.lineWidth = 0.85;
          c.beginPath();
          c.ellipse(-tf.len * 0.45, 0, tf.len * 0.55, tf.w * 0.55, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();
        });

        // Rich mahogany rooster body & golden-chestnut hackle neck
        const rGrad = c.createLinearGradient(0, -13, 0, 7);
        rGrad.addColorStop(0, '#E8A534');
        rGrad.addColorStop(0.45, '#A63A1B');
        rGrad.addColorStop(1, '#5E1E0F');
        c.fillStyle = rGrad;
        c.strokeStyle = 'rgba(42, 20, 10, 0.72)';
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(4.5, -9.5);
        c.bezierCurveTo(-1, -7.8, -8.5, -7, -12, -3.8);
        c.bezierCurveTo(-12, 3, -6.5, 6.8, 2, 6.4);
        c.bezierCurveTo(9.5, 6, 12, 0.8, 10.5, -4.8);
        c.bezierCurveTo(10, -8.5, 9.2, -12, 7.2, -13.2);
        c.bezierCurveTo(5, -13.5, 4.6, -11.2, 4.5, -9.5);
        c.closePath();
        c.fill();
        c.stroke();

        // Folded russet wing
        c.fillStyle = '#8C2D14';
        c.beginPath();
        c.ellipse(-1.5, -0.5, 6.4, 3.6, -0.15, 0, Math.PI * 2);
        c.fill();

        // Proud Rooster head + tall crimson comb & wattle
        const rhx = 8.4;
        const rhy = -13.2;
        c.fillStyle = '#E8A534';
        c.strokeStyle = 'rgba(42, 20, 10, 0.65)';
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(rhx, rhy, 4.5, 3.6, 0.1, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Tall 4-point crimson rooster comb
        c.fillStyle = '#DC2626';
        c.beginPath();
        c.moveTo(rhx - 3.2, rhy - 2.6);
        c.quadraticCurveTo(rhx - 2.8, rhy - 8.2, rhx - 0.8, rhy - 5.2);
        c.quadraticCurveTo(rhx + 0.4, rhy - 9.2, rhx + 1.6, rhy - 5.4);
        c.quadraticCurveTo(rhx + 3.2, rhy - 8.4, rhx + 3.6, rhy - 2.6);
        c.closePath();
        c.fill();

        // Prominent red chin wattle
        c.fillStyle = '#DC2626';
        c.beginPath();
        c.ellipse(rhx + 2.4, rhy + 3.4, 1.6, 2.5, 0.12, 0, Math.PI * 2);
        c.fill();

        // Open crowing beak or proud closed beak
        c.fillStyle = '#EAB308';
        c.strokeStyle = '#784A0C';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(rhx + 3.8, rhy - 1.2);
        c.lineTo(rhx + 8.2, rhy + (rCrow ? -1.4 : 0.8));
        c.lineTo(rhx + 3.8, rhy + 1.2);
        c.closePath();
        c.fill();
        c.stroke();

        // Alert eye
        c.fillStyle = '#1C1917';
        c.beginPath();
        c.arc(rhx + 1.6, rhy - 0.8, 1.1, 0, Math.PI * 2);
        c.fill();

        c.restore();
        c.restore();
      }

      // Adorable animated baby animals hopping, trotting & ducklings swimming inside the pond!
      const penBabies = Array.isArray(pen.babies) ? pen.babies : [];
      if (penBabies.length > 0) {
        penBabies.forEach((baby, bi) => {
          const bPhase = time * (1.25 + (bi % 2) * 0.25) + bi * 2.15 + type.length * 0.7;
          const bCos = Math.cos(bPhase);
          let bFacing = bCos >= 0 ? 1 : -1;
          const bHop = type === 'ducks' ? Math.sin(time * 4.8 + bi * 1.4) * 1.1 : Math.abs(Math.sin(time * (4.4 + bi * 0.4) + bi)) * 3.2;
          const babyBlink = Math.sin(time * 2.1 + bi * 2.3) > 0.94;

          let bx: number;
          let by: number;
          if (type === 'ducks') {
            // Baby ducklings paddle in lively figure-8/oval loops inside the pond!
            const dSpeed = (bi % 2 === 0 ? 0.76 : -0.68);
            const dAng = time * dSpeed + bi * 1.9 + 0.8;
            bx = pondCx + Math.cos(dAng) * (pondRx * (0.44 + (bi % 2) * 0.14));
            by = pondCy + Math.sin(dAng) * (pondRy * 0.44) + bHop;
            bFacing = -Math.sin(dAng) * dSpeed >= 0 ? 1 : -1;
          } else {
            const bxSpread = (bi + 1) / (penBabies.length + 1);
            const babyStartX = rect.x + buildingClearance + 22;
            const babySpan = Math.max(60, rect.w - buildingClearance - 48);
            bx = Math.max(
              babyStartX,
              Math.min(
                rect.x + rect.w - 24,
                babyStartX + bxSpread * babySpan + Math.sin(bPhase) * Math.min(18, babySpan * 0.08)
              )
            );
            by = rect.y + rect.h * (0.79 + (bi % 2) * 0.05) - bHop;
          }

          c.save();
          c.translate(bx, by);

          // Tiny ground shadow stays on pasture (skipped for swimming ducklings)
          if (type !== 'ducks') {
            c.fillStyle = 'rgba(38, 48, 28, 0.24)';
            c.beginPath();
            c.ellipse(0, 7 + bHop, 7, 2.2, 0, 0, Math.PI * 2);
            c.fill();
          }

          c.scale(bFacing, 1);

          if (type === 'chickens') {
            // Fluffy golden-yellow baby chick with tiny wing & rosy cheek!
            c.strokeStyle = '#EA580C';
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(-1.5, 4);
            c.lineTo(-1.5, 7);
            c.moveTo(1.5, 4);
            c.lineTo(1.5, 7);
            c.stroke();

            c.fillStyle = '#FDE047';
            c.strokeStyle = '#CA8A04';
            c.lineWidth = 0.9;
            c.beginPath();
            c.arc(0, 0.5, 5.2, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.fillStyle = '#FEF08A';
            c.beginPath();
            c.arc(3.4, -3.6, 3.8, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.fillStyle = 'rgba(244, 114, 182, 0.38)';
            c.beginPath();
            c.ellipse(4.4, -2.9, 1.1, 0.6, 0, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#F97316';
            c.beginPath();
            c.moveTo(6.6, -4.4);
            c.lineTo(9.4, -3.2);
            c.lineTo(6.6, -2.2);
            c.closePath();
            c.fill();
            drawCuteEye(4.8, -4.2, 0.95, babyBlink);
          } else if (type === 'cows') {
            c.strokeStyle = '#44403C';
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(-5, 3);
            c.lineTo(-5, 8);
            c.moveTo(4, 3);
            c.lineTo(4, 8);
            c.stroke();

            c.fillStyle = '#FFFDF9';
            c.strokeStyle = '#44403C';
            c.lineWidth = 1;
            c.beginPath();
            c.ellipse(0, 0, 8.2, 5.4, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#292524';
            c.beginPath();
            c.arc(-2.5, -1, 2.7, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#FFFDF9';
            c.beginPath();
            c.ellipse(8.2, -3.2, 4.6, 4, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#292524';
            c.beginPath();
            c.ellipse(5.5, -6.2, 3.2, 1.4, -0.5, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FBCFE8';
            c.beginPath();
            c.ellipse(11.2, -2, 2.5, 2, 0, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(9.4, -4.2, 1.0, babyBlink);
          } else if (type === 'goats') {
            c.strokeStyle = '#785A3A';
            c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(-4, 2.5);
            c.lineTo(-4.5, 8);
            c.moveTo(3.5, 2.5);
            c.lineTo(4, 8);
            c.stroke();

            c.fillStyle = '#FAF3E6';
            c.strokeStyle = '#785A3A';
            c.lineWidth = 0.95;
            c.beginPath();
            c.ellipse(0, 0, 7, 4.6, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#D4A373';
            c.beginPath();
            c.arc(-2, -0.5, 2.4, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#FAF3E6';
            c.beginPath();
            c.ellipse(7.2, -3.5, 4, 3.4, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#C89666';
            c.beginPath();
            c.ellipse(4.8, -5.8, 3, 1.3, -0.55, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = 'rgba(244, 114, 182, 0.34)';
            c.beginPath();
            c.ellipse(8.8, -2.7, 1.1, 0.65, 0, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(8.6, -4.2, 0.95, babyBlink);
          } else if (type === 'sheep') {
            c.strokeStyle = '#44403C';
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(-4, 3);
            c.lineTo(-4, 8);
            c.moveTo(3.5, 3);
            c.lineTo(3.5, 8);
            c.stroke();

            c.fillStyle = '#FFFDF9';
            c.strokeStyle = '#B8ADA0';
            c.lineWidth = 0.9;
            [
              [-3.5, 0, 4.4],
              [1.2, -1.2, 4.8],
              [4.2, 0.6, 4],
            ].forEach(([px, py, pr]) => {
              c.beginPath();
              c.arc(px, py, pr, 0, Math.PI * 2);
              c.fill();
              c.stroke();
            });
            c.fillStyle = '#44403C';
            c.beginPath();
            c.ellipse(8, -2.5, 3.8, 3, 0, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFDF9';
            c.beginPath();
            c.arc(6.8, -5.2, 2.2, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFFFF';
            c.beginPath();
            c.arc(9, -3.2, 0.95, 0, Math.PI * 2);
            c.fill();
          } else if (type === 'horses') {
            c.strokeStyle = '#6B2F08';
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(-5, 1.5);
            c.lineTo(-5.5, 9);
            c.moveTo(4.5, 1.5);
            c.lineTo(5, 9);
            c.stroke();

            c.fillStyle = '#C9702B';
            c.strokeStyle = '#6B2F08';
            c.lineWidth = 0.95;
            c.beginPath();
            c.ellipse(0, -0.8, 7.8, 4.6, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.beginPath();
            c.moveTo(4, -2);
            c.lineTo(8.5, -7.8);
            c.lineTo(12.2, -5);
            c.lineTo(7.5, 0);
            c.closePath();
            c.fill();
            c.stroke();
            c.fillStyle = '#FFFBEB';
            c.beginPath();
            c.ellipse(10.8, -6.5, 1.3, 2, 0.4, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(9.8, -6.4, 0.95, babyBlink);
          } else if (type === 'pigs') {
            c.strokeStyle = '#BE185D';
            c.lineWidth = 1.4;
            c.beginPath();
            c.moveTo(-4, 3);
            c.lineTo(-4, 7.5);
            c.moveTo(3.5, 3);
            c.lineTo(3.5, 7.5);
            c.stroke();

            c.fillStyle = '#FBCFE8';
            c.strokeStyle = '#BE185D';
            c.lineWidth = 0.95;
            c.beginPath();
            c.ellipse(0, 0.5, 7.4, 4.8, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.beginPath();
            c.arc(7.2, -1.4, 4, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#F472B6';
            c.beginPath();
            c.ellipse(11, -0.8, 2, 1.6, 0, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(8.4, -2.2, 0.95, babyBlink);
          } else if (type === 'sheepdog') {
            c.strokeStyle = '#FFFDF9';
            c.lineWidth = 1.8;
            c.beginPath();
            c.moveTo(-4, 3);
            c.lineTo(-4, 7.8);
            c.moveTo(3.8, 3);
            c.lineTo(3.8, 7.8);
            c.stroke();

            c.strokeStyle = '#1E293B';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-6.5, 0);
            c.lineTo(-10.5, -3.5 + Math.sin(time * 10 + bi) * 2);
            c.stroke();

            c.fillStyle = '#1E293B';
            c.beginPath();
            c.ellipse(0, 0.5, 7, 4.4, 0, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFDF9';
            c.beginPath();
            c.ellipse(4.8, 0.5, 3, 3.6, 0, 0, Math.PI * 2);
            c.fill();

            c.fillStyle = '#1E293B';
            c.beginPath();
            c.arc(7.2, -2.8, 4.1, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#FFFDF9';
            c.beginPath();
            c.ellipse(9.6, -2, 2.2, 1.8, 0, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(8.5, -3.8, 0.9, babyBlink, '#F59E0B');
          } else if (type === 'ducks') {
            // Fuzzy golden-yellow baby duckling swimming in the pond with tiny water wake!
            c.strokeStyle = 'rgba(255, 255, 255, 0.66)';
            c.lineWidth = 0.95;
            c.beginPath();
            c.ellipse(0, 3.6, 7.2 + Math.sin(time * 4.5 + bi) * 1.1, 2.1, 0, 0, Math.PI * 2);
            c.stroke();
            c.beginPath();
            c.moveTo(-5.5, 3.4);
            c.lineTo(-11, 1.6);
            c.moveTo(-5.5, 4.0);
            c.lineTo(-11, 5.8);
            c.stroke();

            c.fillStyle = '#FDE047';
            c.strokeStyle = '#CA8A04';
            c.lineWidth = 0.85;
            c.beginPath();
            c.ellipse(0, 1, 5.6, 3.6, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.beginPath();
            c.arc(4.2, -2.5, 3.3, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = 'rgba(244, 114, 182, 0.36)';
            c.beginPath();
            c.ellipse(4.5, -1.6, 1.0, 0.55, 0, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#F97316';
            c.beginPath();
            c.ellipse(8.1, -2.2, 2.3, 1.15, 0, 0, Math.PI * 2);
            c.fill();
            drawCuteEye(5.1, -3.2, 0.9, babyBlink);
          } else if (type === 'owls') {
            c.fillStyle = '#FEF3C7';
            c.strokeStyle = '#92400E';
            c.lineWidth = 0.85;
            c.beginPath();
            c.ellipse(0, 0.5, 4.8, 5.2, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.fillStyle = '#FFFDF5';
            c.beginPath();
            c.arc(0, -3.8, 3.8, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            drawCuteEye(-1.4, -4, 1.05, babyBlink);
            drawCuteEye(1.4, -4, 1.05, babyBlink);
            c.fillStyle = '#EAB308';
            c.beginPath();
            c.moveTo(-0.8, -2.8);
            c.lineTo(0.8, -2.8);
            c.lineTo(0, -1.5);
            c.closePath();
            c.fill();
          } else if (type === 'bulls') {
            // Sturdy baby bull calf with tiny budding cream horns!
            c.strokeStyle = '#5C2412';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-4.5, 2.5);
            c.lineTo(-4.5, 8);
            c.moveTo(4.2, 2.5);
            c.lineTo(4.2, 8);
            c.stroke();

            c.fillStyle = bi % 2 === 0 ? '#8B3A22' : '#3F3F46';
            c.strokeStyle = '#29150B';
            c.lineWidth = 0.9;
            c.beginPath();
            c.ellipse(0, 0, 7.6, 4.8, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();

            c.fillStyle = bi % 2 === 0 ? '#FFF8EC' : '#52525B';
            c.beginPath();
            c.roundRect(5.2, -4.8, 5.4, 5.2, 2);
            c.fill();
            c.stroke();

            // Tiny budding cream horns
            c.strokeStyle = '#FEF3C7';
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(6.4, -4.6);
            c.lineTo(5.6, -7);
            c.moveTo(9.2, -4.6);
            c.lineTo(10.2, -7);
            c.stroke();
            drawCuteEye(8.2, -2.6, 0.95, babyBlink);
          }

          c.restore();
        });
      }

      // Restore pen interior clip before drawing foreground bottom wooden fence, header & status labels
      c.restore();

      // Foreground Bottom Wooden Post-and-Rail Fence + Front Pasture Gate (encloses animals inside the pen!)
      c.fillStyle = woodFill;
      c.strokeStyle = woodDark;
      c.lineWidth = hovered || tutorialHighlight ? 1.5 : 0.9;
      c.fillRect(rect.x + 1, rect.y + rect.h - 6.8, rect.w - 2, 2.4);
      c.strokeRect(rect.x + 1, rect.y + rect.h - 6.8, rect.w - 2, 2.4);
      c.fillRect(rect.x + 1, rect.y + rect.h - 3.2, rect.w - 2, 2.6);
      c.strokeRect(rect.x + 1, rect.y + rect.h - 3.2, rect.w - 2, 2.6);

      // Cute center wooden pasture gate cross-brace on bottom fence
      const gateW = Math.min(28, rect.w * 0.18);
      const gateX = rect.x + rect.w * 0.5 - gateW / 2;
      c.strokeStyle = woodDark;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(gateX, rect.y + rect.h - 6.5);
      c.lineTo(gateX + gateW, rect.y + rect.h - 1.2);
      c.stroke();

      for (let i = 0; i <= topPostCount; i++) {
        const px = rect.x + 2.5 + ((rect.w - 5) / topPostCount) * i;
        drawWoodPost(px, rect.y + rect.h - 10, 11.2, true);
      }

      // Status indicator badge cleanly inside top-right corner of pen
      const unmilkedCows = type === 'cows' ? getUnmilkedCowIndices(pen).length : 0;
      const unmilkedGoats = type === 'goats' ? getUnmilkedGoatIndices(pen).length : 0;
      const unshornSheep = type === 'sheep' ? getUnshornSheepIndices(pen).length : 0;
      const ungroomedHorses = type === 'horses' ? getUngroomedHorseIndices(pen).length : 0;
      const horseManurePiles = type === 'horses' ? pen.manurePilesToday ?? 0 : 0;
      const unbristledPigs = type === 'pigs' ? getUnbristledPigIndices(pen).length : 0;
      const unplayedDogs = type === 'sheepdog' ? getUnplayedSheepdogIndices(pen).length : 0;
      const uncollectedDucks = type === 'ducks' ? getUncollectedDuckIndices(pen).length : 0;
      const unpatrolledOwls = type === 'owls' ? getUnpatrolledOwlIndices(pen).length : 0;

      const labelText =
        type === 'chickens'
          ? pen.readyProduce > 0
            ? `${pen.readyProduce} Eggs!`
            : 'Hen House'
          : type === 'ducks'
          ? uncollectedDucks > 0
            ? `Duck Eggs (${uncollectedDucks}!)`
            : 'Duck Pond'
          : type === 'owls'
          ? unpatrolledOwls > 0
            ? `Barn Patrol (${unpatrolledOwls}!)`
            : 'Guarding Barns'
          : type === 'cows'
          ? unmilkedCows > 0
            ? `Milk ${unmilkedCows}!`
            : 'Dairy Barn'
          : type === 'goats'
          ? unmilkedGoats > 0
            ? `Milk ${unmilkedGoats}!`
            : 'Goat Barn'
          : type === 'pigs'
          ? unbristledPigs > 0
            ? `Bristles (${unbristledPigs}!)`
            : 'Brush Bench'
          : type === 'sheep'
          ? unshornSheep > 0
            ? `Shear ${unshornSheep}!`
            : 'Wool Barn'
          : type === 'sheepdog'
          ? unplayedDogs > 0
            ? 'Play & Herd!'
            : 'Guarding'
          : type === 'bulls'
          ? 'Bull Riding!'
          : horseManurePiles > 0
          ? `Manure (${horseManurePiles}) & Groom`
          : ungroomedHorses > 0
          ? `Groom (${ungroomedHorses}!)`
          : 'Play with Horses';

      const hasAction =
        (type === 'chickens' && pen.readyProduce > 0) ||
        uncollectedDucks > 0 ||
        unpatrolledOwls > 0 ||
        unmilkedCows > 0 ||
        unmilkedGoats > 0 ||
        unshornSheep > 0 ||
        ungroomedHorses > 0 ||
        horseManurePiles > 0 ||
        unbristledPigs > 0 ||
        unplayedDogs > 0 ||
        type === 'bulls';

      const badgeBg = hasAction
        ? type === 'cows' || type === 'goats' || type === 'ducks'
          ? '#DBEAFE'
          : type === 'sheep'
          ? '#EDE9FE'
          : type === 'pigs'
          ? '#FCE7F3'
          : type === 'bulls'
          ? '#FFEDD5'
          : '#FEF3C7'
        : '#E7F3E4';
      const badgeText = hasAction
        ? type === 'cows' || type === 'goats' || type === 'ducks'
          ? '#1D4ED8'
          : type === 'sheep'
          ? '#6D28D9'
          : type === 'pigs'
          ? '#BE185D'
          : type === 'bulls'
          ? '#9A3412'
          : '#92400E'
        : '#263A1F';

      c.font = '700 10px "Plus Jakarta Sans", sans-serif';
      const tw = c.measureText(labelText).width + 10;
      const bx = rect.x + rect.w - tw - 6;
      const by = rect.y + 8;
      c.fillStyle = badgeBg;
      roundRect(c, bx, by, tw, 19, 5);
      c.fill();
      c.fillStyle = badgeText;
      c.textAlign = 'center';
      c.fillText(labelText, bx + tw / 2, by + 13);

      // Cute rose baby badge cleanly below the top-right status tag when babies are playing in this pen
      if (penBabies.length > 0) {
        const babyTag = `♥ ${penBabies.length} ${penBabies.length === 1 ? 'Baby' : 'Babies'}`;
        c.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
        const btw = c.measureText(babyTag).width + 10;
        const btx = rect.x + rect.w - btw - 6;
        const bty = by + 22;
        c.fillStyle = '#FFE4E6';
        roundRect(c, btx, bty, btw, 16, 4);
        c.fill();
        c.fillStyle = '#BE123C';
        c.textAlign = 'center';
        c.fillText(babyTag, btx + btw / 2, bty + 11);
      }

      // Pen name top-left with dynamic max capacity & building upgrade stars
      c.fillStyle = 'rgba(43, 36, 26, 0.88)';
      c.font = '700 10px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'left';
      const maxCap = getPenMaxCount(type, pen);
      const tierStars = tier > 0 ? ` ${'★'.repeat(tier)}` : '';
      const titleMap: Record<AnimalType, string> = {
        chickens: `Hens (${pen.count}/${maxCap})${tierStars}`,
        ducks: `Ducks (${pen.count}/${maxCap})${tierStars}`,
        cows: `Cows (${pen.count}/${maxCap})${tierStars}`,
        goats: `Goats (${pen.count}/${maxCap})${tierStars}`,
        pigs: `Pigs (${pen.count}/${maxCap})${tierStars}`,
        sheep: `Sheep (${pen.count}/${maxCap})${tierStars}`,
        horses: `Horses (${pen.count}/${maxCap})${tierStars}`,
        bulls: `Bulls (${pen.count}/${maxCap})${tierStars}`,
        sheepdog: `Sheepdog (${pen.count}/${maxCap})${tierStars}`,
        owls: `Barn Owls (${pen.count}/${maxCap})${tierStars}`,
      };
      c.fillText(titleMap[type], rect.x + 8, rect.y + 19);

      // Pen Average Health Bar + Ill Care Hut alert right beneath the pen title
      if (pen.count > 0) {
        const avgHp = getPenAverageHealth(pen);
        const illCount = getIllIndices(pen).length;
        const barX = rect.x + 8;
        const barY = rect.y + 23;
        const barW = Math.min(72, Math.max(46, rect.w * 0.28));
        const barH = 5.5;

        c.fillStyle = 'rgba(43, 36, 26, 0.28)';
        roundRect(c, barX, barY, barW, barH, 3);
        c.fill();

        c.fillStyle =
          illCount > 0 || avgHp <= 40
            ? '#DC2626'
            : avgHp < 75
            ? '#D97706'
            : '#16A34A';
        roundRect(c, barX, barY, Math.max(4, (barW * avgHp) / 100), barH, 3);
        c.fill();

        c.font = '700 9px "Plus Jakarta Sans", sans-serif';
        c.textAlign = 'left';
        c.fillStyle = illCount > 0 ? '#991B1B' : '#263A1F';
        c.fillText(
          illCount > 0 ? `Care Hut (${illCount})` : `HP ${avgHp}%`,
          barX + barW + 5,
          barY + 5.5
        );
      }
    };

    const renderFrame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTs = ts;
      elapsed += dt;

      const s = stateRef.current;
      const layout = layoutRef.current;
      if (!layout) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const seasonStyle = SEASON_INFO[s.season];
      const dayPhaseInfo = getFarmDayPhase(s.dayStartedAt, Date.now());
      const phase = dayPhaseInfo.phase;
      const lanternsLit = phase === 'night' || s.nightTuckInDayKey === getDayKey(s);

      // 1. Sky gradient (Morning crisp sunrise -> Afternoon warm golden amber -> Night cozy starry twilight)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, layout.horizonY + 24);
      if (phase === 'night') {
        skyGrad.addColorStop(0, s.weather === 'Rainy' ? '#1A2438' : '#162040');
        skyGrad.addColorStop(1, s.weather === 'Rainy' ? '#334155' : '#3B3F72');
      } else if (phase === 'afternoon') {
        skyGrad.addColorStop(0, s.weather === 'Rainy' ? '#647F99' : '#5EA4DC');
        skyGrad.addColorStop(1, s.weather === 'Rainy' ? '#B4C3CE' : '#FBE0A8');
      } else {
        skyGrad.addColorStop(0, s.weather === 'Rainy' ? '#6D8DA6' : seasonStyle.skyTop);
        skyGrad.addColorStop(1, s.weather === 'Rainy' ? '#B8C9D4' : seasonStyle.skyBottom);
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, layout.width, layout.horizonY + 28);

      // Twinkling night stars
      if (phase === 'night' && s.weather !== 'Rainy') {
        for (let st = 0; st < 26; st++) {
          const sx = ((st * 173 + 37) % 970) / 970 * layout.width;
          const sy = 8 + (((st * 97 + 19) % 100) / 100) * Math.max(24, layout.horizonY * 0.72);
          const twinkle = 0.45 + 0.55 * Math.sin(elapsed * (1.8 + (st % 4) * 0.5) + st * 1.7);
          ctx.fillStyle = `rgba(255, 250, 224, ${twinkle.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, st % 5 === 0 ? 1.8 : 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun (Morning / Afternoon) or Crescent Moon (Night)
      if (s.weather !== 'Rainy') {
        if (phase === 'night') {
          const moonX = layout.width * 0.78;
          const moonY = layout.horizonY * 0.36;
          const moonGlow = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 44);
          moonGlow.addColorStop(0, 'rgba(254, 249, 195, 0.42)');
          moonGlow.addColorStop(1, 'rgba(254, 249, 195, 0)');
          ctx.fillStyle = moonGlow;
          ctx.beginPath();
          ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath();
          ctx.arc(moonX, moonY, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#202B52';
          ctx.beginPath();
          ctx.arc(moonX + 5.5, moonY - 3, 12.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const sunX = phase === 'afternoon' ? layout.width * 0.72 : layout.width * 0.16;
          const sunY = phase === 'afternoon' ? layout.horizonY * 0.38 : layout.horizonY * 0.44;
          const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 58);
          sunGlow.addColorStop(
            0,
            phase === 'afternoon' ? 'rgba(253, 186, 116, 0.92)' : 'rgba(254, 240, 138, 0.95)'
          );
          sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = sunGlow;
          ctx.beginPath();
          ctx.arc(sunX, sunY, 58, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = phase === 'afternoon' ? '#FBBF24' : '#FDE047';
          ctx.beginPath();
          ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting clouds
      ctx.fillStyle =
        phase === 'night'
          ? 'rgba(148, 163, 198, 0.28)'
          : s.weather === 'Rainy'
          ? 'rgba(203, 213, 225, 0.78)'
          : phase === 'afternoon'
          ? 'rgba(255, 244, 226, 0.84)'
          : 'rgba(255, 253, 245, 0.82)';
      for (let i = 0; i < 4; i++) {
        const cx = ((elapsed * (8 + i * 3) + i * 290) % (layout.width + 180)) - 90;
        const cy = 28 + (i % 2) * 26;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 38, 14, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 22, cy - 6, 26, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 22, cy - 3, 22, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Distant rolling hills & windmill
      ctx.fillStyle = s.season === 'Winter' ? '#C7D6DF' : s.season === 'Autumn' ? '#A7A652' : '#79AF5C';
      ctx.beginPath();
      ctx.moveTo(0, layout.horizonY + 12);
      ctx.quadraticCurveTo(layout.width * 0.25, layout.horizonY - 34, layout.width * 0.55, layout.horizonY + 4);
      ctx.quadraticCurveTo(layout.width * 0.82, layout.horizonY - 26, layout.width, layout.horizonY + 6);
      ctx.lineTo(layout.width, layout.height);
      ctx.lineTo(0, layout.height);
      ctx.closePath();
      ctx.fill();

      // Spinning windmill on left hill
      const wmX = layout.width * 0.29;
      const wmY = layout.horizonY - 10;
      ctx.strokeStyle = '#6B4F3B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wmX - 7, wmY + 16);
      ctx.lineTo(wmX - 2, wmY - 20);
      ctx.lineTo(wmX + 2, wmY - 20);
      ctx.lineTo(wmX + 7, wmY + 16);
      ctx.stroke();
      ctx.save();
      ctx.translate(wmX, wmY - 20);
      ctx.rotate(elapsed * (s.weather === 'Warm Breeze' ? 1.8 : 0.85));
      ctx.strokeStyle = '#FBF7EE';
      ctx.lineWidth = 2.4;
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -16);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Main meadow ground
      const groundGrad = ctx.createLinearGradient(0, layout.horizonY, 0, layout.height);
      groundGrad.addColorStop(0, seasonStyle.meadowLight);
      groundGrad.addColorStop(1, seasonStyle.meadowColor);
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, layout.horizonY + 6, layout.width, layout.height - layout.horizonY);

      const mode = viewModeRef.current;

      // 4. Red Timber Barn & Silo perched cleanly on the upper-right hillside
      const b = layout.barnBox;
      ctx.save();
      const siloX = b.x + b.w - 26;
      ctx.fillStyle = '#D6D3CE';
      ctx.strokeStyle = '#78716C';
      ctx.lineWidth = 1.5;
      roundRect(ctx, siloX, b.y + 6, 22, b.h - 6, 7);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(siloX + 11, b.y + 10, 11, Math.PI, 0);
      ctx.fillStyle = '#A8A29E';
      ctx.fill();
      ctx.stroke();

      const mainW = b.w - 30;
      ctx.fillStyle = '#B83B2E';
      ctx.strokeStyle = '#6E1D15';
      ctx.lineWidth = 1.8;
      ctx.fillRect(b.x + 5, b.y + b.h * 0.42, mainW, b.h * 0.58);
      ctx.strokeRect(b.x + 5, b.y + b.h * 0.42, mainW, b.h * 0.58);

      ctx.fillStyle = '#573B2D';
      ctx.beginPath();
      ctx.moveTo(b.x, b.y + b.h * 0.44);
      ctx.lineTo(b.x + 5 + mainW * 0.2, b.y + b.h * 0.16);
      ctx.lineTo(b.x + 5 + mainW * 0.5, b.y + 2);
      ctx.lineTo(b.x + 5 + mainW * 0.8, b.y + b.h * 0.16);
      ctx.lineTo(b.x + mainW + 10, b.y + b.h * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FBF7EE';
      ctx.lineWidth = 2;
      ctx.stroke();

      const doorW = mainW * 0.36;
      const doorH = b.h * 0.36;
      const doorX = b.x + 5 + (mainW - doorW) / 2;
      const doorY = b.y + b.h - doorH;
      ctx.fillStyle = '#8F261C';
      ctx.fillRect(doorX, doorY, doorW, doorH);
      ctx.strokeStyle = '#FBF7EE';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(doorX, doorY, doorW, doorH);
      ctx.beginPath();
      ctx.moveTo(doorX, doorY);
      ctx.lineTo(doorX + doorW, doorY + doorH);
      ctx.moveTo(doorX + doorW, doorY);
      ctx.lineTo(doorX, doorY + doorH);
      ctx.stroke();

      // Hayloft window & warm glowing barn lanterns at night or after Tuck-In chore
      const loftW = mainW * 0.22;
      const loftH = b.h * 0.16;
      const loftX = b.x + 5 + (mainW - loftW) / 2;
      const loftY = b.y + b.h * 0.24;
      if (lanternsLit) {
        const lanternGlow = ctx.createRadialGradient(
          loftX + loftW / 2,
          loftY + loftH / 2,
          2,
          loftX + loftW / 2,
          loftY + loftH / 2,
          24
        );
        lanternGlow.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
        lanternGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = lanternGlow;
        ctx.beginPath();
        ctx.arc(loftX + loftW / 2, loftY + loftH / 2, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lanternsLit ? '#FDE047' : '#3E271E';
      ctx.fillRect(loftX, loftY, loftW, loftH);
      ctx.strokeStyle = '#FBF7EE';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(loftX, loftY, loftW, loftH);

      if (lanternsLit) {
        // Warm doorway lantern orb
        const lampX = doorX + doorW / 2;
        const lampY = doorY - 4;
        const pulse = 0.75 + 0.25 * Math.sin(elapsed * 3.2);
        const lampGlow = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, 16);
        lampGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(2)})`);
        lampGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lampGlow;
        ctx.beginPath();
        ctx.arc(lampX, lampY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(lampX, lampY, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Watchful Barn Owl perched on the main hillside red barn peak when Barn Owls are unlocked!
      if (s.animals.owls?.unlocked && s.animals.owls.count > 0) {
        const ox = b.x + 5 + mainW * 0.5;
        const oy = b.y + 2;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.fillStyle = '#C88D4B';
        ctx.strokeStyle = '#4A2C16';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(0, -4.5, 4.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(0, -9, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1C1917';
        ctx.beginPath();
        ctx.arc(-1.3, -9.2, 0.95, 0, Math.PI * 2);
        ctx.arc(1.3, -9.2, 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EAB308';
        ctx.beginPath();
        ctx.moveTo(-0.8, -8);
        ctx.lineTo(0.8, -8);
        ctx.lineTo(0, -6.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      if (mode === 'fields') {
        // Dedicated Expandable Cropland Fields Layout (grows in neat rows going downward)
        layout.fieldBoxes.forEach((box, idx) => {
          ctx.fillStyle = s.season === 'Winter' ? 'rgba(182, 200, 202, 0.45)' : 'rgba(92, 64, 42, 0.14)';
          roundRect(ctx, box.x, box.y, box.w, box.h, 16);
          ctx.fill();
          ctx.strokeStyle = '#855A37';
          ctx.lineWidth = 2.6;
          roundRect(ctx, box.x, box.y, box.w, box.h, 16);
          ctx.stroke();

          // Clean wooden field number tag perched along the top border of each field
          const fieldLabel = `Field ${idx + 1}`;
          ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
          const tagW = ctx.measureText(fieldLabel).width + 14;
          const tagX = box.x + 10;
          const tagY = box.y - 12;
          ctx.fillStyle = '#FBF7EE';
          ctx.strokeStyle = '#855A37';
          ctx.lineWidth = 1.4;
          roundRect(ctx, tagX, tagY, tagW, 17, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#4A3623';
          ctx.textAlign = 'center';
          ctx.fillText(fieldLabel, tagX + tagW / 2, tagY + 12);
        });

        for (let i = 0; i < s.plots.length; i++) {
          if (layout.plots[i]) {
            drawPlot(ctx, s.plots[i], layout.plots[i], s, elapsed);
          }
        }

        // Drip Irrigation Sprinklers visuals when unlocked (each row across all 3 fields)
        if (s.machinery.sprinklers && layout.plots.length >= FIELD_ROWS * FIELD_COLS) {
          const totalRows = Math.floor(layout.plots.length / FIELD_COLS);
          for (let r = 0; r < totalRows; r++) {
            const p = layout.plots[r * FIELD_COLS];
            if (!p) continue;
            ctx.fillStyle = '#0284C7';
            ctx.beginPath();
            ctx.arc(p.x - 5, p.y + p.h / 2, 3.5, 0, Math.PI * 2);
            ctx.fill();
            const shimmer = 0.25 + 0.25 * Math.sin(elapsed * 3.5 + r);
            ctx.strokeStyle = `rgba(56, 189, 248, ${shimmer})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(p.x - 5, p.y + p.h / 2, 7.5, -0.7, 0.7);
            ctx.stroke();
          }
        }

        // Parked Row / Field Tractor on the meadow path above Field 1 when owned
        if (s.machinery.tractor && layout.fieldBoxes.length > 0) {
          const tractorTier = s.machineryTiers?.tractor ?? 1;
          const isFieldTractor = tractorTier >= 2;
          const tx = Math.min(layout.barnBox.x - 54, Math.max(46, layout.fieldBoxes[0].x + 34));
          const ty = Math.max(24, layout.horizonY - 4);
          const idleBob = Math.sin(elapsed * 5.5) * 0.45;
          ctx.save();
          ctx.translate(tx, ty + idleBob);
          // Ground shadow
          ctx.fillStyle = 'rgba(28, 25, 23, 0.22)';
          ctx.beginPath();
          ctx.ellipse(0, 11, isFieldTractor ? 25 : 19, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();
          // Stage 2 Field Tractor rear cultivator hitch
          if (isFieldTractor) {
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-16, 4);
            ctx.lineTo(-27, 4);
            ctx.moveTo(-27, -2);
            ctx.lineTo(-27, 9);
            ctx.stroke();
            ctx.fillStyle = '#64748B';
            ctx.fillRect(-30, -3, 5, 13);
          }
          // Exhaust pipe + puff
          ctx.fillStyle = '#334155';
          ctx.fillRect(10, -17, 3, 9);
          // Tractor body (Rich green with gold stripe for Stage 2 Field Tractor, classic red for Stage 1)
          ctx.fillStyle = isFieldTractor ? '#15803D' : '#DC2626';
          ctx.strokeStyle = isFieldTractor ? '#052E16' : '#7F1D1D';
          ctx.lineWidth = 1.1;
          roundRect(ctx, -17, -10, 32, 17, 4);
          ctx.fill();
          ctx.stroke();
          if (isFieldTractor) {
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(-15, -3, 28, 2.5);
          }
          // Cab roof & window
          ctx.fillStyle = '#FBF7EE';
          ctx.strokeStyle = '#4A3623';
          ctx.lineWidth = 1;
          roundRect(ctx, -13, -20, 15, 11, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(-10.5, -17.8, 10, 6.5);
          // Rear & front wheels
          ctx.fillStyle = '#1C1917';
          ctx.beginPath();
          ctx.arc(-9, 8, 7.8, 0, Math.PI * 2);
          ctx.arc(11, 9.5, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(-9, 8, 3.4, 0, Math.PI * 2);
          ctx.arc(11, 9.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Solar Greenhouse Dome shimmer over each cropland field when unlocked
        if (s.machinery.greenhouse) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
          ctx.fillStyle = s.season === 'Winter' ? 'rgba(224, 242, 254, 0.16)' : 'rgba(255, 255, 255, 0.07)';
          ctx.lineWidth = 2.4;
          layout.fieldBoxes.forEach((box) => {
            roundRect(ctx, box.x - 3, box.y - 3, box.w + 6, box.h + 6, 18);
            ctx.fill();
            ctx.stroke();
          });
          ctx.restore();
        }

        // Owned Field Scarecrows standing guard along the crop fields + circling crows when crops need more Scarecrows!
        const scarecrowCov = getScarecrowCoverage(s);
        if (scarecrowCov.owned > 0 && layout.fieldBoxes.length > 0) {
          const slots: { x: number; y: number }[] = [];
          layout.fieldBoxes.forEach((box) => {
            slots.push({ x: box.x + box.w - 10, y: box.y - 4 });
            slots.push({ x: box.x + 12, y: box.y + box.h + 4 });
            slots.push({ x: box.x + box.w - 10, y: box.y + box.h + 4 });
            slots.push({ x: box.x + box.w * 0.52, y: box.y - 4 });
          });
          const countToDraw = Math.min(scarecrowCov.owned, slots.length);
          for (let sc = 0; sc < countToDraw; sc++) {
            const pos = slots[sc];
            const sway = Math.sin(elapsed * 1.9 + sc * 1.4) * 0.06;
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.rotate(sway);
            // Soft shadow
            ctx.fillStyle = 'rgba(38, 48, 28, 0.25)';
            ctx.beginPath();
            ctx.ellipse(0, 3, 7, 2.4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Wooden post & crossbar
            ctx.strokeStyle = '#6B4223';
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 2);
            ctx.lineTo(0, -18);
            ctx.moveTo(-10, -13);
            ctx.lineTo(10, -13);
            ctx.stroke();
            // Straw tufts at cuffs
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-10, -13);
            ctx.lineTo(-12.5, -14.5);
            ctx.moveTo(-10, -13);
            ctx.lineTo(-12.5, -11.5);
            ctx.moveTo(10, -13);
            ctx.lineTo(12.5, -14.5);
            ctx.moveTo(10, -13);
            ctx.lineTo(12.5, -11.5);
            ctx.stroke();
            // Red plaid flannel tunic
            ctx.fillStyle = '#DC2626';
            ctx.strokeStyle = '#7F1D1D';
            ctx.lineWidth = 0.85;
            roundRect(ctx, -6, -15.5, 12, 10, 2);
            ctx.fill();
            ctx.stroke();
            // Blue denim overalls patch
            ctx.fillStyle = '#2563EB';
            ctx.fillRect(-3.5, -11, 7, 5.5);
            // Burlap head
            ctx.fillStyle = '#E6C68B';
            ctx.strokeStyle = '#8C6239';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.arc(0, -19.5, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Friendly stitched eyes
            ctx.fillStyle = '#2B241A';
            ctx.beginPath();
            ctx.arc(-1.4, -19.8, 0.75, 0, Math.PI * 2);
            ctx.arc(1.4, -19.8, 0.75, 0, Math.PI * 2);
            ctx.fill();
            // Straw hat brim & crown
            ctx.fillStyle = '#EAB308';
            ctx.strokeStyle = '#92400E';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.ellipse(0, -22.5, 7.2, 2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-4, -22.8);
            ctx.lineTo(0, -27.5);
            ctx.lineTo(4, -22.8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        // Mischievous black crows circling over unprotected planted plots when more Scarecrows are needed!
        if (scarecrowCov.unprotectedPlots > 0 && layout.fieldBoxes.length > 0) {
          const crowCount = Math.min(3, Math.ceil(scarecrowCov.unprotectedPlots / 4));
          for (let ci = 0; ci < crowCount; ci++) {
            const box = layout.fieldBoxes[ci % layout.fieldBoxes.length];
            const angle = elapsed * (1.25 + ci * 0.25) + ci * 2.1;
            const cx = box.x + box.w * 0.5 + Math.cos(angle) * (box.w * 0.34);
            const cy = box.y + box.h * 0.45 + Math.sin(angle * 1.4) * (box.h * 0.28);
            const flap = Math.sin(elapsed * 12 + ci * 2) * 4;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.strokeStyle = '#1C1917';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-7, flap);
            ctx.quadraticCurveTo(-3, -4, 0, 0);
            ctx.quadraticCurveTo(3, -4, 7, flap);
            ctx.stroke();
            ctx.fillStyle = '#F59E0B';
            ctx.beginPath();
            ctx.arc(0, 1, 1.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Custom Farmer strolling and tending beside the fields
        if (layout.fieldBoxes.length > 0) {
          const walker = farmerWalkerRef.current;
          const firstBox = layout.fieldBoxes[0];
          const fieldScale = layout.width < 640 ? 0.9 : 1.05;
          if (!walker.initialized || walker.mode !== 'fields') {
            walker.initialized = true;
            walker.mode = 'fields';
            walker.x = Math.max(26, firstBox.x + 24);
            walker.y = firstBox.y + firstBox.h + 10;
            walker.targetX = firstBox.x + firstBox.w * 0.65;
            walker.targetY = firstBox.y + firstBox.h + 10;
            walker.isTending = false;
            walker.tendingTimer = 2.2;
          }

          const dx = walker.targetX - walker.x;
          const dy = walker.targetY - walker.y;
          const dist = Math.hypot(dx, dy);
          let isMoving = false;
          if (dist > 5) {
            isMoving = true;
            const step = Math.min(dist, dt * 68);
            walker.x += (dx / dist) * step;
            walker.y += (dy / dist) * step;
            walker.walkPhase += dt * 8.5;
            if (Math.abs(dx) > 1.5) walker.facing = dx >= 0 ? 1 : -1;
            walker.isTending = false;
          } else {
            walker.isTending = true;
            walker.tendingTimer -= dt;
            if (walker.tendingTimer <= 0) {
              walker.visitIdx = (walker.visitIdx + 1) % Math.max(1, layout.fieldBoxes.length * 2);
              const box = layout.fieldBoxes[Math.floor(walker.visitIdx / 2) % layout.fieldBoxes.length];
              const leftSide = walker.visitIdx % 2 === 0;
              walker.targetX = box.x + box.w * (leftSide ? 0.22 : 0.78);
              walker.targetY = box.y + box.h + 8;
              walker.isTending = false;
              walker.tendingTimer = 2.8;
            }
          }

          const fieldProp: FarmerTendingProp =
            s.selectedTool === 'water'
              ? 'wateringCan'
              : s.selectedTool === 'plant' || s.selectedTool === 'compost'
              ? 'bucket'
              : s.selectedTool === 'harvest'
              ? 'hay'
              : 'none';

          drawCustomFarmerOnCanvas(ctx, walker.x, walker.y, fieldScale, s.profile.customFarmer, {
            walkPhase: walker.walkPhase,
            isMoving,
            facing: walker.facing,
            isTending: walker.isTending,
            tendingProp: fieldProp,
            elapsed,
            nameTag: s.profile.farmerName,
          });
        }
      } else {
        // Dedicated Spacious Barnyard Animal Pastures (Hens, Cows, Goats, Sheep, Horses, Pigs, Ducks, Dogs, Owls)
        ANIMAL_ORDER.forEach((t) => {
          if (layout.pens[t].w > 0) {
            drawAnimalPen(ctx, t, layout.pens[t], s, elapsed);
          }
        });

        // Custom Farmer walking around & tending the animal pens!
        const unlockedPens = ANIMAL_ORDER.filter(
          (t) => s.animals[t]?.unlocked && layout.pens[t].w > 0
        );
        const visiblePens =
          unlockedPens.length > 0
            ? unlockedPens
            : ANIMAL_ORDER.filter((t) => layout.pens[t].w > 0);

        if (visiblePens.length > 0) {
          const walker = farmerWalkerRef.current;
          const barnyardScale = layout.width < 640 ? 0.96 : 1.15;

          const getPenProp = (penType: AnimalType): FarmerTendingProp => {
            if (penType === 'chickens' || penType === 'ducks') return 'bucket';
            if (penType === 'horses' || penType === 'pigs') return 'brush';
            if (penType === 'owls') return 'lantern';
            if (penType === 'sheepdog') return 'none';
            return 'hay';
          };

          const getPenVisitPoint = (penType: AnimalType, stopNum: number) => {
            const rect = layout.pens[penType];
            const anchors = [0.22, 0.5, 0.78];
            const frac = anchors[stopNum % anchors.length];
            return {
              x: rect.x + rect.w * frac,
              y: rect.y + rect.h - 10,
            };
          };

          if (!walker.initialized || walker.mode !== 'animals') {
            walker.initialized = true;
            walker.mode = 'animals';
            walker.visitIdx = 0;
            const firstPen = visiblePens[0];
            const startPt = getPenVisitPoint(firstPen, 0);
            walker.x = startPt.x;
            walker.y = startPt.y;
            walker.targetX = startPt.x;
            walker.targetY = startPt.y;
            walker.activePen = firstPen;
            walker.tendingProp = getPenProp(firstPen);
            walker.isTending = true;
            walker.tendingTimer = 3.2;
          }

          const dx = walker.targetX - walker.x;
          const dy = walker.targetY - walker.y;
          const dist = Math.hypot(dx, dy);
          let isMoving = false;

          if (dist > 6) {
            isMoving = true;
            const speed = layout.width < 640 ? 78 : 92;
            const step = Math.min(dist, dt * speed);
            walker.x += (dx / dist) * step;
            walker.y += (dy / dist) * step;
            walker.walkPhase += dt * 9.5;
            if (Math.abs(dx) > 1.5) walker.facing = dx >= 0 ? 1 : -1;
            walker.isTending = false;
          } else {
            walker.isTending = true;
            walker.tendingTimer -= dt;
            if (walker.tendingTimer <= 0) {
              walker.visitIdx = (walker.visitIdx + 1) % Math.max(1, visiblePens.length * 2);
              const nextPen = visiblePens[walker.visitIdx % visiblePens.length];
              const pt = getPenVisitPoint(nextPen, Math.floor(walker.visitIdx / visiblePens.length) + walker.visitIdx);
              walker.activePen = nextPen;
              walker.tendingProp = getPenProp(nextPen);
              walker.targetX = pt.x;
              walker.targetY = pt.y;
              walker.isTending = false;
              walker.tendingTimer = 3.4;
            }
          }

          drawCustomFarmerOnCanvas(ctx, walker.x, walker.y, barnyardScale, s.profile.customFarmer, {
            walkPhase: walker.walkPhase,
            isMoving,
            facing: walker.facing,
            isTending: walker.isTending,
            tendingProp: walker.activePen ? getPenProp(walker.activePen) : walker.tendingProp,
            elapsed,
            nameTag: s.profile.farmerName,
          });

          // Custom Barn Assistant walking around tending animals too!
          if (s.farmAssistant && s.farmAssistant.tier >= 1) {
            const aw = assistantWalkerRef.current;
            if (!aw.initialized) {
              aw.initialized = true;
              aw.visitIdx = visiblePens.length > 1 ? 1 : 0;
              const startPen = visiblePens[aw.visitIdx % visiblePens.length];
              const startPt = getPenVisitPoint(startPen, 2);
              aw.x = startPt.x;
              aw.y = startPt.y;
              aw.targetX = startPt.x;
              aw.targetY = startPt.y;
              aw.activePen = startPen;
              aw.tendingProp = getPenProp(startPen);
              aw.isTending = true;
              aw.tendingTimer = 2.6;
            }

            const adx = aw.targetX - aw.x;
            const ady = aw.targetY - aw.y;
            const adist = Math.hypot(adx, ady);
            let aMoving = false;
            if (adist > 6) {
              aMoving = true;
              const aspeed = layout.width < 640 ? 74 : 88;
              const astep = Math.min(adist, dt * aspeed);
              aw.x += (adx / adist) * astep;
              aw.y += (ady / adist) * astep;
              aw.walkPhase += dt * 9.2;
              if (Math.abs(adx) > 1.5) aw.facing = adx >= 0 ? 1 : -1;
              aw.isTending = false;
            } else {
              aw.isTending = true;
              aw.tendingTimer -= dt;
              if (aw.tendingTimer <= 0) {
                aw.visitIdx = (aw.visitIdx + 1) % Math.max(1, visiblePens.length * 2);
                const nextPen = visiblePens[aw.visitIdx % visiblePens.length];
                const pt = getPenVisitPoint(nextPen, aw.visitIdx + 2);
                aw.activePen = nextPen;
                aw.tendingProp = getPenProp(nextPen);
                aw.targetX = pt.x;
                aw.targetY = pt.y;
                aw.isTending = false;
                aw.tendingTimer = 3.1;
              }
            }

            drawCustomFarmerOnCanvas(ctx, aw.x, aw.y, barnyardScale, s.farmAssistant.avatar, {
              walkPhase: aw.walkPhase,
              isMoving: aMoving,
              facing: aw.facing,
              isTending: aw.isTending,
              tendingProp: aw.activePen ? getPenProp(aw.activePen) : aw.tendingProp,
              elapsed,
              nameTag: s.farmAssistant.name,
            });
          }
        }
      }

      // 5. Animated Tractor / Harvester Row Passes (Fields mode)
      for (let i = tractorsRef.current.length - 1; i >= 0; i--) {
        const pass = tractorsRef.current[i];
        pass.progress += dt * 1.45;
        const startPlot = layout.plots[pass.row * FIELD_COLS];
        const endPlot = layout.plots[pass.row * FIELD_COLS + FIELD_COLS - 1];
        if (pass.progress >= 1 || !startPlot || !endPlot) {
          tractorsRef.current.splice(i, 1);
          continue;
        }
        const tx = startPlot.x + (endPlot.x + endPlot.w - startPlot.x) * pass.progress;
        const ty = startPlot.y + startPlot.h / 2;

        ctx.save();
        ctx.translate(tx, ty);
        ctx.fillStyle = pass.type === 'harvester' ? '#D97706' : '#DC2626';
        roundRect(ctx, -22, -14, 40, 22, 5);
        ctx.fill();
        ctx.fillStyle = '#FBF7EE';
        roundRect(ctx, -14, -24, 16, 12, 3);
        ctx.fill();
        // Wheels
        ctx.fillStyle = '#1C1917';
        ctx.beginPath();
        ctx.arc(-12, 10, 9, 0, Math.PI * 2);
        ctx.arc(12, 12, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(-12, 10, 4, 0, Math.PI * 2);
        ctx.arc(12, 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Seasonal Ambient Weather & Atmosphere
      if (s.weather === 'Rainy') {
        ctx.strokeStyle = 'rgba(219, 234, 254, 0.55)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 40; i++) {
          const rx = ((i * 67 + elapsed * 140) % (layout.width + 60)) - 30;
          const ry = ((i * 53 + elapsed * 420) % (layout.height + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 14);
          ctx.stroke();
        }
      } else {
        ambientRef.current.forEach((f) => {
          f.y = (f.y + dt * f.speed) % 1;
          f.x = (f.x + Math.sin(elapsed + f.sway) * dt * 0.012 + 1) % 1;
          const px = f.x * layout.width;
          const py = f.y * layout.height;
          if (s.season === 'Winter') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(px, py, f.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else if (s.season === 'Autumn') {
            ctx.fillStyle = 'rgba(234, 88, 12, 0.55)';
            ctx.beginPath();
            ctx.ellipse(px, py, f.size, f.size * 0.5, elapsed + f.sway, 0, Math.PI * 2);
            ctx.fill();
          } else if (s.season === 'Spring') {
            ctx.fillStyle = 'rgba(251, 207, 232, 0.65)';
            ctx.beginPath();
            ctx.ellipse(px, py, f.size * 0.8, f.size * 0.45, elapsed + f.sway, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      // Cozy twilight fireflies gently drifting across the meadow at Night
      if (phase === 'night' && s.weather !== 'Rainy') {
        for (let ff = 0; ff < 14; ff++) {
          const fx =
            ((ff * 197 + 41) % 900) / 900 * layout.width +
            Math.sin(elapsed * (0.7 + (ff % 3) * 0.25) + ff * 2.1) * 18;
          const fy =
            layout.horizonY +
            26 +
            (((ff * 131 + 23) % 100) / 100) * Math.max(80, layout.height - layout.horizonY - 48) +
            Math.cos(elapsed * (0.9 + (ff % 4) * 0.2) + ff) * 10;
          const glowAlpha = 0.25 + 0.65 * Math.max(0, Math.sin(elapsed * 2.2 + ff * 1.9));
          const ffGlow = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 9);
          ffGlow.addColorStop(0, `rgba(254, 240, 138, ${glowAlpha.toFixed(2)})`);
          ffGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = ffGlow;
          ctx.beginPath();
          ctx.arc(fx, fy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 251, 210, ${Math.min(1, glowAlpha + 0.15).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 11. Action Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 95 * dt;
        p.alpha = 1 - p.life / p.maxLife;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 12. Floating Feedback Labels
      for (let i = labelsRef.current.length - 1; i >= 0; i--) {
        const lb = labelsRef.current[i];
        lb.life += dt;
        if (lb.life >= lb.maxLife) {
          labelsRef.current.splice(i, 1);
          continue;
        }
        lb.y += lb.vy * dt;
        const alpha = 1 - lb.life / lb.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#FBF7EE';
        ctx.lineWidth = 4;
        ctx.strokeText(lb.text, lb.x, lb.y);
        ctx.fillStyle = lb.color;
        ctx.fillText(lb.text, lb.x, lb.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeRef.current = null;
      ro.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerCancel);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    resizeRef.current?.();
  }, [viewMode, fieldCount]);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full touch-pan-y" />
    </div>
  );
};
