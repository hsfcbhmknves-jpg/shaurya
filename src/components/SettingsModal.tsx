import React, { useEffect, useState } from 'react';
import {
  Camera,
  HardDrive,
  Keyboard,
  Monitor,
  Play,
  RotateCcw,
  Save,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CameraPerspective,
  GameHudSnapshot,
  GameSettings,
  GraphicsQuality,
  KeyBindingAction,
} from '../game/types';

interface SettingsModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
  onUpdateSettings: (
    partial: Partial<Omit<GameSettings, 'keyBindings'>> & {
      keyBindings?: Partial<Record<KeyBindingAction, string>>;
    }
  ) => void;
  onResetKeyBindings: () => void;
  onManualSave: (slotNum: 1 | 2 | 3) => void;
  onLoadSave: (slotId: string) => void;
}

type SettingsTab = 'display' | 'audio' | 'controls' | 'saves';

const KEY_LABELS: Array<{ action: KeyBindingAction; label: string; hint?: string }> = [
  { action: 'moveForward', label: 'Move Forward' },
  { action: 'moveBackward', label: 'Move Backward' },
  { action: 'moveLeft', label: 'Strafe Left' },
  { action: 'moveRight', label: 'Strafe Right' },
  { action: 'sprint', label: 'Sprint' },
  { action: 'aim', label: 'Aim / Scope', hint: 'Also Right Mouse' },
  { action: 'fire', label: 'Attack / Shoot', hint: 'Also Left Mouse' },
  { action: 'reload', label: 'Reload Firearm' },
  { action: 'interact', label: 'Interact / Doors / Search' },
  { action: 'heal', label: 'Quick Heal (Herb / Spray)' },
  { action: 'inventory', label: 'Open Attaché Inventory' },
  { action: 'map', label: 'Open Tactical Map' },
  { action: 'toggleView', label: 'Toggle 1st / 3rd Person' },
];

function formatKeyCode(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'ShiftLeft') return 'L-Shift';
  if (code === 'ShiftRight') return 'R-Shift';
  if (code === 'ControlLeft') return 'L-Ctrl';
  if (code === 'ControlRight') return 'R-Ctrl';
  if (code === 'Space') return 'Spacebar';
  return code;
}

