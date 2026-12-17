import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Film,
  Pause,
  Play,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { CutsceneDef, CutsceneSceneKind, CutsceneSlide } from '../game/types';

interface CutsceneModalProps {
  cutscene: CutsceneDef;
  onClose: () => void;
}

const MOOD_PALETTES: Record<
  CutsceneSlide['mood'],
  {
    border: string;
    badge: string;
    skyTop: string;
    skyBottom: string;
    accent: string;
    glow: string;
    barBg: string;
  }
> = {
  crimson: {
    border: 'border-red-500/45',
    badge: 'text-red-400',
    skyTop: '#160508',
    skyBottom: '#3c0b12',
    accent: '#ef4444',
    glow: 'rgba(220, 38, 38, 0.36)',
    barBg: 'bg-red-500',
  },
  blizzard: {
    border: 'border-sky-400/45',
    badge: 'text-sky-300',
    skyTop: '#040a14',
    skyBottom: '#0f2842',
    accent: '#7dd3fc',
    glow: 'rgba(56, 189, 248, 0.30)',
    barBg: 'bg-sky-400',
  },
  gold: {
    border: 'border-amber-400/45',
    badge: 'text-amber-300',
    skyTop: '#120c04',
    skyBottom: '#33200a',
    accent: '#fbbf24',
    glow: 'rgba(245, 158, 11, 0.34)',
    barBg: 'bg-amber-400',
  },
  emerald: {
    border: 'border-emerald-500/45',
    badge: 'text-emerald-300',
    skyTop: '#03110c',
    skyBottom: '#0a2d20',
    accent: '#34d399',
    glow: 'rgba(16, 185, 129, 0.32)',
    barBg: 'bg-emerald-400',
  },
  obsidian: {
    border: 'border-zinc-500/50',
    badge: 'text-zinc-300',
    skyTop: '#050608',
    skyBottom: '#161a21',
    accent: '#d4d4d8',
    glow: 'rgba(161, 161, 170, 0.24)',
    barBg: 'bg-zinc-300',
  },
};

