/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { InventoryModal } from './components/InventoryModal';
import { PuzzleModal } from './components/PuzzleModal';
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
    engineRef.current?.setExternalPause(mapOpen || inventoryOpen);
  }, [mapOpen, inventoryOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const eng = engineRef.current;
      if (!eng) return;
      const snap = eng.getSnapshot();
      if (snap.phase === 'title') return;

      if (e.code === 'KeyM' || e.code === 'Tab') {
        e.preventDefault();
        if (!snap.activePuzzle && !snap.activeNote && (snap.phase === 'playing' || snap.phase === 'paused')) {
          setInventoryOpen(false);
          setMapOpen((prev) => !prev);
        }
      } else if (e.code === 'KeyI') {
        e.preventDefault();
        if (!snap.activePuzzle && !snap.activeNote && (snap.phase === 'playing' || snap.phase === 'paused')) {
          setMapOpen(false);
          setInventoryOpen((prev) => !prev);
        }
      } else if (e.code === 'Escape') {
        if (inventoryOpen) {
          setInventoryOpen(false);
        } else if (mapOpen) {
          setMapOpen(false);
        } else if (
          !snap.activeNote &&
          !snap.activePuzzle &&
          (snap.phase === 'playing' || snap.phase === 'paused')
        ) {
          eng.togglePause();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapOpen, inventoryOpen]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050709]">
      <div ref={mountRef} className="h-full w-full" />

      {snapshot?.phase === 'title' && (
        <TitleScreen onStart={() => engineRef.current?.startGame()} />
      )}

      {snapshot &&
        snapshot.phase === 'playing' &&
        !mapOpen &&
        !inventoryOpen &&
        !snapshot.activePuzzle && (
          <GameHUD
            snapshot={snapshot}
            onOpenMap={() => {
              setInventoryOpen(false);
              setMapOpen(true);
            }}
            onOpenInventory={() => {
              setMapOpen(false);
              setInventoryOpen(true);
            }}
            onTogglePause={() => engineRef.current?.togglePause()}
            onToggleMute={() => engineRef.current?.toggleMute()}
            onUseHeal={(kind) => engineRef.current?.useHealingItem(kind)}
            onEquipWeapon={(weapon) => engineRef.current?.equipWeapon(weapon)}
          />
        )}

      {snapshot && mapOpen && (
        <TacticalMapModal snapshot={snapshot} onClose={() => setMapOpen(false)} />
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

      {snapshot &&
        !mapOpen &&
        !inventoryOpen &&
        (snapshot.phase === 'paused' ||
          snapshot.phase === 'gameover' ||
          snapshot.phase === 'victory') && (
          <PauseOrEndModal
            snapshot={snapshot}
            onResume={() => engineRef.current?.togglePause()}
            onRestart={() => {
              setMapOpen(false);
              setInventoryOpen(false);
              engineRef.current?.startGame();
            }}
            onOpenMap={() => setMapOpen(true)}
            onOpenInventory={() => setInventoryOpen(true)}
          />
        )}
    </div>
  );
}
