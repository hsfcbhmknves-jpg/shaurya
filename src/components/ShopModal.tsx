import React, { useMemo, useState } from 'react';
import { Coins, Crosshair, Package, ShieldCheck, Sparkles, Wrench, X } from 'lucide-react';
import { FIREARM_META, SHOP_OFFERS, UPGRADE_TIERS, UpgradeStat } from '../game/shopCatalog';
import { FirearmId, GameHudSnapshot } from '../game/types';

interface ShopModalProps {
  snapshot: GameHudSnapshot;
  onClose: () => void;
  onBuy: (offerId: string) => void;
  onUpgrade: (weaponId: FirearmId, stat: UpgradeStat) => void;
}

const STAT_META: Array<{ key: UpgradeStat; label: string; desc: string }> = [
  { key: 'firepower', label: 'Firepower', desc: '+18% bullet damage per tier' },
  { key: 'capacity', label: 'Capacity', desc: 'Expands magazine round count' },
  { key: 'reload', label: 'Reload Speed', desc: '20% faster chamber & mag reload' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  snapshot,
  onClose,
  onBuy,
  onUpgrade,
}) => {
  const [tab, setTab] = useState<'supplies' | 'upgrades'>('supplies');
  const ownedSet = useMemo(() => new Set(snapshot.ownedWeapons), [snapshot.ownedWeapons]);
  const shopInfo = snapshot.activeShop;
  if (!shopInfo) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/86 p-3 md:p-6"
      role="dialog"
      aria-label="Merchant Emporium"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col border border-amber-500/45 bg-[#07090d] text-zinc-100 shadow-2xl">
        {/* Merchant Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/25 bg-[#0c0e14] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-amber-500/50 bg-amber-950/60 text-amber-300">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-400 uppercase">
                {shopInfo.subtitle}
              </div>
              <h2 className="text-base font-bold tracking-wider text-zinc-100 uppercase">
                {shopInfo.name}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
            <div className="flex items-center gap-2 border border-amber-500/40 bg-[#121009] px-3.5 py-1.5">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-zinc-400">PURSE:</span>
              <span className="font-bold text-amber-300 tabular-nums">
                {snapshot.lei.toLocaleString()} LEI
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex cursor-pointer items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 hover:border-amber-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              CLOSE [E / ESC]
            </button>
          </div>
        </div>

        {/* Greeting Banner */}
        <div className="border-b border-zinc-800 bg-[#090c11] px-5 py-2.5 text-xs italic text-amber-200/90">
          &ldquo;{shopInfo.greeting}&rdquo;
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 bg-[#080b10] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('supplies')}
            className={`flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 font-mono-tech text-xs font-bold tracking-wider uppercase ${
              tab === 'supplies'
                ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Supplies &amp; Munitions
          </button>
          <button
            type="button"
            onClick={() => setTab('upgrades')}
            className={`flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 font-mono-tech text-xs font-bold tracking-wider uppercase ${
              tab === 'upgrades'
                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            Weapon Tune-Up
          </button>
        </div>

        {/* Shop Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'supplies' ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {SHOP_OFFERS.map((offer) => {
                const remaining = snapshot.shopStock[offer.id] ?? 0;
                const soldOut = remaining <= 0;
                const missingWeapon = Boolean(
                  offer.requiresWeapon && !ownedSet.has(offer.requiresWeapon)
                );
                const cantAfford = snapshot.lei < offer.price;
                const disabled = soldOut || missingWeapon || cantAfford;

                const categoryTag =
                  offer.category === 'medical'
                    ? 'text-emerald-400 border-emerald-500/35 bg-emerald-950/35'
                    : offer.category === 'ammo'
                      ? 'text-sky-300 border-sky-500/35 bg-sky-950/35'
                      : 'text-orange-300 border-orange-500/35 bg-orange-950/35';

                let btnText = `BUY · ${offer.price} LEI`;
                if (soldOut) btnText = 'SOLD OUT';
                else if (missingWeapon && offer.requiresWeapon)
                  btnText = `REQUIRES ${FIREARM_META[offer.requiresWeapon].name.split(' ').slice(-1)[0].toUpperCase()}`;
                else if (cantAfford) btnText = `NEED ${offer.price} LEI`;

                return (
                  <div
                    key={offer.id}
                    className={`flex flex-col justify-between border p-4 ${
                      soldOut
                        ? 'border-zinc-900 bg-[#05070a] opacity-55'
                        : 'border-zinc-800 bg-[#0b0f15]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                        <span className={`border px-2 py-0.5 uppercase ${categoryTag}`}>
                          {offer.category}
                        </span>
                        <span
                          className={`tabular-nums ${
                            soldOut ? 'text-red-400' : 'text-zinc-400'
                          }`}
                        >
                          Stock Left: {remaining}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-zinc-100">{offer.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">{offer.subtitle}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
                      <span className="font-mono-tech text-xs font-bold text-amber-300 tabular-nums">
                        {offer.price.toLocaleString()} LEI
                      </span>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onBuy(offer.id)}
                        className="cursor-pointer border border-amber-500/60 bg-amber-950/60 px-3.5 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-amber-200 uppercase hover:bg-amber-900/70 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/70 disabled:text-zinc-500"
                      >
                        {btnText}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {(['pistol', 'shotgun', 'revolver', 'sniper'] as FirearmId[]).map((fwId) => {
                const meta = FIREARM_META[fwId];
                const owned = ownedSet.has(fwId);
                const upg = snapshot.upgrades[fwId];

                return (
                  <div
                    key={fwId}
                    className={`border p-4 ${
                      owned
                        ? 'border-zinc-700 bg-[#0b1017]'
                        : 'border-zinc-900 bg-[#05070a] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Crosshair
                          className={`h-4 w-4 ${owned ? 'text-emerald-400' : 'text-zinc-600'}`}
                        />
                        <div>
                          <h3 className="text-sm font-bold text-zinc-100">{meta.name}</h3>
                          <div className="font-mono-tech text-[10px] text-zinc-400 tabular-nums">
                            {owned
                              ? `Magazine Cap: ${meta.baseCap + meta.capBonuses[upg.capacity]} rounds`
                              : 'Weapon Not Yet Found'}
                          </div>
                        </div>
                      </div>
                      {owned && (
                        <span className="flex items-center gap-1 border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 font-mono-tech text-[10px] text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          OWNED
                        </span>
                      )}
                    </div>

                    <div className="mt-3 space-y-3">
                      {STAT_META.map((st) => {
                        const lvl = upg[st.key];
                        const maxed = lvl >= 3;
                        const cost = maxed ? 0 : UPGRADE_TIERS[st.key][lvl];
                        const canAfford = snapshot.lei >= cost;
                        return (
                          <div
                            key={st.key}
                            className="flex items-center justify-between gap-3 border border-zinc-800/80 bg-[#070a0f] px-3 py-2"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono-tech text-xs font-bold text-zinc-200">
                                  {st.label}
                                </span>
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3].map((pip) => (
                                    <span
                                      key={pip}
                                      className={`inline-block h-2 w-3 border ${
                                        lvl >= pip
                                          ? 'border-emerald-400 bg-emerald-400'
                                          : 'border-zinc-700 bg-zinc-900'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <div className="text-[11px] text-zinc-500">{st.desc}</div>
                            </div>

                            <button
                              type="button"
                              disabled={!owned || maxed || !canAfford}
                              onClick={() => onUpgrade(fwId, st.key)}
                              className="flex shrink-0 cursor-pointer items-center gap-1 border border-emerald-500/55 bg-emerald-950/55 px-2.5 py-1.5 font-mono-tech text-[10px] font-bold tracking-wider text-emerald-200 uppercase hover:bg-emerald-900/70 disabled:cursor-default disabled:border-zinc-800 disabled:bg-zinc-900/70 disabled:text-zinc-500 tabular-nums"
                            >
                              <Sparkles className="h-3 w-3" />
                              {!owned ? 'LOCKED' : maxed ? 'MAX LV.3' : `${cost} LEI`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