function moodToAudio(
  mood: CutsceneSlide['mood']
): 'ominous' | 'revelation' | 'urgent' | 'triumph' {
  if (mood === 'gold') return 'revelation';
  if (mood === 'blizzard') return 'urgent';
  if (mood === 'emerald') return 'triumph';
  return 'ominous';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

const PARTICLE_COUNT = 110;
const CANVAS_W = 960;
const CANVAS_H = 440;

export const CutsceneModal: React.FC<CutsceneModalProps> = ({ cutscene, onClose }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [shotProgress, setShotProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(true);
  const slideIdxRef = useRef(0);
  const elapsedInShotRef = useRef(0);
  const globalTimeRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);

  if (particlesRef.current.length === 0) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlesRef.current.push({
        x: ((i * 73) % CANVAS_W),
        y: ((i * 41) % CANVAS_H),
        vx: -18 + (i % 9) * 5,
        vy: 28 + (i % 7) * 14,
        size: 1 + (i % 3) * 0.85,
        alpha: 0.25 + ((i * 19) % 60) / 100,
        phase: (i * 0.37) % (Math.PI * 2),
      });
    }
  }

  const slides = cutscene.slides;
  const slide = slides[slideIdx] ?? slides[0];
  const isLast = slideIdx >= slides.length - 1;
  const palette = MOOD_PALETTES[slide.mood];

  const getShotDuration = useCallback(
    (idx: number) => slides[idx]?.duration ?? 5.5,
    [slides]
  );

  // Sync refs with React state
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    slideIdxRef.current = slideIdx;
    elapsedInShotRef.current = 0;
    setShotProgress(0);
  }, [slideIdx]);

  // Trigger cutscene Web Audio soundtrack & transition cues
  useEffect(() => {
    if (playing) {
      soundEngine.startCutsceneAmbience(moodToAudio(slide.mood));
      const cue =
        slide.fx === 'flash' || slide.fx === 'rain'
          ? 'thunder'
          : slide.mood === 'gold' || slide.mood === 'emerald'
            ? 'chime'
            : 'pulse';
      soundEngine.playCutsceneCue(cue);
    } else {
      soundEngine.stopCutsceneAmbience();
    }
  }, [slideIdx, slide.mood, slide.fx, playing]);

  useEffect(() => {
    return () => {
      soundEngine.stopCutsceneAmbience();
    };
  }, []);

  const jumpToShot = useCallback((targetIdx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
    elapsedInShotRef.current = 0;
    slideIdxRef.current = clamped;
    setSlideIdx(clamped);
    setShotProgress(0);
  }, [slides.length]);

  const handleNext = useCallback(() => {
    if (slideIdxRef.current >= slides.length - 1) {
      soundEngine.stopCutsceneAmbience();
      onClose();
    } else {
      jumpToShot(slideIdxRef.current + 1);
    }
  }, [jumpToShot, onClose, slides.length]);

  // Keyboard shortcuts inside video player
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        setPlaying((p) => !p);
      } else if (e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        jumpToShot(slideIdxRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [handleNext, jumpToShot]);

  // Main 60fps HTML5 Canvas Cinema Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    const renderFrame = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (playingRef.current) {
        globalTimeRef.current += dt;
        elapsedInShotRef.current += dt;
        const activeIdx = slideIdxRef.current;
        const dur = getShotDuration(activeIdx);

        if (elapsedInShotRef.current >= dur) {
          if (activeIdx < slides.length - 1) {
            const nextIdx = activeIdx + 1;
            slideIdxRef.current = nextIdx;
            elapsedInShotRef.current = 0;
            setSlideIdx(nextIdx);
            setShotProgress(0);
          } else {
            // Reached end of reel: hold last frame cleanly & stop playing or auto-advance
            playingRef.current = false;
            setPlaying(false);
            setShotProgress(1);
          }
        } else {
          uiSyncAccum += dt;
          if (uiSyncAccum >= 0.05) {
            uiSyncAccum = 0;
            setShotProgress(Math.min(1, elapsedInShotRef.current / dur));
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const curSlide = slides[slideIdxRef.current] ?? slides[0];
          const dur = getShotDuration(slideIdxRef.current);
          const p = Math.min(1, elapsedInShotRef.current / Math.max(0.5, dur));
          const t = globalTimeRef.current;
          drawCutsceneVideoFrame(ctx, curSlide, p, t, particlesRef.current);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [getShotDuration, slides]);

  const handleCloseClean = () => {
    soundEngine.stopCutsceneAmbience();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black p-3 md:p-6"
      role="dialog"
      aria-label={cutscene.title}
    >
      {/* Top Reel Header */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border border-zinc-700 bg-zinc-950">
            <Film className={`h-4 w-4 ${palette.badge}`} />
          </div>
          <div>
            <div className={`font-mono-tech text-[10px] tracking-[0.25em] uppercase ${palette.badge}`}>
              {cutscene.chapter} · {cutscene.location}
            </div>
            <h2 className="text-sm font-bold tracking-wider text-zinc-100 uppercase">
              {cutscene.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono-tech text-[10px] text-zinc-400 sm:flex">
            <Volume2 className="h-3 w-3 text-amber-400" />
            24FPS REEL · {slideIdx + 1}/{slides.length}
          </span>
          <button
            type="button"
            onClick={handleCloseClean}
            className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-zinc-300 hover:border-zinc-500 hover:text-white"
          >
            <SkipForward className="h-3.5 w-3.5" />
            SKIP [ESC]
          </button>
        </div>
      </div>

      {/* Main 60FPS Canvas Video Viewport */}
      <div className="mx-auto my-2 flex w-full max-w-5xl flex-1 flex-col items-center justify-center overflow-hidden">
        <div className="relative flex h-full w-full items-center justify-center border border-zinc-800 bg-[#030508] shadow-2xl">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onClick={() => setPlaying((p) => !p)}
            className="h-full max-h-[460px] w-full cursor-pointer object-contain"
          />

          {/* Top-left REC watermark */}
          <div className="pointer-events-none absolute top-3 left-4 flex items-center gap-2 font-mono-tech text-[10px] tracking-widest text-zinc-300/80">
            <span
              className={`inline-block h-2 w-2 ${
                playing ? 'bg-red-500 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {playing ? 'PLAYING' : 'PAUSED'} · SHOT 0{slideIdx + 1}
          </div>
        </div>

        {/* Multi-Shot Interactive Timeline Scrubber */}
        <div className="mt-2.5 flex w-full items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="flex h-7 w-8 cursor-pointer items-center justify-center border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-amber-400"
            title="Play / Pause [Space]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}>
            {slides.map((s, idx) => {
              const fillPct =
                idx < slideIdx ? 100 : idx === slideIdx ? Math.round(shotProgress * 100) : 0;
              return (
                <button
                  key={`${s.speaker}-${idx}`}
                  type="button"
                  onClick={() => {
                    jumpToShot(idx);
                    setPlaying(true);
                  }}
                  className="group relative h-2.5 cursor-pointer overflow-hidden border border-zinc-700 bg-zinc-900 text-left hover:border-zinc-400"
                  title={`Jump to Shot ${idx + 1}: ${s.speaker}`}
                >
                  <div
                    className={`h-full transition-[width] duration-75 ${palette.barBg}`}
                    style={{ width: `${fillPct}%` }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Subtitle & Dialogue Box */}
      <div className={`mx-auto w-full max-w-5xl border ${palette.border} bg-[#080c11] p-4 shadow-2xl`}>
        <div className="flex items-center justify-between">
          <div>
            <span className={`font-mono-tech text-xs font-bold tracking-widest uppercase ${palette.badge}`}>
              {slide.speaker}
            </span>
            <span className="ml-2 font-mono-tech text-[10px] text-zinc-500 uppercase">
              · {slide.role}
            </span>
          </div>
          <span className="font-mono-tech text-[10px] text-zinc-400 tabular-nums">
            SHOT {slideIdx + 1} / {slides.length} ·{' '}
            {Math.max(0, Math.ceil((1 - shotProgress) * getShotDuration(slideIdx)))}s
          </span>
        </div>

        <p className="mt-2 min-h-[2.8rem] text-sm leading-relaxed text-zinc-100 md:text-base">
          “{slide.line}”
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono-tech text-[10px] text-zinc-500 uppercase">
            Space Play/Pause · Enter Next Shot · Esc Skip
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="flex cursor-pointer items-center gap-1.5 border border-zinc-600 bg-zinc-900 px-5 py-2 font-mono-tech text-xs font-bold tracking-wider text-white uppercase hover:border-amber-400"
          >
            {isLast ? 'Continue Mission' : 'Next Shot'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Procedural HTML5 Canvas Cutscene Renderer (Zero per-frame allocations)
// ============================================================================

function drawCutsceneVideoFrame(
  ctx: CanvasRenderingContext2D,
  slide: CutsceneSlide,
  progress: number,
  t: number,
  particles: Particle[]
) {
  const pal = MOOD_PALETTES[slide.mood];
  const scene: CutsceneSceneKind = slide.scene ?? 'manor_storm';
  const cam = slide.camera ?? 'dolly_in';

  ctx.save();
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Camera transform based on shot direction
  let zoom = 1.0 + progress * 0.08;
  let panX = 0;
  let panY = 0;
  if (cam === 'dolly_in') {
    zoom = 1.0 + progress * 0.14;
  } else if (cam === 'pan_right') {
    zoom = 1.09;
    panX = -32 + progress * 64;
  } else if (cam === 'pan_left') {
    zoom = 1.09;
    panX = 32 - progress * 64;
  } else if (cam === 'tilt_up') {
    zoom = 1.1;
    panY = 18 - progress * 36;
  } else if (cam === 'shake') {
    zoom = 1.06;
    panX = Math.sin(t * 38) * 5;
    panY = Math.cos(t * 44) * 3.5;
  }

  ctx.translate(CANVAS_W / 2 + panX, CANVAS_H / 2 + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);

  // 1. Sky / Backdrop Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(0.68, pal.skyBottom);
  skyGrad.addColorStop(1, '#030508');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-60, -40, CANVAS_W + 120, CANVAS_H + 80);

  // Lightning flash if fx === 'flash'
  const lightningPulse =
    slide.fx === 'flash' && Math.sin(t * 5.7) > 0.88 ? 0.55 : 0;
  if (lightningPulse > 0) {
    ctx.fillStyle = `rgba(220, 238, 255, ${lightningPulse * 0.45})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // Atmospheric Halo Behind Focal Point
  const halo = ctx.createRadialGradient(
    CANVAS_W * 0.52,
    CANVAS_H * 0.46,
    24,
    CANVAS_W * 0.52,
    CANVAS_H * 0.46,
    360
  );
  halo.addColorStop(0, pal.glow);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // 2. Scene-Specific Environment + Characters
  drawSceneArchitectureAndActors(ctx, scene, pal.accent, progress, t);

  ctx.restore();

  // 3. Weather / Particle Overlay (Snow, Rain, Embers, Spores)
  drawFxParticles(ctx, slide.fx ?? 'snow', pal.accent, t, particles);

  // 4. Cinema Vignette, Film Grain & 2.39:1 Letterbox Bars
  const vig = ctx.createRadialGradient(
    CANVAS_W / 2,
    CANVAS_H / 2,
    CANVAS_W * 0.24,
    CANVAS_W / 2,
    CANVAS_H / 2,
    CANVAS_W * 0.64
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle scanline / film grain shimmer
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  const grainOffset = Math.floor((t * 60) % 6);
  for (let y = grainOffset; y < CANVAS_H; y += 6) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }

  // Cinema Letterbox Bars
  ctx.fillStyle = '#020305';
  ctx.fillRect(0, 0, CANVAS_W, 30);
  ctx.fillRect(0, CANVAS_H - 30, CANVAS_W, 30);
}

function drawEthanSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  t: number,
  flashlightDir: 1 | -1
) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const breath = Math.sin(t * 2.4) * 1.5;

  // Flashlight Volumetric Cone
  const coneGrad = ctx.createLinearGradient(
    flashlightDir * 14,
    -58,
    flashlightDir * 240,
    -24
  );
  coneGrad.addColorStop(0, 'rgba(255, 240, 200, 0.42)');
  coneGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(flashlightDir * 12, -58 + breath);
  ctx.lineTo(flashlightDir * 245, -108);
  ctx.lineTo(flashlightDir * 245, -6);
  ctx.closePath();
  ctx.fill();

  // Boots / Legs
  ctx.fillStyle = '#07090d';
  ctx.fillRect(-10, -42, 8, 42);
  ctx.fillRect(3, -42, 8, 42);

  // Trench Coat Torso
  ctx.beginPath();
  ctx.moveTo(-16, -34);
  ctx.lineTo(-14, -74 + breath);
  ctx.lineTo(14, -74 + breath);
  ctx.lineTo(18, -28);
  ctx.closePath();
  ctx.fill();

  // Raised Flashlight Arm
  ctx.strokeStyle = '#07090d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(flashlightDir * 6, -68 + breath);
  ctx.lineTo(flashlightDir * 18, -58 + breath);
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(0, -86 + breath, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Jacket collar rim light
  ctx.strokeStyle = 'rgba(220, 230, 245, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-11, -74 + breath, 22, 6);

  ctx.restore();
}

function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  h: number,
  sway: number
) {
  ctx.fillStyle = '#05080c';
  ctx.beginPath();
  ctx.moveTo(x + sway, groundY - h);
  ctx.lineTo(x - h * 0.28, groundY);
  ctx.lineTo(x + h * 0.28, groundY);
  ctx.closePath();
  ctx.fill();
}

function drawSceneArchitectureAndActors(
  ctx: CanvasRenderingContext2D,
  scene: CutsceneSceneKind,
  accent: string,
  progress: number,
  t: number
) {
  const groundY = 344;

  if (scene === 'manor_storm') {
    // Distant hills & swaying pines
    const sway = Math.sin(t * 1.8) * 3;
    for (let i = 0; i < 12; i++) {
      drawPineTree(ctx, 40 + i * 82, groundY, 110 + ((i * 29) % 70), sway);
    }

    // Ashwood Manor Gothic Silhouette
    ctx.fillStyle = '#080b10';
    ctx.beginPath();
    ctx.moveTo(230, groundY);
    ctx.lineTo(230, 175);
    ctx.lineTo(295, 130);
    ctx.lineTo(360, 175);
    ctx.lineTo(435, 175);
    ctx.lineTo(480, 96);
    ctx.lineTo(525, 175);
    ctx.lineTo(605, 175);
    ctx.lineTo(670, 128);
    ctx.lineTo(735, 175);
    ctx.lineTo(735, groundY);
    ctx.closePath();
    ctx.fill();

    // Glowing Manor Windows
    const flicker = 0.65 + Math.sin(t * 14) * 0.15;
    ctx.fillStyle = `rgba(245, 158, 11, ${flicker})`;
    [285, 315, 470, 655, 685].forEach((wx) => {
      ctx.fillRect(wx, 200, 14, 24);
    });

    // Ground & Ethan walking toward manor
    ctx.fillStyle = '#040609';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 180 + progress * 95, groundY, 1.05, t, 1);
  } else if (scene === 'pond_forest') {
    // Moon above misty pines
    ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.beginPath();
    ctx.arc(720, 108, 34, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 14; i++) {
      drawPineTree(ctx, 20 + i * 70, 278, 105 + ((i * 37) % 60), Math.sin(t + i) * 2);
    }

    // Timber Boathouse silhouette on right
    ctx.fillStyle = '#060a0f';
    ctx.fillRect(620, 205, 180, 76);
    ctx.beginPath();
    ctx.moveTo(605, 205);
    ctx.lineTo(710, 158);
    ctx.lineTo(815, 205);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.fillRect(665, 228, 18, 20);

    // Frozen Pond Reflection
    const pondGrad = ctx.createLinearGradient(0, 278, 0, CANVAS_H);
    pondGrad.addColorStop(0, '#091826');
    pondGrad.addColorStop(1, '#040910');
    ctx.fillStyle = pondGrad;
    ctx.fillRect(0, 278, CANVAS_W, CANVAS_H - 278);

    // Rippling moon reflection lines
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const rw = 48 - r * 6 + Math.sin(t * 2 + r) * 8;
      ctx.beginPath();
      ctx.moveTo(720 - rw / 2, 294 + r * 11);
      ctx.lineTo(720 + rw / 2, 294 + r * 11);
      ctx.stroke();
    }

    drawEthanSilhouette(ctx, 210 + progress * 60, 346, 1.1, t, 1);
  } else if (scene === 'castle_throne') {
    // Gothic Cathedral Pillars & Rose Window
    ctx.fillStyle = '#07090d';
    [90, 240, 680, 830].forEach((px) => ctx.fillRect(px, 30, 44, groundY - 30));

    // Stained Glass Rose Window
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(480, 145, 62, 0, Math.PI * 2);
    ctx.stroke();
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(480, 145);
      ctx.lineTo(480 + Math.cos(ang) * 62, 145 + Math.sin(ang) * 62);
      ctx.stroke();
    }

    // Flickering Torch Sconces
    [160, 770].forEach((tx) => {
      const fl = 9 + Math.sin(t * 16 + tx) * 3;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.beginPath();
      ctx.arc(tx, 200, fl, 0, Math.PI * 2);
      ctx.fill();
    });

    // Armored Ossuary Lord on Throne Dais
    ctx.fillStyle = '#050609';
    ctx.fillRect(390, 290, 180, 54);
    ctx.fillRect(450, 165, 60, 128);
    // Horned helm + raised greatsword
    ctx.beginPath();
    ctx.arc(480, 146, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(525, 220);
    ctx.lineTo(575, 110 - Math.sin(t * 2) * 8);
    ctx.stroke();

    ctx.fillStyle = '#040608';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 215, groundY + 12, 0.92, t, 1);
  } else if (scene === 'villa_hall') {
    // Grand Staircase & Chandelier
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, groundY);
    ctx.lineTo(310, 175);
    ctx.lineTo(650, 175);
    ctx.lineTo(850, groundY);
    ctx.stroke();

    // Hanging Chandelier
    ctx.fillStyle = 'rgba(252, 211, 77, 0.72)';
    for (let c = -3; c <= 3; c++) {
      ctx.beginPath();
      ctx.arc(480 + c * 22, 92 + Math.abs(c) * 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Towering Tall Lady Seraphina Silhouette
    const sy = 335;
    const sx = 610 - progress * 48;
    ctx.fillStyle = '#06070a';
    // Long flowing gown
    ctx.beginPath();
    ctx.moveTo(sx - 34, sy);
    ctx.lineTo(sx - 18, sy - 165);
    ctx.lineTo(sx + 18, sy - 165);
    ctx.lineTo(sx + 38, sy);
    ctx.closePath();
    ctx.fill();
    // Head + Wide-brimmed Aristocrat Hat
    ctx.beginPath();
    ctx.arc(sx, sy - 182, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx, sy - 192, 42, 7, -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Extended Razor Claws Glinting
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    for (let f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.moveTo(sx - 24, sy - 122 + f * 5);
      ctx.lineTo(sx - 68, sy - 98 + f * 8 + Math.sin(t * 3) * 3);
      ctx.stroke();
    }

    ctx.fillStyle = '#040508';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 250, groundY + 12, 0.94, t, 1);
  } else if (scene === 'rpd_precinct') {
    // Raccoon City Skyline
    ctx.fillStyle = '#080c12';
    [40, 120, 210, 320, 590, 690, 790, 870].forEach((bx, i) => {
      const bh = 130 + ((i * 53) % 110);
      ctx.fillRect(bx, groundY - bh, 72, bh);
    });

    // R.P.D. Columns Facade Center
    ctx.fillStyle = '#0c1118';
    ctx.fillRect(360, 130, 240, groundY - 130);
    ctx.fillStyle = '#1d283a';
    [382, 428, 520, 566].forEach((cx) => ctx.fillRect(cx, 150, 14, groundY - 150));

    // Glowing R.P.D. Sign
    ctx.fillStyle = 'rgba(96, 165, 250, 0.85)';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('R.P.D.', 448, 178);

    // Police Cruiser + Flashing Red/Blue Lightbar
    ctx.fillStyle = '#070a0f';
    ctx.fillRect(150, 296, 140, 40);
    ctx.fillRect(182, 272, 74, 26);
    const isRed = Math.sin(t * 9) > 0;
    ctx.fillStyle = isRed ? 'rgba(239, 68, 68, 0.9)' : 'rgba(59, 130, 246, 0.9)';
    ctx.fillRect(210, 264, 18, 7);

    // Wet Asphalt + Zombie silhouettes
    ctx.fillStyle = '#04060a';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 640 - progress * 45, groundY + 8, 1.0, t, -1);
  } else if (scene === 'sewer_abyss') {
    // Circular Brick Conduit Tunnel Rings
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.16)';
    ctx.lineWidth = 3;
    for (let r = 1; r <= 5; r++) {
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, 230, r * 72, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Murky Flooded Water
    const waterGrad = ctx.createLinearGradient(0, 265, 0, CANVAS_H);
    waterGrad.addColorStop(0, '#041b17');
    waterGrad.addColorStop(1, '#020809');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 265, CANVAS_W, CANVAS_H - 265);

    // Massive Leviathan Tentacles & Bioluminescent Eye Cyst Cluster
    const bob = Math.sin(t * 2.1) * 8;
    ctx.fillStyle = '#061210';
    ctx.beginPath();
    ctx.ellipse(620, 255 + bob, 95, 68, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Glowing orange weak-point cysts
    ctx.fillStyle = 'rgba(251, 146, 60, 0.92)';
    [
      [585, 228],
      [615, 212],
      [645, 226],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy + bob, 7 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Catwalk Steel Railing Foreground
    ctx.fillStyle = '#05080b';
    ctx.fillRect(0, 326, 360, 22);
    drawEthanSilhouette(ctx, 195 + progress * 35, 326, 0.96, t, 1);
  } else if (scene === 'hospital_ward') {
    // Corridor Perspective Lines & Flickering Ceiling Panels
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(320, 120, 320, 224);

    // Overhead Flickering Fluorescent Tubes
    const tubeOn = Math.sin(t * 21) > -0.35;
    if (tubeOn) {
      ctx.fillStyle = 'rgba(209, 250, 229, 0.68)';
      ctx.fillRect(420, 48, 120, 8);
      ctx.fillRect(440, 84, 80, 6);
    }

    // Emergency Red Alarm Pulse
    const alarmAlpha = 0.14 + Math.max(0, Math.sin(t * 4.5)) * 0.24;
    ctx.fillStyle = `rgba(220, 38, 38, ${alarmAlpha})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Quarantine Biohazard Door & Gurney Silhouettes
    ctx.fillStyle = '#091016';
    ctx.fillRect(410, 160, 140, 184);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(480, 225, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 250 + progress * 65, groundY + 10, 1.02, t, 1);
  } else if (scene === 'miranda_ritual') {
    // Twisted Fungal Root Arches
    ctx.strokeStyle = '#140c10';
    ctx.lineWidth = 18;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(80 + i * 160, groundY);
      ctx.quadraticCurveTo(480, 60 + (i % 2) * 40, 880 - i * 140, groundY);
      ctx.stroke();
    }

    // Mother Miranda Levitating With 6 Feathered Wings & Golden Halo
    const my = 182 + Math.sin(t * 1.9) * 10;
    const mx = 520;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(mx, my - 46, 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#060408';
    for (let w = 0; w < 3; w++) {
      const ang = -0.35 + w * 0.42 + Math.sin(t * 2.2 + w) * 0.08;
      // Left wing
      ctx.beginPath();
      ctx.moveTo(mx, my - 10);
      ctx.lineTo(mx - Math.cos(ang) * 155, my - 65 + Math.sin(ang) * 90);
      ctx.lineTo(mx - Math.cos(ang) * 110, my + 24 + w * 18);
      ctx.closePath();
      ctx.fill();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(mx, my - 10);
      ctx.lineTo(mx + Math.cos(ang) * 155, my - 65 + Math.sin(ang) * 90);
      ctx.lineTo(mx + Math.cos(ang) * 110, my + 24 + w * 18);
      ctx.closePath();
      ctx.fill();
    }
    // Miranda Body
    ctx.fillRect(mx - 12, my - 35, 24, 96);
    ctx.beginPath();
    ctx.arc(mx, my - 46, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#040406';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    drawEthanSilhouette(ctx, 210 + progress * 38, groundY + 12, 0.95, t, 1);
  } else {
    // 'helipad_escape' — Extraction Helicopter on 5F Stormy Roof
    const heliX = 635 - progress * 40;
    const heliY = 175 + Math.sin(t * 2.6) * 7;

    // Searchlight from Helicopter
    const searchGrad = ctx.createLinearGradient(heliX - 30, heliY + 20, 260, groundY);
    searchGrad.addColorStop(0, 'rgba(254, 243, 199, 0.46)');
    searchGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = searchGrad;
    ctx.beginPath();
    ctx.moveTo(heliX - 24, heliY + 18);
    ctx.lineTo(140, groundY);
    ctx.lineTo(380, groundY);
    ctx.closePath();
    ctx.fill();

    // Helicopter Silhouette & Spinning Rotors
    ctx.fillStyle = '#090e14';
    ctx.beginPath();
    ctx.ellipse(heliX, heliY, 68, 26, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(heliX + 54, heliY - 8, 78, 10);
    ctx.fillRect(heliX + 124, heliY - 26, 10, 28);
    // Main rotor blur
    const rotorSpan = 75 + Math.abs(Math.sin(t * 42)) * 95;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(heliX - rotorSpan, heliY - 34);
    ctx.lineTo(heliX + rotorSpan, heliY - 34);
    ctx.stroke();

    // Helipad Landing Circle & Warning Beacons
    ctx.fillStyle = '#05080c';
    ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
    ctx.fillStyle = Math.sin(t * 6) > 0 ? '#f97316' : '#7c2d12';
    ctx.fillRect(460, groundY - 4, 14, 6);
    ctx.fillRect(790, groundY - 4, 14, 6);

    // Ethan & Maya silhouettes boarding
    drawEthanSilhouette(ctx, 290 + progress * 90, groundY + 8, 0.96, t, 1);
  }
}

function drawFxParticles(
  ctx: CanvasRenderingContext2D,
  fx: NonNullable<CutsceneSlide['fx']>,
  accent: string,
  t: number,
  particles: Particle[]
) {
  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    if (fx === 'rain') {
      const rx = ((pt.x - t * 90) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const ry = ((pt.y + t * 340) % CANVAS_H + CANVAS_H) % CANVAS_H;
      ctx.strokeStyle = `rgba(186, 230, 253, ${pt.alpha * 0.55})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    } else if (fx === 'embers') {
      const ex = ((pt.x + Math.sin(t * 1.4 + pt.phase) * 28) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const ey = ((pt.y - t * (32 + pt.vy * 0.45)) % CANVAS_H + CANVAS_H) % CANVAS_H;
      ctx.fillStyle = `rgba(251, 146, 60, ${pt.alpha})`;
      ctx.fillRect(ex, ey, pt.size * 1.3, pt.size * 1.3);
    } else if (fx === 'spores') {
      const sx = ((pt.x + Math.sin(t * 0.9 + pt.phase) * 34) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const sy = ((pt.y - t * 18 + Math.cos(t + pt.phase) * 14) % CANVAS_H + CANVAS_H) % CANVAS_H;
      ctx.fillStyle = accent;
      ctx.globalAlpha = pt.alpha * 0.65;
      ctx.beginPath();
      ctx.arc(sx, sy, pt.size * 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      // snow or default
      const nx = ((pt.x + Math.sin(t + pt.phase) * 22 + t * pt.vx * 0.5) % CANVAS_W + CANVAS_W) % CANVAS_W;
      const ny = ((pt.y + t * pt.vy) % CANVAS_H + CANVAS_H) % CANVAS_H;
      ctx.fillStyle = `rgba(226, 232, 240, ${pt.alpha * 0.7})`;
      ctx.fillRect(nx, ny, pt.size, pt.size);
    }
  }
}
