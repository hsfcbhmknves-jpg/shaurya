import React from 'react';
import {
  FileText,
  Gift,
  History,
  Map as MapIcon,
  Package,
  Play,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import { ROOMS } from '../game/mapData';
import { GameHudSnapshot, SurvivorActiveInfo } from '../game/types';

interface TitleScreenProps {
  hasAutoSave: boolean;
  onStart: () => void;
  onContinueAutoSave: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasAutoSave,
  onStart,
  onContinueAutoSave,
  onOpenSettings,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-r from-[#04070a]/94 via-[#04070a]/62 to-transparent p-8 md:p-14">
      <div className="font-mono-tech text-xs tracking-[0.28em] text-red-500/90 uppercase">
        Operation Winter Shroud · {ROOMS.length}-Sector Campaign · Dec 1998
      </div>

      <div className="max-w-xl">
        <div className="mb-4 flex items-center gap-3">
          <svg
            viewBox="0 0 48 48"
            className="h-11 w-11 text-red-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polygon points="24,3 43,14 43,34 24,45 5,34 5,14" strokeOpacity="0.65" />
            <circle cx="24" cy="24" r="7" />
            <path d="M24 9v8M24 31v8M11 16.5l7 4M30 27.5l7 4M37 16.5l-7 4M18 27.5l-7 4" />
          </svg>
          <span className="font-mono-tech text-xs tracking-[0.25em] text-zinc-400 uppercase">
            First &amp; Third-Person Survival Horror
          </span>
        </div>

        <h1 className="text-4xl font-black tracking-[0.06em] text-white uppercase sm:text-6xl">
          Ashwood <span className="text-red-500">Manor</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-300">
          December 1998. After a winter convoy ambush, Ethan Reed wakes unarmed inside snowbound Ashwood Valley to rescue Maya. Explore the Manor, Frozen Pond, Ruined Village &amp; Secret Chimney, Tall Lady Seraphina&apos;s Villa, 6-floor Ashwood Castle, R.P.D. Precinct, St. Jude Hospital, Central Train Station, and Mother Miranda&apos;s Fungal Sanctum before scaling the 5F Bio-Tower.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="flex cursor-pointer items-center gap-2.5 border border-red-500 bg-red-600 px-6 py-3.5 font-mono-tech text-sm font-bold tracking-[0.18em] text-white uppercase shadow-lg transition-colors hover:bg-red-500"
          >
            <Play className="h-4 w-4 fill-current" />
            New Campaign
          </button>

          {hasAutoSave && (
            <button
              type="button"
              onClick={onContinueAutoSave}
              className="flex cursor-pointer items-center gap-2 border border-emerald-500/70 bg-emerald-950/70 px-5 py-3.5 font-mono-tech text-xs font-bold tracking-widest text-emerald-200 uppercase hover:bg-emerald-900/70"
            >
              <History className="h-4 w-4" />
              Continue Checkpoint
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex cursor-pointer items-center gap-2 border border-zinc-600 bg-zinc-900/90 px-5 py-3.5 font-mono-tech text-xs font-bold tracking-widest text-zinc-200 uppercase hover:border-amber-400 hover:text-white"
          >
            <Settings className="h-4 w-4" />
            Settings &amp; Saves
          </button>
        </div>
      </div>

      <div className="font-mono-tech text-xs tracking-wider text-zinc-400">
        WASD Move · Shift Sprint · 1-7 Weapons · LMB Shoot · RMB/F Aim · E Interact · V 1P/3P View · I Inventory · M Map · Esc Pause
      </div>
    </div>
  );
};

interface NoteModalProps {
  note: { title: string; body: string[] };
  onClose: () => void;
}

export const NoteModal: React.FC<NoteModalProps> = ({ note, onClose }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-4">
    <div className="w-full max-w-lg border border-amber-500/40 bg-[#0b0e12] p-6 shadow-2xl">
      <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-amber-400 uppercase">
        <FileText className="h-4 w-4" />
        Recovered File
      </div>
      <h2 className="mt-2 text-lg font-bold tracking-wide text-zinc-100">{note.title}</h2>
      <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4 text-sm leading-relaxed text-zinc-300">
        {note.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer border border-amber-500/60 bg-amber-950/50 px-5 py-2 font-mono-tech text-xs font-semibold tracking-wider text-amber-200 hover:bg-amber-900/60"
        >
          CLOSE FILE [E / ESC]
        </button>
      </div>
    </div>
  </div>
);

interface SurvivorDialogModalProps {
  survivor: SurvivorActiveInfo;
  onClose: () => void;
}

export const SurvivorDialogModal: React.FC<SurvivorDialogModalProps> = ({
  survivor,
  onClose,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-4">
    <div className="w-full max-w-lg border border-emerald-500/45 bg-[#080d12] p-6 shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-emerald-400 uppercase">
          <Users className="h-4 w-4" />
          Survivor Encounter · {survivor.role}
        </div>
      </div>

      <h2 className="mt-2 text-xl font-bold tracking-wide text-white">{survivor.name}</h2>

      <div className="mt-4 space-y-2.5 border-t border-zinc-800 pt-4 text-sm leading-relaxed text-zinc-200">
        {survivor.lines.map((line, i) => (
          <p key={i} className="border-l-2 border-emerald-500/40 pl-3">
            “{line}”
          </p>
        ))}
      </div>

      {survivor.rewardGrantedNow ? (
        <div className="mt-4 flex items-center gap-2.5 border border-amber-500/50 bg-amber-950/35 px-3.5 py-2.5 font-mono-tech text-xs text-amber-200">
          <Gift className="h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <div className="text-[10px] tracking-widest text-amber-400 uppercase">
              Supplies Handed Over
            </div>
            <div className="font-bold">{survivor.rewardLabel}</div>
          </div>
        </div>
      ) : (
        <div className="mt-4 border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-xs text-zinc-400">
          “{survivor.postGiftLine}”
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer border border-emerald-500/60 bg-emerald-950/60 px-5 py-2 font-mono-tech text-xs font-bold tracking-wider text-emerald-200 uppercase hover:bg-emerald-900/60"
        >
          Continue [E / ESC]
        </button>
      </div>
    </div>
  </div>
);

interface PauseOrEndModalProps {
  snapshot: GameHudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onContinueAutoSave: () => void;
  onOpenSettings: () => void;
  onOpenMap: () => void;
  onOpenInventory: () => void;
}

export const PauseOrEndModal: React.FC<PauseOrEndModalProps> = ({
  snapshot,
  onResume,
  onRestart,
  onContinueAutoSave,
  onOpenSettings,
  onOpenMap,
  onOpenInventory,
}) => {
  const isVictory = snapshot.phase === 'victory';
  const isGameOver = snapshot.phase === 'gameover';
  const mins = Math.floor(snapshot.elapsedSeconds / 60);
  const secs = String(snapshot.elapsedSeconds % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-md border border-zinc-700 bg-[#080c10] p-7 shadow-2xl">
        <div className="flex items-center gap-2.5">
          {isVictory ? (
            <Trophy className="h-6 w-6 text-emerald-400" />
          ) : isGameOver ? (
            <ShieldAlert className="h-6 w-6 text-red-500" />
          ) : null}
          <h2
            className={`text-2xl font-black tracking-[0.12em] uppercase ${
              isVictory ? 'text-emerald-400' : isGameOver ? 'text-red-500' : 'text-zinc-100'
            }`}
          >
            {isVictory ? 'Evacuation Complete' : isGameOver ? 'You Are Dead' : 'Mission Paused'}
          </h2>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          {isVictory
            ? 'You survived Ashwood Manor, Tall Lady Seraphina, R.P.D. Precinct, St. Jude Hospital, Mother Miranda, and defeated Apex Tyrant T-04 to evacuate with Maya!'
            : isGameOver
              ? 'Vital signs flatlined in the Ashwood blizzard. Resume from your last checkpoint or adjust strategy with the Merchant.'
              : `${snapshot.missionTitle}: ${snapshot.objectiveText}`}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2 border-y border-zinc-800 py-4 text-center font-mono-tech">
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">Time</div>
            <div className="mt-1 text-sm font-bold text-zinc-100 tabular-nums">
              {mins}:{secs}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">Sectors</div>
            <div className="mt-1 text-sm font-bold text-emerald-400 tabular-nums">
              {snapshot.visitedRooms.length}/{ROOMS.length}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">Neutralized</div>
            <div className="mt-1 text-sm font-bold text-red-400 tabular-nums">{snapshot.kills}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {isGameOver && snapshot.hasAutoSave && (
            <button
              type="button"
              onClick={onContinueAutoSave}
              className="flex cursor-pointer items-center justify-center gap-2 border border-emerald-500 bg-emerald-600/90 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-white uppercase hover:bg-emerald-500"
            >
              <History className="h-3.5 w-3.5" />
              Continue From Last Auto-Save
            </button>
          )}

          {snapshot.phase === 'paused' && (
            <>
              <button
                type="button"
                onClick={onResume}
                className="flex cursor-pointer items-center justify-center gap-2 border border-emerald-500 bg-emerald-600/90 py-2.5 font-mono-tech text-xs font-bold tracking-widest text-white uppercase hover:bg-emerald-500"
              >
                <Play className="h-3.5 w-3.5" />
                Resume [Esc]
              </button>
              <button
                type="button"
                onClick={onOpenInventory}
                className="flex cursor-pointer items-center justify-center gap-2 border border-zinc-600 bg-zinc-900 py-2.5 font-mono-tech text-xs font-semibold tracking-widest text-zinc-200 uppercase hover:border-amber-400"
              >
                <Package className="h-3.5 w-3.5" />
                Attaché Inventory [I]
              </button>
              <button
                type="button"
                onClick={onOpenMap}
                className="flex cursor-pointer items-center justify-center gap-2 border border-zinc-600 bg-zinc-900 py-2.5 font-mono-tech text-xs font-semibold tracking-widest text-zinc-200 uppercase hover:border-emerald-400"
              >
                <MapIcon className="h-3.5 w-3.5" />
                Tactical Blueprint [M]
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex cursor-pointer items-center justify-center gap-2 border border-zinc-600 bg-zinc-900 py-2.5 font-mono-tech text-xs font-semibold tracking-widest text-zinc-200 uppercase hover:border-amber-400"
          >
            <Settings className="h-3.5 w-3.5" />
            Settings &amp; Save Slots
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex cursor-pointer items-center justify-center gap-2 border border-zinc-700 bg-zinc-900/90 py-2.5 font-mono-tech text-xs font-semibold tracking-widest text-zinc-200 uppercase hover:border-red-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isVictory || isGameOver ? 'Restart From Beginning' : 'Restart Run'}
          </button>
        </div>
      </div>
    </div>
  );
};
