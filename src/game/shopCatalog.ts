import { FirearmId, FirearmUpgrades } from './types';

export interface ShopOffer {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  initialStock: number;
  category: 'medical' | 'ammo' | 'ordnance';
  requiresWeapon?: FirearmId;
}

export const SHOP_OFFERS: ShopOffer[] = [
  {
    id: 'green_herb',
    name: 'Green Herb',
    subtitle: 'Restores +55 Vitality (Combine ×2 for Full Pack)',
    price: 55,
    initialStock: 8,
    category: 'medical',
  },
  {
    id: 'first_aid',
    name: 'First Aid Spray',
    subtitle: 'Immediate 100% Full Vitality Restore',
    price: 140,
    initialStock: 4,
    category: 'medical',
  },
  {
    id: 'ammo_pistol',
    name: '9mm Tactical Rounds (×6)',
    subtitle: 'Rationed 9mm handgun box',
    price: 60,
    initialStock: 6,
    category: 'ammo',
    requiresWeapon: 'pistol',
  },
  {
    id: 'ammo_shotgun',
    name: '12G Buckshot Shells (×3)',
    subtitle: 'Heavy buckshot shells for 12G Pump',
    price: 95,
    initialStock: 5,
    category: 'ammo',
    requiresWeapon: 'shotgun',
  },
  {
    id: 'ammo_revolver',
    name: '.357 Magnum Rounds (×3)',
    subtitle: 'Armor-piercing magnum cartridges',
    price: 155,
    initialStock: 4,
    category: 'ammo',
    requiresWeapon: 'revolver',
  },
  {
    id: 'ammo_sniper',
    name: '7.62mm Rifle Rounds (×3)',
    subtitle: 'Match-grade bolt-action rifle cartridges',
    price: 165,
    initialStock: 4,
    category: 'ammo',
    requiresWeapon: 'sniper',
  },
  {
    id: 'grenade',
    name: 'M67 Frag Grenade (×1)',
    subtitle: 'High-explosive fragmentation charge',
    price: 135,
    initialStock: 4,
    category: 'ordnance',
  },
  {
    id: 'molotov',
    name: 'Molotov Cocktail (×1)',
    subtitle: 'Ignites lingering 5-second burn zone',
    price: 110,
    initialStock: 4,
    category: 'ordnance',
  },
];

export type UpgradeStat = keyof FirearmUpgrades;

export const UPGRADE_TIERS: Record<UpgradeStat, [number, number, number]> = {
  firepower: [120, 210, 320],
  capacity: [100, 180, 280],
  reload: [90, 160, 240],
};

export const FIREARM_META: Record<
  FirearmId,
  { name: string; baseCap: number; capBonuses: [number, number, number, number] }
> = {
  pistol: { name: '9mm Tactical Handgun', baseCap: 8, capBonuses: [0, 2, 4, 6] },
  shotgun: { name: '12G Pump Shotgun', baseCap: 4, capBonuses: [0, 1, 2, 4] },
  revolver: { name: '.357 Magnum Revolver', baseCap: 6, capBonuses: [0, 1, 2, 3] },
  sniper: { name: 'Bolt-Action Sniper Rifle', baseCap: 5, capBonuses: [0, 1, 2, 4] },
};