function formatDateTime(ts: number): string {
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '--:--';
  }
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  snapshot,
  onClose,
  onUpdateSettings,
  onResetKeyBindings,
  onManualSave,
  onLoadSave,
}) => {
  const [tab, setTab] = useState<SettingsTab>('display');
  const [rebinding, setRebinding] = useState<KeyBindingAction | null>(null);

  const settings = snapshot.settings;
  const canSaveNow = snapshot.phase === 'playing' || snapshot.phase === 'paused';

  useEffect(() => {
    if (!rebinding) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebinding(null);
        return;
      }
      onUpdateSettings({
        keyBindings: { [rebinding]: e.code },
      });
      setRebinding(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [rebinding, onUpdateSettings]);

  const manualSaves = snapshot.saveSlots.filter((s) => !s.isAutoSave);
  const autoSaves = snapshot.saveSlots
    .filter((s) => s.isAutoSave)
    .sort((a, b) => b.savedAt - a.savedAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 md:p-6"
      role="dialog"
      aria-label="System Settings and Save Management"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden border border-zinc-700 bg-[#070a0e] text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-[#0a0f15] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center border border-amber-500/45 bg-amber-950/40 text-amber-300">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-400 uppercase">
                Biohazard Survival Options
              </div>
              <h2 className="text-sm font-bold tracking-wider text-white uppercase">
                Settings, Controls &amp; Save Slots
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-mono-tech text-xs font-semibold text-zinc-200 hover:border-amber-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            CLOSE
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-1.5 border-b border-zinc-800 bg-[#080c12] px-5 py-2.5">
          {(
            [
              { id: 'display', label: 'Display & Camera', icon: Monitor },
              { id: 'audio', label: 'Audio', icon: Volume2 },
              { id: 'controls', label: 'Key Bindings', icon: Keyboard },
              { id: 'saves', label: 'Save / Load', icon: HardDrive },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRebinding(null);
                  setTab(item.id);
                }}
                className={`flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 font-mono-tech text-xs font-bold tracking-wider uppercase transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'display' && (
            <div className="space-y-5">
              {/* Camera Perspective */}
              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-mono-tech text-xs font-bold text-zinc-100 uppercase">
                      <Camera className="h-4 w-4 text-emerald-400" />
                      Camera Perspective
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Switch anytime during gameplay with{' '}
                      <span className="font-mono-tech text-emerald-300">
                        [{formatKeyCode(settings.keyBindings.toggleView)}]
                      </span>
                      .
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {(
                      [
                        { id: 'first_person', label: 'First-Person' },
                        { id: 'third_person', label: 'Third-Person' },
                      ] as Array<{ id: CameraPerspective; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ perspective: opt.id })}
                        className={`cursor-pointer border px-3.5 py-2 font-mono-tech text-xs font-bold uppercase ${
                          settings.perspective === opt.id
                            ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                            : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Weapon Visibility Toggle */}
              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tech text-xs font-bold text-zinc-100 uppercase">
                      Weapon Viewmodel Visibility
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Hide the weapon mesh on screen for clean survival horror immersion (default: Hidden).
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showWeapon: false })}
                      className={`cursor-pointer border px-3.5 py-2 font-mono-tech text-xs font-bold uppercase ${
                        !settings.showWeapon
                          ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      Hidden
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ showWeapon: true })}
                      className={`cursor-pointer border px-3.5 py-2 font-mono-tech text-xs font-bold uppercase ${
                        settings.showWeapon
                          ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      Visible
                    </button>
                  </div>
                </div>
              </div>

              {/* Graphics Quality */}
              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tech text-xs font-bold text-zinc-100 uppercase">
                      Graphics Quality
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Controls shadow resolution and pixel density. Medium is tuned for smooth 60 FPS.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onUpdateSettings({ quality: q })}
                        className={`cursor-pointer border px-3.5 py-2 font-mono-tech text-xs font-bold uppercase ${
                          settings.quality === q
                            ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                            : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-500'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="border border-zinc-800 bg-[#0b1016] p-4">
                  <div className="flex items-center justify-between font-mono-tech text-xs">
                    <span className="font-bold text-zinc-200 uppercase">Field of View</span>
                    <span className="text-emerald-400 tabular-nums">{settings.fov}°</span>
                  </div>
                  <input
                    type="range"
                    min={55}
                    max={95}
                    step={1}
                    value={settings.fov}
                    onChange={(e) => onUpdateSettings({ fov: Number(e.target.value) })}
                    className="mt-3 w-full accent-emerald-400"
                  />
                </div>

                <div className="border border-zinc-800 bg-[#0b1016] p-4">
                  <div className="flex items-center justify-between font-mono-tech text-xs">
                    <span className="font-bold text-zinc-200 uppercase">Brightness / Exposure</span>
                    <span className="text-emerald-400 tabular-nums">
                      {Math.round(settings.brightness * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={70}
                    max={140}
                    step={2}
                    value={Math.round(settings.brightness * 100)}
                    onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) / 100 })}
                    className="mt-3 w-full accent-emerald-400"
                  />
                </div>

                <div className="border border-zinc-800 bg-[#0b1016] p-4">
                  <div className="flex items-center justify-between font-mono-tech text-xs">
                    <span className="font-bold text-zinc-200 uppercase">Hand Wobble / Sway</span>
                    <span className="text-amber-300 tabular-nums">
                      {Math.round(settings.handWobble * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(settings.handWobble * 100)}
                    onChange={(e) => onUpdateSettings({ handWobble: Number(e.target.value) / 100 })}
                    className="mt-3 w-full accent-amber-400"
                  />
                </div>

                <div className="border border-zinc-800 bg-[#0b1016] p-4">
                  <div className="flex items-center justify-between font-mono-tech text-xs">
                    <span className="font-bold text-zinc-200 uppercase">Mouse Sensitivity</span>
                    <span className="text-amber-300 tabular-nums">
                      {Math.round(settings.sensitivity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={200}
                    step={5}
                    value={Math.round(settings.sensitivity * 100)}
                    onChange={(e) => onUpdateSettings({ sensitivity: Number(e.target.value) / 100 })}
                    className="mt-3 w-full accent-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'audio' && (
            <div className="space-y-4">
              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono-tech text-xs font-bold text-zinc-100 uppercase">
                      Audio Output
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Mute all ambient horror drones, gunfire, and creature audio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ muted: !settings.muted })}
                    className={`flex cursor-pointer items-center gap-2 border px-4 py-2 font-mono-tech text-xs font-bold uppercase ${
                      settings.muted
                        ? 'border-red-500/60 bg-red-950/50 text-red-300'
                        : 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300'
                    }`}
                  >
                    {settings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    {settings.muted ? 'Muted' : 'Active'}
                  </button>
                </div>
              </div>

              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex items-center justify-between font-mono-tech text-xs">
                  <span className="font-bold text-zinc-200 uppercase">Master Volume</span>
                  <span className="text-emerald-400 tabular-nums">
                    {Math.round(settings.masterVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(settings.masterVolume * 100)}
                  onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) / 100 })}
                  className="mt-3 w-full accent-emerald-400"
                />
              </div>
            </div>
          )}

          {tab === 'controls' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border border-zinc-800 bg-[#0b1016] px-4 py-3">
                <div className="text-xs text-zinc-300">
                  Click any binding and press a keyboard key to rebind. Press{' '}
                  <span className="font-mono-tech text-amber-300">Esc</span> to cancel. Weapons 1–7 remain bound to keys 1–7.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRebinding(null);
                    onResetKeyBindings();
                  }}
                  className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-mono-tech text-xs font-semibold text-zinc-200 hover:border-amber-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {KEY_LABELS.map((item) => {
                  const isWaiting = rebinding === item.action;
                  const code = settings.keyBindings[item.action];
                  return (
                    <div
                      key={item.action}
                      className="flex items-center justify-between border border-zinc-800 bg-[#0b1016] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-xs font-semibold text-zinc-100">{item.label}</div>
                        {item.hint && (
                          <div className="font-mono-tech text-[10px] text-zinc-500">{item.hint}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setRebinding(isWaiting ? null : item.action)}
                        className={`min-w-[110px] cursor-pointer border px-3 py-1.5 text-center font-mono-tech text-xs font-bold uppercase ${
                          isWaiting
                            ? 'border-amber-400 bg-amber-950/70 text-amber-200'
                            : 'border-zinc-700 bg-zinc-900 text-emerald-300 hover:border-emerald-400'
                        }`}
                      >
                        {isWaiting ? 'Press Key...' : formatKeyCode(code)}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'saves' && (
            <div className="space-y-5">
              {/* Manual Save Triggers */}
              <div className="border border-zinc-800 bg-[#0b1016] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tech text-xs font-bold text-amber-300 uppercase">
                      Manual Save Slots (Max 3)
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {canSaveNow
                        ? 'Write your current position, health, inventory, and defeated bosses to disk.'
                        : 'Start a game session before saving to a manual slot.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {([1, 2, 3] as const).map((slotNum) => (
                      <button
                        key={slotNum}
                        type="button"
                        disabled={!canSaveNow}
                        onClick={() => onManualSave(slotNum)}
                        className="flex cursor-pointer items-center gap-1.5 border border-amber-500/50 bg-amber-950/40 px-3 py-1.5 font-mono-tech text-xs font-bold text-amber-200 hover:bg-amber-900/50 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/50 disabled:text-zinc-600"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save #{slotNum}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Auto-Save Checkpoints (Max 3) */}
              <div>
                <div className="mb-2 flex items-center justify-between font-mono-tech text-[11px] tracking-wider text-emerald-400 uppercase">
                  <span>Auto-Save Checkpoints (Limited to 3 Rotating)</span>
                  <span className="tabular-nums">{autoSaves.length} / 3</span>
                </div>
                {autoSaves.length === 0 ? (
                  <div className="border border-zinc-800 bg-[#0b1016] p-4 text-xs text-zinc-400">
                    No auto-saves recorded yet. Checkpoints automatically trigger at major districts, keys, and boss victories.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {autoSaves.map((slot) => {
                      const m = Math.floor(slot.elapsedSeconds / 60);
                      const s = String(slot.elapsedSeconds % 60).padStart(2, '0');
                      return (
                        <div
                          key={slot.slotId}
                          className="flex flex-wrap items-center justify-between gap-3 border border-emerald-500/30 bg-[#091014] px-4 py-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-zinc-100">{slot.label}</div>
                            <div className="mt-0.5 font-mono-tech text-[10px] text-zinc-400 tabular-nums">
                              {slot.roomName} [{slot.floor}] · HP {slot.hp}/{slot.maxHp} · {slot.lei} LEI ·{' '}
                              {m}:{s} · {formatDateTime(slot.savedAt)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onLoadSave(slot.slotId);
                              onClose();
                            }}
                            className="flex cursor-pointer items-center gap-1.5 border border-emerald-500/60 bg-emerald-950/60 px-3.5 py-1.5 font-mono-tech text-xs font-bold text-emerald-200 hover:bg-emerald-900/60"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Load
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Saved Manual Slots */}
              <div>
                <div className="mb-2 font-mono-tech text-[11px] tracking-wider text-amber-400 uppercase">
                  Saved Manual Files ({manualSaves.length} / 3)
                </div>
                {manualSaves.length === 0 ? (
                  <div className="border border-zinc-800 bg-[#0b1016] p-4 text-xs text-zinc-400">
                    No manual save files yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {manualSaves.map((slot) => {
                      const m = Math.floor(slot.elapsedSeconds / 60);
                      const s = String(slot.elapsedSeconds % 60).padStart(2, '0');
                      return (
                        <div
                          key={slot.slotId}
                          className="flex flex-wrap items-center justify-between gap-3 border border-amber-500/30 bg-[#100e09] px-4 py-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-amber-100">{slot.label}</div>
                            <div className="mt-0.5 font-mono-tech text-[10px] text-zinc-400 tabular-nums">
                              {slot.roomName} [{slot.floor}] · HP {slot.hp}/{slot.maxHp} · {slot.lei} LEI ·{' '}
                              {m}:{s} · {formatDateTime(slot.savedAt)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onLoadSave(slot.slotId);
                              onClose();
                            }}
                            className="flex cursor-pointer items-center gap-1.5 border border-amber-500/60 bg-amber-950/60 px-3.5 py-1.5 font-mono-tech text-xs font-bold text-amber-200 hover:bg-amber-900/60"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Load
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
