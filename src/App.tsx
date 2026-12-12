/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { CutsceneModal } from './components/CutsceneModal';
import { GameHUD } from './components/GameHUD';
import { InventoryModal } from './components/InventoryModal';
import { PuzzleModal } from './components/PuzzleModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TacticalMapModal } from './components/TacticalMapModal';
import { NoteModal, PauseOrEndModal, TitleScreen } from './components/TitleAndModals';
import { ManorGameEngine } from './game/engine';
import { GameHudSnapshot } from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ManorGameEngine | null>(null);
  const [snapshot, setSnapshot] = useState<GameHudSnapshot | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new ManorGameEngine(container, (snap) => {
      setSnapshot(snap);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setExternalPause(mapOpen || inventoryOpen || settingsOpen);
  }, [mapOpen, inventoryOpen, settingsOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const eng = engineRef.current;
      if (!eng) return;
      const snap = eng.getSnapshot();

      if (e.code === 'Escape') {
        if (snap.activeCutscene) {
          eng.closeCutscene();
          return;
        }
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        if (inventoryOpen) {
          setInventoryOpen(false);
          return;
        }
        if (mapOpen) {
          setMapOpen(false);
          return;
        }
        if (
          !snap.activeNote &&
          !snap.activePuzzle &&
          !snap.activeShop &&
          (snap.phase === 'playing' || snap.phase === 'paused')
        ) {
          eng.togglePause();
        }
        return;
      }

      if (snap.phase === 'title' || snap.activeCutscene || settingsOpen) return;

      const mapKey = snap.settings.keyBindings.map;
      const invKey = snap.settings.keyBindings.inventory;

      if (e.code === mapKey || e.code === 'Tab') {
        e.preventDefault();
        if (
          !snap.activePuzzle &&
          !snap.activeNote &&
          !snap.activeShop &&
          (snap.phase === 'playing' || snap.phase === 'paused')
        ) {
          setInventoryOpen(false);
          setMapOpen((prev) => !prev);
        }
      } else if (e.code === invKey) {
        e.preventDefault();
        if (
          !snap.activePuzzle &&
          !snap.activeNote &&
          !snap.activeShop &&
          (snap.phase === 'playing' || snap.phase === 'paused')
        ) {
          setMapOpen(false);
          setInventoryOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapOpen, inventoryOpen, settingsOpen]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050709]">
      <div ref={mountRef} className="h-full w-full" />

      {snapshot?.phase === 'title' && !settingsOpen && (
        <TitleScreen
          hasAutoSave={snapshot.hasAutoSave}
          onStart={() => engineRef.current?.startGame()}
          onContinueAutoSave={() => engineRef.current?.continueFromAutoSave()}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {snapshot &&
        snapshot.phase === 'playing' &&
        !mapOpen &&
        !inventoryOpen &&
        !settingsOpen &&
        !snapshot.activeCutscene &&
        !snapshot.activeShop &&
        !snapshot.activePuzzle && (
          <GameHUD
            snapshot={snapshot}
            onOpenMap={() => {
              setInventoryOpen(false);
              setSettingsOpen(false);
              setMapOpen(true);
            }}
            onOpenInventory={() => {
              setMapOpen(false);
              setSettingsOpen(false);
              setInventoryOpen(true);
            }}
            onOpenSettings={() => {
              setMapOpen(false);
              setInventoryOpen(false);
              setSettingsOpen(true);
            }}
            onToggleView={() => engineRef.current?.togglePerspective()}
            onTogglePause={() => engineRef.current?.togglePause()}
            onToggleMute={() => engineRef.current?.toggleMute()}
            onUseHeal={(kind) => engineRef.current?.useHealingItem(kind)}
          />
        )}

      {snapshot && mapOpen && (
        <TacticalMapModal
          snapshot={snapshot}
          onClose={() => setMapOpen(false)}
          onEquipWeapon={(weapon) => engineRef.current?.equipWeapon(weapon)}
        />
      )}

      {snapshot && inventoryOpen && (
        <InventoryModal
          snapshot={snapshot}
          onClose={() => setInventoryOpen(false)}
          onEquipWeapon={(weapon) => engineRef.current?.equipWeapon(weapon)}
          onReloadWeapon={() => engineRef.current?.reloadWeapon()}
          onUseHeal={(kind) => engineRef.current?.useHealingItem(kind)}
          onCombineHerbs={() => engineRef.current?.combineHerbs()}
        />
      )}

      {snapshot?.activeShop && (
        <ShopModal
          snapshot={snapshot}
          onClose={() => engineRef.current?.closeShop()}
          onBuy={(offerId) => engineRef.current?.buyShopItem(offerId)}
          onUpgrade={(weaponId, stat) => engineRef.current?.upgradeFirearm(weaponId, stat)}
        />
      )}

      {snapshot?.activeNote && (
        <NoteModal
          note={snapshot.activeNote}
          onClose={() => engineRef.current?.closeNote()}
        />
      )}

      {snapshot?.activePuzzle && (
        <PuzzleModal
          puzzleId={snapshot.activePuzzle}
          onSolve={(pid) => engineRef.current?.solvePuzzle(pid)}
          onClose={() => engineRef.current?.closePuzzle()}
        />
      )}

      {snapshot?.activeCutscene && (
        <CutsceneModal
          cutscene={snapshot.activeCutscene}
          onClose={() => engineRef.current?.closeCutscene()}
        />
      )}

      {snapshot && settingsOpen && (
        <SettingsModal
          snapshot={snapshot}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={(partial) => engineRef.current?.updateSettings(partial)}
          onResetKeyBindings={() => engineRef.current?.resetKeyBindings()}
          onManualSave={(slotNum) => engineRef.current?.manualSave(slotNum)}
          onLoadSave={(slotId) => engineRef.current?.loadSave(slotId)}
        />
      )}

      {snapshot &&
        !mapOpen &&
        !inventoryOpen &&
        !settingsOpen &&
        !snapshot.activeCutscene &&
        (snapshot.phase === 'paused' ||
          snapshot.phase === 'gameover' ||
          snapshot.phase === 'victory') && (
          <PauseOrEndModal
            snapshot={snapshot}
            onResume={() => engineRef.current?.togglePause()}
            onRestart={() => {
              setMapOpen(false);
              setInventoryOpen(false);
              setSettingsOpen(false);
              engineRef.current?.startGame();
            }}
            onContinueAutoSave={() => {
              setMapOpen(false);
              setInventoryOpen(false);
              setSettingsOpen(false);
              engineRef.current?.continueFromAutoSave();
            }}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenMap={() => setMapOpen(true)}
            onOpenInventory={() => setInventoryOpen(true)}
          />
        )}
    </div>
  );
}
