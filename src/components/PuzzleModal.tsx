import React, { useState } from 'react';
import { Clock, Compass, Gauge, LockOpen, Radio, X } from 'lucide-react';
import { PuzzleId } from '../game/types';

interface PuzzleModalProps {
  puzzleId: PuzzleId;
  onSolve: (puzzleId: PuzzleId) => void;
  onClose: () => void;
}

const ROMAN_HOURS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const CRESTS = ['SUN', 'MOON', 'STAR'] as const;
const MINUTES = ['00', '15', '30', '45'] as const;
const BEASTS = ['EAGLE', 'WOLF', 'SERPENT', 'SKULL'] as const;
const RADIO_CHANNELS = ['01', '02', '03', '04', '05', '06'] as const;
const RADIO_BANDS = ['A', 'B', 'C', 'D'] as const;
const RADIO_SQUELCH = ['60', '66', '72', '78'] as const;

export const PuzzleModal: React.FC<PuzzleModalProps> = ({ puzzleId, onSolve, onClose }) => {
  // Clock Puzzle State
  const [hourIdx, setHourIdx] = useState(11); // XII
  const [crestIdx, setCrestIdx] = useState(0); // SUN
  const [minIdx, setMinIdx] = useState(0); // 00

  // Crest Dial Puzzle State
  const [dialSlots, setDialSlots] = useState<[number, number, number]>([0, 0, 0]);

  // Reactor Valve Puzzle State
  const [valves, setValves] = useState<[number, number, number]>([1, 1, 1]);

  // Convoy Radio Relay Puzzle State
  const [radioChanIdx, setRadioChanIdx] = useState(0); // 01
  const [radioBandIdx, setRadioBandIdx] = useState(0); // A
  const [radioSquelchIdx, setRadioSquelchIdx] = useState(0); // 60

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cycle = (val: number, delta: number, len: number) => (val + delta + len) % len;

  const handleAttempt = () => {
    if (puzzleId === 'clock_puzzle') {
      const ok =
        ROMAN_HOURS[hourIdx] === 'IV' &&
        CRESTS[crestIdx] === 'MOON' &&
        MINUTES[minIdx] === '45';
      if (ok) {
        onSolve('clock_puzzle');
      } else {
        setErrorMsg('The brass gears click hollowly. Check the 1F Horology Ledger.');
      }
    } else if (puzzleId === 'crest_dial_puzzle') {
      const ok =
        BEASTS[dialSlots[0]] === 'SERPENT' &&
        BEASTS[dialSlots[1]] === 'WOLF' &&
        BEASTS[dialSlots[2]] === 'EAGLE';
      if (ok) {
        onSolve('crest_dial_puzzle');
      } else {
        setErrorMsg('The stone crests refuse to lock. Check the Cemetery Mausoleum rubbing.');
      }
    } else if (puzzleId === 'radio_relay_puzzle') {
      const ok =
        RADIO_CHANNELS[radioChanIdx] === '04' &&
        RADIO_BANDS[radioBandIdx] === 'B' &&
        RADIO_SQUELCH[radioSquelchIdx] === '72';
      if (ok) {
        onSolve('radio_relay_puzzle');
      } else {
        setErrorMsg('Dead static. Check the Convoy Radio Cipher Sheet by the crashed truck.');
      }
    } else {
      const ok = valves[0] === 3 && valves[1] === 1 && valves[2] === 4;
      if (ok) {
        onSolve('reactor_valve_puzzle');
      } else {
        setErrorMsg('Pressure mismatch! Check the 3F Reactor Calibration Sheet.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-4">
      <div className="w-full max-w-lg border border-amber-500/45 bg-[#080c11] p-6 text-zinc-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            {puzzleId === 'clock_puzzle' ? (
              <Clock className="h-5 w-5 text-amber-400" />
            ) : puzzleId === 'crest_dial_puzzle' ? (
              <Compass className="h-5 w-5 text-amber-400" />
            ) : puzzleId === 'radio_relay_puzzle' ? (
              <Radio className="h-5 w-5 text-amber-400" />
            ) : (
              <Gauge className="h-5 w-5 text-emerald-400" />
            )}
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-400 uppercase">
                {puzzleId === 'radio_relay_puzzle'
                  ? 'Rescue Convoy · Encrypted Frequency'
                  : 'Mechanical Lock · Puzzle Mechanism'}
              </div>
              <h2 className="text-lg font-bold tracking-wide text-white">
                {puzzleId === 'clock_puzzle'
                  ? 'Ashwood Grandfather Clock'
                  : puzzleId === 'crest_dial_puzzle'
                    ? 'Three Beasts Crest Shrine'
                    : puzzleId === 'radio_relay_puzzle'
                      ? 'Convoy Emergency Field Radio'
                      : 'Bio-Reactor Pressure Console'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-zinc-700 bg-zinc-900 p-1.5 text-zinc-400 hover:border-zinc-500 hover:text-white"
            title="Close [Esc]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-zinc-400">
          {puzzleId === 'clock_puzzle'
            ? 'Align the Hour hand, Celestial Crest, and Minute dial to release the hidden Garden Key compartment.'
            : puzzleId === 'crest_dial_puzzle'
              ? 'Rotate the three obsidian beast medallions into their carved epitaph order to release the 4F Vault Keycard.'
              : puzzleId === 'radio_relay_puzzle'
                ? 'Dial in the emergency rescue channel, band, and squelch to broadcast the override and unseal the Frozen Mill Barn.'
                : 'Calibrate Primary, Coolant, and Purge containment valves to unseal the 5F Rooftop Helipad Airlock.'}
        </p>

        {/* Interactive Controls per Puzzle */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {puzzleId === 'clock_puzzle' && (
            <>
              <DialCard
                label="HOUR"
                value={ROMAN_HOURS[hourIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setHourIdx((v) => cycle(v, -1, ROMAN_HOURS.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setHourIdx((v) => cycle(v, 1, ROMAN_HOURS.length));
                }}
              />
              <DialCard
                label="CREST"
                value={CRESTS[crestIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setCrestIdx((v) => cycle(v, -1, CRESTS.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setCrestIdx((v) => cycle(v, 1, CRESTS.length));
                }}
              />
              <DialCard
                label="MINUTE"
                value={MINUTES[minIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setMinIdx((v) => cycle(v, -1, MINUTES.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setMinIdx((v) => cycle(v, 1, MINUTES.length));
                }}
              />
            </>
          )}

          {puzzleId === 'crest_dial_puzzle' &&
            ['FIRST (MOSS)', 'SECOND (MOON)', 'THIRD (STORM)'].map((lbl, idx) => (
              <DialCard
                key={lbl}
                label={lbl}
                value={BEASTS[dialSlots[idx]]}
                onPrev={() => {
                  setErrorMsg(null);
                  setDialSlots((prev) => {
                    const next = [...prev] as [number, number, number];
                    next[idx] = cycle(next[idx], -1, BEASTS.length);
                    return next;
                  });
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setDialSlots((prev) => {
                    const next = [...prev] as [number, number, number];
                    next[idx] = cycle(next[idx], 1, BEASTS.length);
                    return next;
                  });
                }}
              />
            ))}

          {puzzleId === 'radio_relay_puzzle' && (
            <>
              <DialCard
                label="CHANNEL"
                value={RADIO_CHANNELS[radioChanIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setRadioChanIdx((v) => cycle(v, -1, RADIO_CHANNELS.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setRadioChanIdx((v) => cycle(v, 1, RADIO_CHANNELS.length));
                }}
              />
              <DialCard
                label="BAND"
                value={RADIO_BANDS[radioBandIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setRadioBandIdx((v) => cycle(v, -1, RADIO_BANDS.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setRadioBandIdx((v) => cycle(v, 1, RADIO_BANDS.length));
                }}
              />
              <DialCard
                label="SQUELCH"
                value={RADIO_SQUELCH[radioSquelchIdx]}
                onPrev={() => {
                  setErrorMsg(null);
                  setRadioSquelchIdx((v) => cycle(v, -1, RADIO_SQUELCH.length));
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setRadioSquelchIdx((v) => cycle(v, 1, RADIO_SQUELCH.length));
                }}
              />
            </>
          )}

          {puzzleId === 'reactor_valve_puzzle' &&
            ['PRIMARY', 'COOLANT', 'PURGE'].map((lbl, idx) => (
              <DialCard
                key={lbl}
                label={lbl}
                value={String(valves[idx])}
                onPrev={() => {
                  setErrorMsg(null);
                  setValves((prev) => {
                    const next = [...prev] as [number, number, number];
                    next[idx] = next[idx] <= 1 ? 5 : next[idx] - 1;
                    return next;
                  });
                }}
                onNext={() => {
                  setErrorMsg(null);
                  setValves((prev) => {
                    const next = [...prev] as [number, number, number];
                    next[idx] = next[idx] >= 5 ? 1 : next[idx] + 1;
                    return next;
                  });
                }}
              />
            ))}
        </div>

        {errorMsg && (
          <div className="mt-4 border border-red-500/45 bg-red-950/35 px-3 py-2 font-mono-tech text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-zinc-700 bg-zinc-900 px-4 py-2 font-mono-tech text-xs text-zinc-300 hover:border-zinc-500"
          >
            BACK [ESC]
          </button>
          <button
            type="button"
            onClick={handleAttempt}
            className="flex cursor-pointer items-center gap-2 border border-amber-500 bg-amber-600/90 px-5 py-2 font-mono-tech text-xs font-bold tracking-wider text-white uppercase hover:bg-amber-500"
          >
            <LockOpen className="h-3.5 w-3.5" />
            ENGAGE MECHANISM
          </button>
        </div>
      </div>
    </div>
  );
};

interface DialCardProps {
  label: string;
  value: string;
  onPrev: () => void;
  onNext: () => void;
}

const DialCard: React.FC<DialCardProps> = ({ label, value, onPrev, onNext }) => (
  <div className="flex flex-col items-center border border-zinc-800 bg-[#0c1219] p-3">
    <span className="font-mono-tech text-[10px] tracking-widest text-zinc-400 uppercase">{label}</span>
    <button
      type="button"
      onClick={onPrev}
      className="mt-2 w-full cursor-pointer border border-zinc-700 bg-zinc-900 py-1 font-mono-tech text-xs text-zinc-300 hover:border-amber-400 hover:text-amber-200"
    >
      ▲
    </button>
    <div className="my-2.5 font-mono-tech text-sm font-bold tracking-wider text-amber-300">{value}</div>
    <button
      type="button"
      onClick={onNext}
      className="w-full cursor-pointer border border-zinc-700 bg-zinc-900 py-1 font-mono-tech text-xs text-zinc-300 hover:border-amber-400 hover:text-amber-200"
    >
      ▼
    </button>
  </div>
);
