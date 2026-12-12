import React, { useState } from 'react';
import { ChevronRight, Film, SkipForward } from 'lucide-react';
import { CutsceneDef, CutsceneSlide } from '../game/types';

interface CutsceneModalProps {
  cutscene: CutsceneDef;
  onClose: () => void;
}

const MOOD_ACCENTS: Record<
  CutsceneSlide['mood'],
  { border: string; badge: string; glow: string; stroke: string }
> = {
  crimson: {
    border: 'border-red-500/45',
    badge: 'text-red-400',
    glow: '#991b1b',
    stroke: '#f87171',
  },
  blizzard: {
    border: 'border-sky-400/45',
    badge: 'text-sky-300',
    glow: '#0c4a6e',
    stroke: '#7dd3fc',
  },
  gold: {
    border: 'border-amber-400/45',
    badge: 'text-amber-300',
    glow: '#78350f',
    stroke: '#fcd34d',
  },
  emerald: {
    border: 'border-emerald-500/45',
    badge: 'text-emerald-300',
    glow: '#064e3b',
    stroke: '#6ee7b7',
  },
  obsidian: {
    border: 'border-zinc-500/50',
    badge: 'text-zinc-300',
    glow: '#27272a',
    stroke: '#d4d4d8',
  },
};

export const CutsceneModal: React.FC<CutsceneModalProps> = ({ cutscene, onClose }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = cutscene.slides[slideIdx] ?? cutscene.slides[0];
  const isLast = slideIdx >= cutscene.slides.length - 1;
  const mood = MOOD_ACCENTS[slide.mood];

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setSlideIdx((prev) => prev + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black p-4 md:p-8"
      role="dialog"
      aria-label={cutscene.title}
    >
      {/* Top Letterbox Header */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2.5">
          <Film className={`h-4 w-4 ${mood.badge}`} />
          <div>
            <div className={`font-mono-tech text-[10px] tracking-[0.25em] uppercase ${mood.badge}`}>
              {cutscene.chapter} · {cutscene.location}
            </div>
            <h2 className="text-sm font-bold tracking-wider text-zinc-100 uppercase">
              {cutscene.title}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-zinc-300 hover:border-zinc-500 hover:text-white"
        >
          <SkipForward className="h-3.5 w-3.5" />
          SKIP [ESC]
        </button>
      </div>

      {/* Center Atmospheric Silhouette Scene */}
      <div className="mx-auto my-4 flex w-full max-w-4xl flex-1 items-center justify-center overflow-hidden border border-zinc-800 bg-[#05070a]">
        <svg viewBox="0 0 800 320" className="h-full max-h-[340px] w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cs-glow" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor={mood.glow} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#040608" stopOpacity="0.98" />
            </radialGradient>
          </defs>
          <rect width="800" height="320" fill="url(#cs-glow)" />

          {/* Architectural Gothic Arches / City Skyline Silhouette */}
          <path
            d="M0 320 L0 190 L55 190 L55 110 L95 75 L135 110 L135 190 L210 190 L210 95 L260 95 L260 190 L355 190 L400 70 L445 190 L540 190 L540 105 L610 105 L610 190 L685 190 L685 85 L740 85 L740 190 L800 190 L800 320 Z"
            fill="#070a0e"
            stroke={mood.stroke}
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />

          {/* Subtle Snow / Spore Motes */}
          {[70, 150, 240, 310, 420, 510, 620, 710].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={55 + ((i * 37) % 180)}
              r={i % 2 === 0 ? 1.8 : 1.1}
              fill={mood.stroke}
              fillOpacity="0.45"
            />
          ))}

          {/* Ground Line & Emblem */}
          <line x1="80" y1="255" x2="720" y2="255" stroke={mood.stroke} strokeOpacity="0.25" strokeWidth="1" />
          <polygon
            points="400,126 426,142 426,172 400,188 374,172 374,142"
            fill="none"
            stroke={mood.stroke}
            strokeOpacity="0.4"
            strokeWidth="1.4"
          />
        </svg>
      </div>

      {/* Bottom Dialogue Box */}
      <div className={`mx-auto w-full max-w-4xl border ${mood.border} bg-[#080c11] p-5 shadow-2xl`}>
        <div className="flex items-center justify-between">
          <div>
            <span className={`font-mono-tech text-xs font-bold tracking-widest uppercase ${mood.badge}`}>
              {slide.speaker}
            </span>
            <span className="ml-2 font-mono-tech text-[10px] text-zinc-500 uppercase">
              · {slide.role}
            </span>
          </div>
          <span className="font-mono-tech text-[10px] text-zinc-500 tabular-nums">
            {slideIdx + 1} / {cutscene.slides.length}
          </span>
        </div>

        <p className="mt-2.5 min-h-[3.2rem] text-sm leading-relaxed text-zinc-100 md:text-base">
          “{slide.line}”
        </p>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="flex cursor-pointer items-center gap-1.5 border border-zinc-600 bg-zinc-900 px-5 py-2 font-mono-tech text-xs font-bold tracking-wider text-white uppercase hover:border-amber-400"
          >
            {isLast ? 'Continue' : 'Next'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
