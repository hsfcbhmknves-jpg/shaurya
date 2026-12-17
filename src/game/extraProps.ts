import {
  ContainerDef,
  DoorDef,
  EnemyDef,
  ItemDef,
  MerchantDef,
  PropDef,
  PuzzleStationDef,
  RoomDef,
  SurvivorDef,
  WallRect,
} from './types';

export interface ExtraPropsContext {
  rooms: RoomDef[];
  doors: DoorDef[];
  puzzles: PuzzleStationDef[];
  containers: ContainerDef[];
  merchants: MerchantDef[];
  survivors: SurvivorDef[];
  items: ItemDef[];
  enemies: EnemyDef[];
  baseProps: PropDef[];
  walls: WallRect[];
}

interface PlacedBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

const DEFAULT_EXTENT = { halfW: 0.65, halfD: 0.65, height: 1.5 };

const PROP_EXTENTS: Partial<Record<PropDef['kind'], { halfW: number; halfD: number; height: number }>> = {
  staircase: { halfW: 2.2, halfD: 3.4, height: 4.5 },
  cottage_staircase: { halfW: 1.4, halfD: 2.0, height: 3.8 },
  shutter: { halfW: 1.2, halfD: 0.25, height: 2.8 },
  banquet_table: { halfW: 1.05, halfD: 1.75, height: 0.9 },
  wood_table: { halfW: 0.65, halfD: 0.45, height: 0.8 },
  bookshelf_tall: { halfW: 0.98, halfD: 0.28, height: 2.6 },
  bookcase: { halfW: 1.25, halfD: 0.34, height: 2.65 },
  curio_cabinet: { halfW: 0.65, halfD: 0.3, height: 2.1 },
  grandfather_clock: { halfW: 0.45, halfD: 0.38, height: 2.4 },
  sofa: { halfW: 1.15, halfD: 0.55, height: 0.95 },
  armchair: { halfW: 0.52, halfD: 0.5, height: 1.0 },
  dining_chair: { halfW: 0.28, halfD: 0.28, height: 0.95 },
  wooden_bed: { halfW: 0.65, halfD: 1.1, height: 1.0 },
  typewriter_desk: { halfW: 1.1, halfD: 0.6, height: 1.1 },
  office_desk: { halfW: 0.85, halfD: 0.44, height: 1.15 },
  filing_cabinet: { halfW: 0.32, halfD: 0.36, height: 1.4 },
  locker: { halfW: 0.82, halfD: 0.38, height: 2.2 },
  wardrobe: { halfW: 0.78, halfD: 0.38, height: 2.3 },
  crate: { halfW: 0.5, halfD: 0.5, height: 0.75 },
  wooden_barrel: { halfW: 0.36, halfD: 0.36, height: 0.9 },
  pillar: { halfW: 0.45, halfD: 0.45, height: 4.0 },
  planter: { halfW: 1.1, halfD: 0.6, height: 1.2 },
  fireplace: { halfW: 1.35, halfD: 0.65, height: 2.6 },
  chandelier_stand: { halfW: 0.34, halfD: 0.34, height: 1.65 },
  candlestick_stand: { halfW: 0.32, halfD: 0.32, height: 1.5 },
  statue_bust: { halfW: 0.35, halfD: 0.35, height: 1.7 },
  pedestal: { halfW: 0.55, halfD: 0.55, height: 1.15 },
  rpd_statue: { halfW: 1.15, halfD: 1.15, height: 3.8 },
  village_shrine: { halfW: 0.75, halfD: 0.65, height: 1.8 },
  puzzle_shrine: { halfW: 0.75, halfD: 0.65, height: 1.8 },
  altar: { halfW: 1.4, halfD: 0.75, height: 1.2 },
  pew: { halfW: 1.3, halfD: 0.45, height: 1.0 },
  grand_piano: { halfW: 1.05, halfD: 0.92, height: 1.1 },
  piano_stool: { halfW: 0.3, halfD: 0.3, height: 0.55 },
  throne: { halfW: 0.75, halfD: 0.75, height: 2.2 },
  bio_tube: { halfW: 0.65, halfD: 0.65, height: 2.8 },
  lab_incubator: { halfW: 0.85, halfD: 0.5, height: 2.1 },
  morgue_table: { halfW: 0.55, halfD: 1.05, height: 1.0 },
  operating_table: { halfW: 0.6, halfD: 1.05, height: 1.0 },
  xray_lightbox: { halfW: 0.8, halfD: 0.2, height: 1.4 },
  hospital_bed: { halfW: 0.56, halfD: 1.05, height: 1.9 },
  wheelchair: { halfW: 0.34, halfD: 0.34, height: 1.1 },
  iv_stand: { halfW: 0.3, halfD: 0.3, height: 1.9 },
  medicine_cabinet: { halfW: 0.65, halfD: 0.35, height: 1.9 },
  curtain_screen: { halfW: 1.1, halfD: 0.2, height: 2.0 },
  gun_rack: { halfW: 0.85, halfD: 0.35, height: 1.85 },
  breaker_panel: { halfW: 0.75, halfD: 0.38, height: 1.9 },
  terminal: { halfW: 0.65, halfD: 0.55, height: 1.4 },
  radio_terminal: { halfW: 0.65, halfD: 0.55, height: 1.4 },
  gravestone: { halfW: 0.48, halfD: 0.26, height: 1.65 },
  mausoleum: { halfW: 1.6, halfD: 1.6, height: 2.8 },
  fountain: { halfW: 1.6, halfD: 1.6, height: 1.8 },
  stone_well: { halfW: 1.0, halfD: 1.0, height: 2.2 },
  forge_anvil: { halfW: 0.55, halfD: 0.4, height: 1.0 },
  market_stall: { halfW: 1.4, halfD: 0.8, height: 2.4 },
  lantern_post: { halfW: 0.26, halfD: 0.26, height: 2.4 },
  street_lamp: { halfW: 0.32, halfD: 0.32, height: 4.4 },
  waiting_bench: { halfW: 1.1, halfD: 0.3, height: 0.95 },
  ticket_counter: { halfW: 1.8, halfD: 0.6, height: 1.2 },
  vending_machine: { halfW: 0.58, halfD: 0.42, height: 2.0 },
  sandbag_barricade: { halfW: 1.05, halfD: 0.35, height: 0.72 },
  dumpster: { halfW: 0.98, halfD: 0.6, height: 1.25 },
  ammo_crate: { halfW: 0.5, halfD: 0.3, height: 0.45 },
  rescue_truck: { halfW: 2.6, halfD: 1.35, height: 2.2 },
  police_car: { halfW: 2.1, halfD: 0.98, height: 1.55 },
  train_car: { halfW: 8.5, halfD: 1.7, height: 3.4 },
  forklift: { halfW: 1.05, halfD: 1.45, height: 2.0 },
  mine_cart: { halfW: 0.9, halfD: 0.65, height: 1.1 },
  boat_wreck: { halfW: 2.3, halfD: 1.0, height: 1.5 },
  sewer_valve_wheel: { halfW: 0.75, halfD: 0.45, height: 1.6 },
  boiler_furnace: { halfW: 0.75, halfD: 0.65, height: 2.1 },
  gas_pump: { halfW: 0.55, halfD: 0.45, height: 1.9 },
  diner_booth: { halfW: 1.0, halfD: 0.9, height: 1.1 },
  jukebox: { halfW: 0.48, halfD: 0.55, height: 1.8 },
  helipad_beacon: { halfW: 0.5, halfD: 0.5, height: 0.6 },
  collapsed_roof: { halfW: 1.6, halfD: 1.1, height: 1.6 },
  chimney_hearth: { halfW: 1.2, halfD: 0.65, height: 3.4 },
  pond_water: { halfW: 5.0, halfD: 5.0, height: 0.8 },
  wooden_dock: { halfW: 3.6, halfD: 1.2, height: 0.4 },
  rug_runner: { halfW: 1.5, halfD: 2.0, height: 0.05 },
  blood_pool: { halfW: 0.8, halfD: 0.8, height: 0.03 },
  corpse_guard: { halfW: 0.8, halfD: 0.5, height: 0.3 },
  painting: { halfW: 0.8, halfD: 0.12, height: 1.5 },
};

const getExt = (kind: PropDef['kind']) => PROP_EXTENTS[kind] ?? DEFAULT_EXTENT;

// Open wall passages, arches, stair landings, ramps, chimney chutes, and docks that MUST stay unobstructed
const OPEN_PASSAGE_EXCLUSIONS: Array<{ x: number; z: number; minY: number; maxY: number; radius: number }> = [
  { x: 0, z: 4.0, minY: -0.5, maxY: 2.5, radius: 2.8 }, // Initial player spawn
  { x: 0, z: -4.0, minY: -0.5, maxY: 8.6, radius: 3.6 }, // Manor grand stair + landing
  { x: -2.6, z: -18.0, minY: -3.8, maxY: 2.5, radius: 2.8 }, // B1 hatch
  { x: -2.5, z: -26.0, minY: -3.8, maxY: -0.2, radius: 2.8 }, // B1 stairwell landing
  { x: 17.0, z: 10.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // Garden west <-> Pond
  { x: 29.0, z: 0.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Garden west <-> Plaza
  { x: 43.0, z: -5.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // Plaza <-> Garden east
  { x: 36.0, z: -18.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // Plaza <-> Graveyard
  { x: 36.0, z: -30.0, minY: -0.5, maxY: 2.5, radius: 2.8 }, // Graveyard <-> Overlook
  { x: 51.3, z: 6.0, minY: -0.5, maxY: 2.5, radius: 2.8 }, // Garden east <-> Village lane
  { x: 28.0, z: 26.0, minY: -0.5, maxY: 2.5, radius: 3.6 }, // Plaza <-> Village square
  { x: 58.0, z: 34.0, minY: -0.5, maxY: 2.5, radius: 3.6 }, // Village square <-> City avenue
  { x: 34.0, z: 44.0, minY: -0.5, maxY: 2.5, radius: 3.8 }, // Village square <-> South lane
  { x: 48.0, z: 66.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // South lane <-> Market
  { x: 58.0, z: 84.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Market <-> East lane
  { x: 38.0, z: 83.5, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Market <-> Common
  { x: 10.0, z: 89.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // Common <-> Orchard
  { x: -13.0, z: 26.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Pond <-> Hamlet
  { x: -12.0, z: 44.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Hamlet <-> Villa courtyard
  { x: -22.0, z: 34.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Hamlet <-> West road
  { x: -46.0, z: 34.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // West road <-> Outskirts
  { x: -34.0, z: 24.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // West road <-> Windmill
  { x: 12.0, z: 52.5, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Courtyard <-> South lane
  { x: 80.5, z: 94.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // East lane <-> Parish yard
  { x: 33.0, z: -60.0, minY: -0.5, maxY: 8.6, radius: 3.0 }, // Castle 1F/2F arch
  { x: 91.0, z: 11.4, minY: -0.5, maxY: 2.5, radius: 3.2 }, // R.P.D. Goddess plinth center
  { x: 102.5, z: 6.0, minY: -0.5, maxY: 5.5, radius: 3.6 }, // R.P.D. East stairs up to 2F
  { x: 79.0, z: 0.0, minY: -4.2, maxY: 1.5, radius: 3.6 }, // R.P.D. West stairs down to B1
  { x: 32.0, z: 74.5, minY: -4.2, maxY: 2.5, radius: 3.4 }, // Chimney secret basement chute
  { x: -32.0, z: -34.0, minY: -4.2, maxY: 2.0, radius: 3.0 }, // Quarry ramp mouth
  { x: -32.0, z: -20.0, minY: -0.5, maxY: 2.0, radius: 3.0 }, // Quarry ramp top
  { x: 24.2, z: 19.5, minY: -0.5, maxY: 6.5, radius: 3.0 }, // Caretaker spiral stairs
  { x: 59.0, z: 54.0, minY: -0.5, maxY: 2.5, radius: 3.0 }, // City -> South lane gap
  // World Expansion 6 Seam Passages & New Internal Archways / Ramps
  { x: -68.0, z: 34.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // West Outskirts <-> Dam Gorge
  { x: -68.0, z: -1.5, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Harbor <-> Sawmill Yard
  { x: 36.0, z: -74.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Castle <-> North Causeway
  { x: 80.5, z: 108.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Parish Yard <-> South Marsh
  { x: 148.0, z: 71.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // East Freight <-> Downtown
  { x: 136.0, z: -21.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Cryo-Annex <-> Factory
  { x: -78.0, z: 24.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Dam Gorge <-> Sawmill Yard
  { x: -82.0, z: -12.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Sawmill Yard <-> Hydro Dam Crest
  { x: -129.0, z: 3.0, minY: 3.8, maxY: 8.6, radius: 3.2 }, // Cable Upper <-> Observatory
  { x: 36.0, z: -98.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Causeway <-> Monastery Courtyard
  { x: 56.0, z: -86.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Causeway <-> Glacial Cemetery
  { x: 184.0, z: 76.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Downtown <-> Clocktower Plaza
  { x: 44.0, z: 125.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Shack <-> Carnival
  { x: 96.0, z: 122.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Marsh <-> Pier
  { x: 81.0, z: 136.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Marsh <-> Causeway
  { x: 44.0, z: 152.0, minY: -0.5, maxY: 2.5, radius: 3.2 }, // Carnival <-> Causeway
  { x: 70.0, z: 168.0, minY: -0.5, maxY: 2.5, radius: 3.4 }, // Causeway <-> Cape
  // Expansion Ramps & Stair Landings
  { x: -71.0, z: -48.0, minY: -4.2, maxY: 2.0, radius: 4.5 }, // Dam Control <-> B1 Turbine ramp
  { x: -139.0, z: 32.0, minY: -0.5, maxY: 6.5, radius: 4.5 }, // Cable-Car 1F <-> 2F ramp
  { x: 20.0, z: -132.0, minY: -0.5, maxY: 6.5, radius: 4.5 }, // Monastery 1F <-> 2F ramp
  { x: 52.0, z: -132.0, minY: -4.2, maxY: 2.0, radius: 4.5 }, // Monastery 1F <-> B1 ramp
  { x: 60.0, z: -128.0, minY: -4.2, maxY: 2.0, radius: 4.8 }, // Mausoleum 1F <-> B1 ramp
  { x: 84.0, z: -128.0, minY: -8.2, maxY: -1.8, radius: 4.8 }, // Catacomb B1 <-> B2 ramp
  { x: 207.0, z: 102.0, minY: -4.2, maxY: 2.0, radius: 5.0 }, // Subway 1F <-> B1 ramp
  { x: 209.0, z: -10.0, minY: -4.2, maxY: 2.0, radius: 5.0 }, // NEST Freight 1F <-> B1 ramp
  { x: 212.5, z: 12.0, minY: -8.2, maxY: -1.8, radius: 5.0 }, // NEST B1 <-> B2 ramp
  { x: 132.0, z: 152.0, minY: -4.2, maxY: 2.0, radius: 5.0 }, // Cannery 1F <-> B1 ramp
  { x: 237.0, z: 88.5, minY: -0.5, maxY: 11.0, radius: 2.8 }, // Clocktower Stair Entry
  { x: 37.5, z: 186.0, minY: -0.5, maxY: 11.0, radius: 3.0 }, // Lighthouse Stair Entry
];

type WallPlacementSpec = {
  kinds: PropDef['kind'][];
  step: number;
  floorMatch?: (room: RoomDef) => boolean;
};

function rotatedHalfExtents(hw: number, hd: number, rotY: number): { hx: number; hz: number } {
  const c = Math.abs(Math.cos(rotY));
  const s = Math.abs(Math.sin(rotY));
  return {
    hx: hw * c + hd * s,
    hz: hw * s + hd * c,
  };
}

function getZonePalette(room: RoomDef): {
  wallKinds: PropDef['kind'][];
  interiorKinds: PropDef['kind'][];
} {
  const id = room.id;
  if (id.startsWith('hospital_')) {
    if (id.includes('rooftop')) {
      return {
        wallKinds: ['sandbag_barricade', 'ammo_crate', 'crate', 'lantern_post'],
        interiorKinds: ['crate', 'ammo_crate', 'wooden_barrel'],
      };
    }
    return {
      wallKinds: ['hospital_bed', 'medicine_cabinet', 'wheelchair', 'iv_stand', 'filing_cabinet', 'waiting_bench', 'vending_machine'],
      interiorKinds: ['wheelchair', 'iv_stand', 'wood_table', 'dining_chair'],
    };
  }
  if (id.startsWith('rpd_')) {
    return {
      wallKinds: ['filing_cabinet', 'office_desk', 'locker', 'gun_rack', 'waiting_bench', 'statue_bust', 'ammo_crate'],
      interiorKinds: ['office_desk', 'wood_table', 'dining_chair', 'crate'],
    };
  }
  if (id.startsWith('station_') || id === 'train_station_hall' || id === 'train_platform') {
    if (id === 'train_platform') {
      return {
        wallKinds: ['waiting_bench', 'vending_machine', 'dumpster', 'crate', 'street_lamp', 'sandbag_barricade'],
        interiorKinds: ['crate', 'wooden_barrel', 'ammo_crate'],
      };
    }
    return {
      wallKinds: ['waiting_bench', 'vending_machine', 'filing_cabinet', 'locker', 'office_desk', 'crate', 'candlestick_stand'],
      interiorKinds: ['waiting_bench', 'wood_table', 'crate'],
    };
  }
  if (id.startsWith('villa_') || id === 'tall_lady_hall' || id === 'tall_lady_courtyard') {
    if (id === 'tall_lady_courtyard') {
      return {
        wallKinds: ['statue_bust', 'planter', 'street_lamp', 'candlestick_stand', 'wooden_barrel'],
        interiorKinds: ['statue_bust', 'planter'],
      };
    }
    if (id === 'villa_10f_roof') {
      return {
        wallKinds: ['statue_bust', 'candlestick_stand', 'planter', 'crate'],
        interiorKinds: ['crate', 'ammo_crate'],
      };
    }
    return {
      wallKinds: ['curio_cabinet', 'bookcase', 'candlestick_stand', 'statue_bust', 'armchair', 'sofa', 'wardrobe', 'grandfather_clock'],
      interiorKinds: ['wood_table', 'dining_chair', 'armchair', 'candlestick_stand'],
    };
  }
  if (id.startsWith('castle_')) {
    return {
      wallKinds: ['bookcase', 'candlestick_stand', 'statue_bust', 'curio_cabinet', 'wardrobe', 'wooden_barrel', 'crate', 'armchair'],
      interiorKinds: ['wood_table', 'dining_chair', 'candlestick_stand', 'crate'],
    };
  }
  if (id.startsWith('tower_') || id === 'umbrella_bunker_annex' || id.startsWith('b1_')) {
    if (id === 'tower_5f_helipad') {
      return {
        wallKinds: ['sandbag_barricade', 'ammo_crate', 'crate', 'breaker_panel'],
        interiorKinds: ['ammo_crate', 'crate'],
      };
    }
    return {
      wallKinds: ['filing_cabinet', 'lab_incubator', 'breaker_panel', 'terminal', 'ammo_crate', 'crate', 'locker'],
      interiorKinds: ['office_desk', 'crate', 'ammo_crate'],
    };
  }
  if (id === 'city_avenue' || id === 'east_freight_yard' || id === 'raccoon_gas_station') {
    return {
      wallKinds: ['sandbag_barricade', 'dumpster', 'vending_machine', 'street_lamp', 'crate', 'wooden_barrel', 'ammo_crate'],
      interiorKinds: ['sandbag_barricade', 'crate', 'wooden_barrel'],
    };
  }
  if (id === 'raccoon_diner') {
    return {
      wallKinds: ['diner_booth', 'vending_machine', 'wood_table', 'dining_chair', 'crate'],
      interiorKinds: ['wood_table', 'dining_chair'],
    };
  }
  if (id.startsWith('sewer_') || id.startsWith('quarry_') || id === 'secret_basement') {
    return {
      wallKinds: ['wooden_barrel', 'crate', 'ammo_crate', 'boiler_furnace', 'lantern_post'],
      interiorKinds: ['crate', 'wooden_barrel'],
    };
  }
  if (id === 'chapel_nave' || id === 'miranda_sanctum' || id === 'garden_graveyard' || id === 'frozen_overlook') {
    return {
      wallKinds: ['candlestick_stand', 'statue_bust', 'gravestone', 'lantern_post', 'pew', 'wooden_barrel'],
      interiorKinds: ['candlestick_stand', 'statue_bust', 'crate'],
    };
  }
  if (id === 'greenhouse' || id.startsWith('garden_')) {
    return {
      wallKinds: ['planter', 'lantern_post', 'statue_bust', 'wooden_barrel', 'crate', 'armchair'],
      interiorKinds: ['planter', 'wooden_barrel', 'crate'],
    };
  }
  if (
    id === 'snow_village_square' ||
    id.startsWith('village_') ||
    id === 'ruined_hamlet_west' ||
    id.startsWith('abandoned_house_') ||
    id === 'harbor_boardwalk' ||
    id === 'boathouse_shed'
  ) {
    if (room.isOutdoor) {
      return {
        wallKinds: ['wooden_barrel', 'crate', 'lantern_post', 'sandbag_barricade', 'dumpster', 'gravestone'],
        interiorKinds: ['wooden_barrel', 'crate', 'ammo_crate'],
      };
    }
    return {
      wallKinds: ['wood_table', 'armchair', 'wardrobe', 'wooden_barrel', 'crate', 'candlestick_stand', 'bookcase'],
      interiorKinds: ['wood_table', 'dining_chair', 'wooden_barrel'],
    };
  }
  // West Alpine Dam, Sawmill & Observatory
  if (
    id.startsWith('dam_') ||
    id.includes('sawmill') ||
    id === 'ranger_post' ||
    id === 'hydro_dam_wall' ||
    id === 'frozen_waterfall_cave' ||
    id.startsWith('alpine_') ||
    id === 'summit_observatory'
  ) {
    if (room.isOutdoor || id === 'frozen_waterfall_cave') {
      return {
        wallKinds: ['wooden_barrel', 'crate', 'ammo_crate', 'sandbag_barricade', 'lantern_post'],
        interiorKinds: ['wooden_barrel', 'crate', 'ammo_crate'],
      };
    }
    return {
      wallKinds: ['breaker_panel', 'filing_cabinet', 'terminal', 'locker', 'wood_table', 'ammo_crate', 'crate'],
      interiorKinds: ['wood_table', 'dining_chair', 'crate', 'ammo_crate'],
    };
  }
  // North Conservatory, Monastery & Catacombs
  if (
    id === 'castle_north_causeway' ||
    id === 'spencer_greenhouse_north' ||
    id === 'herbal_apothecary_lab' ||
    id.startsWith('monastery_') ||
    id === 'glacial_cemetery_north' ||
    id === 'ice_mausoleum' ||
    id.startsWith('catacomb_')
  ) {
    if (id === 'spencer_greenhouse_north' || id === 'herbal_apothecary_lab') {
      return {
        wallKinds: ['planter', 'curio_cabinet', 'bookcase', 'candlestick_stand', 'wood_table'],
        interiorKinds: ['planter', 'wood_table', 'dining_chair'],
      };
    }
    return {
      wallKinds: ['pew', 'candlestick_stand', 'statue_bust', 'gravestone', 'bookcase', 'lantern_post', 'wooden_barrel'],
      interiorKinds: ['candlestick_stand', 'statue_bust', 'crate', 'wooden_barrel'],
    };
  }
  // East Downtown, Clocktower, Subway, Factory & NEST
  if (
    id.startsWith('downtown_') ||
    id === 'ubcs_depot' ||
    id === 'raccoon_pharmacy_east' ||
    id === 'kendo_gunshop' ||
    id === 'clocktower_plaza' ||
    id.startsWith('clocktower_') ||
    id.startsWith('subway_')
  ) {
    if (room.isOutdoor) {
      return {
        wallKinds: ['sandbag_barricade', 'dumpster', 'vending_machine', 'street_lamp', 'crate', 'ammo_crate'],
        interiorKinds: ['sandbag_barricade', 'crate', 'wooden_barrel'],
      };
    }
    return {
      wallKinds: ['gun_rack', 'locker', 'medicine_cabinet', 'waiting_bench', 'filing_cabinet', 'grandfather_clock', 'candlestick_stand'],
      interiorKinds: ['wood_table', 'dining_chair', 'crate', 'ammo_crate'],
    };
  }
  if (id.startsWith('umbrella_') || id.startsWith('nest_')) {
    return {
      wallKinds: ['lab_incubator', 'breaker_panel', 'terminal', 'filing_cabinet', 'locker', 'ammo_crate', 'crate'],
      interiorKinds: ['office_desk', 'crate', 'ammo_crate'],
    };
  }
  // South Marsh, Carnival, Fishing Pier, Cannery, Lighthouse
  if (
    id.startsWith('marsh_') ||
    id === 'swamp_shack_safe' ||
    id.startsWith('carnival_') ||
    id.startsWith('fishing_') ||
    id.startsWith('boater_') ||
    id.startsWith('cannery_') ||
    id === 'smuggler_cove_b1' ||
    id.startsWith('cape_') ||
    id.startsWith('lighthouse_')
  ) {
    if (room.isOutdoor) {
      return {
        wallKinds: ['wooden_barrel', 'crate', 'lantern_post', 'sandbag_barricade', 'dumpster'],
        interiorKinds: ['wooden_barrel', 'crate', 'ammo_crate'],
      };
    }
    return {
      wallKinds: ['diner_booth', 'wooden_barrel', 'crate', 'curio_cabinet', 'wood_table', 'candlestick_stand', 'lantern_post'],
      interiorKinds: ['wood_table', 'dining_chair', 'wooden_barrel', 'crate'],
    };
  }
  // Ashwood Manor 1F / 2F interior rooms
  return {
    wallKinds: ['bookcase', 'curio_cabinet', 'candlestick_stand', 'statue_bust', 'armchair', 'sofa', 'wardrobe', 'filing_cabinet'],
    interiorKinds: ['wood_table', 'dining_chair', 'armchair', 'candlestick_stand'],
  };
}

function defaultSpec(ctx: ExtraPropsContext): WallPlacementSpec {
  return { kinds: ['crate', 'wooden_barrel'], step: 2.5 };
}

export function generateExtraProps(ctx: ExtraPropsContext): PropDef[] {
  const result: PropDef[] = [];
  const occupied: PlacedBox[] = [];
  const roomMap = new Map<string, RoomDef>(ctx.rooms.map((r) => [r.id, r]));

  const pushBox = (x: number, z: number, hw: number, hd: number, rotY: number, floorY: number, h: number) => {
    const { hx, hz } = rotatedHalfExtents(hw, hd, rotY);
    occupied.push({
      minX: x - hx,
      maxX: x + hx,
      minZ: z - hz,
      maxZ: z + hz,
      minY: floorY,
      maxY: floorY + h,
    });
  };

  // Seed occupied boxes with all existing BASE_PROPS
  for (const p of ctx.baseProps) {
    const r = roomMap.get(p.roomId);
    if (!r) continue;
    const def = getExt(p.kind);
    const hw = p.collider?.halfW ?? def.halfW;
    const hd = p.collider?.halfD ?? def.halfD;
    const h = p.collider?.height ?? def.height;
    // Note: baseProps colliders in engine.ts did not previously rotate halfW/halfD, use rotated extents safely
    pushBox(p.x, p.z, hw, hd, p.rotY ?? 0, r.floorY, h);
  }

  // Register CONTAINERS as occupied
  for (const c of ctx.containers) {
    const r = roomMap.get(c.roomId);
    if (!r) continue;
    const hw = c.collider?.halfW ?? 0.85;
    const hd = c.collider?.halfD ?? 0.55;
    pushBox(c.x, c.z, hw, hd, c.rotY ?? 0, r.floorY, 2.2);
  }

  // Register MERCHANTS, SURVIVORS, ITEMS, PUZZLES, ENEMIES exclusion zones when checking new props
  const entityPoints: Array<{ x: number; z: number; y: number; radius: number }> = [];
  for (const m of ctx.merchants) {
    const r = roomMap.get(m.roomId);
    entityPoints.push({ x: m.x, z: m.z, y: r ? r.floorY : 0, radius: 1.55 });
  }
  for (const s of ctx.survivors) {
    const r = roomMap.get(s.roomId);
    entityPoints.push({ x: s.x, z: s.z, y: r ? r.floorY : 0, radius: 1.4 });
  }
  for (const it of ctx.items) {
    const r = roomMap.get(it.roomId);
    entityPoints.push({ x: it.x, z: it.z, y: r ? r.floorY : 0, radius: 1.1 });
  }
  for (const puz of ctx.puzzles) {
    entityPoints.push({ x: puz.x, z: puz.z, y: puz.y, radius: 1.45 });
  }
  for (const en of ctx.enemies) {
    const r = roomMap.get(en.roomId);
    entityPoints.push({ x: en.x, z: en.z, y: r ? r.floorY : 0, radius: 1.1 });
  }

  const hitsWall = (minX: number, maxX: number, minZ: number, maxZ: number, minY: number, maxY: number): boolean => {
    const margin = 0.14;
    for (const w of ctx.walls) {
      if (w.maxY <= minY + 0.05 || w.minY >= maxY - 0.05) continue;
      if (
        maxX + margin > w.minX &&
        minX - margin < w.maxX &&
        maxZ + margin > w.minZ &&
        minZ - margin < w.maxZ
      ) {
        return true;
      }
    }
    return false;
  };

  const hitsDoorOrPassage = (x: number, z: number, hx: number, hz: number, floorY: number): boolean => {
    const pad = Math.max(hx, hz) + 2.45;
    for (const d of ctx.doors) {
      if (Math.abs(d.y - floorY) > 2.2) continue;
      const dx = x - d.x;
      const dz = z - d.z;
      if (dx * dx + dz * dz < pad * pad) return true;
    }
    for (const ex of OPEN_PASSAGE_EXCLUSIONS) {
      if (floorY < ex.minY - 0.2 || floorY > ex.maxY + 0.2) continue;
      const dx = x - ex.x;
      const dz = z - ex.z;
      const lim = ex.radius + Math.max(hx, hz);
      if (dx * dx + dz * dz < lim * lim) return true;
    }
    return false;
  };

  const hitsOccupied = (minX: number, maxX: number, minZ: number, maxZ: number, minY: number, maxY: number, gap = 0.18): boolean => {
    for (const b of occupied) {
      if (b.maxY <= minY + 0.05 || b.minY >= maxY - 0.05) continue;
      if (
        maxX + gap > b.minX &&
        minX - gap < b.maxX &&
        maxZ + gap > b.minZ &&
        minZ - gap < b.maxZ
      ) {
        return true;
      }
    }
    return false;
  };

  const hitsEntities = (x: number, z: number, hx: number, hz: number, floorY: number): boolean => {
    const r = Math.max(hx, hz);
    for (const e of entityPoints) {
      if (Math.abs(e.y - floorY) > 2.2) continue;
      const dx = x - e.x;
      const dz = z - e.z;
      const lim = e.radius + r;
      if (dx * dx + dz * dz < lim * lim) return true;
    }
    return false;
  };

  const inSpecialRoomExclusion = (room: RoomDef, x: number, z: number): boolean => {
    const id = room.id;
    // Skip central pond dock & deep basin
    if (id === 'garden_pond' && x >= -8.0 && x <= 5.5 && z >= 10.0 && z <= 22.0) return true;
    // Skip central locomotive track in frozen rail platform
    if (id === 'train_platform' && x >= 66.0 && x <= 105.0 && z >= 65.0 && z <= 74.5) return true;
    // Skip R.P.D. Main Hall stairways
    if (id === 'rpd_main_hall') {
      if (x >= 99.0 && z <= 17.5) return true;
      if (x <= 84.0 && z <= 9.5) return true;
    }
    if (id === 'rpd_stars_office' && x >= 99.5) return true;
    // Skip rooftop helipad landing pads
    if (id === 'tower_5f_helipad' || id === 'hospital_10f_rooftop' || id === 'villa_10f_roof') {
      const cx = (room.bounds.minX + room.bounds.maxX) * 0.5;
      const cz = (room.bounds.minZ + room.bounds.maxZ) * 0.5;
      if (Math.hypot(x - cx, z - cz) < 5.2) return true;
    }
    // Keep Manor 1F Banquet center clear around long table
    if (id === 'east_banquet' && x >= 9.5 && x <= 14.5 && z >= -1.8 && z <= 2.8) return true;
    // Keep Chapel central aisle clear
    if (id === 'chapel_nave' && z >= -27.4 && z <= -24.6) return true;
    // Keep Caretaker spiral stair clear
    if ((id === 'cottage_1f' || id === 'cottage_2f') && x >= 22.0 && x <= 26.2 && z >= 15.8 && z <= 23.0) return true;
    // Keep new expansion stair shafts & ramp lanes clear
    if (id === 'clocktower_1f_foyer' || id === 'clocktower_2f_gearroom' || id === 'clocktower_3f_belfry') {
      if (x >= 235.5) return true;
    }
    if (id === 'lighthouse_1f_base' || id === 'lighthouse_2f_keepers' || id === 'lighthouse_3f_beacon') {
      if (x >= 35.5) return true;
    }
    if (id === 'subway_concourse_b1' && x >= 186.0 && x <= 204.0 && z >= 76.0 && z <= 88.0) return true;
    return false;
  };

  const tryAddProp = (
    id: string,
    room: RoomDef,
    kind: PropDef['kind'],
    x: number,
    z: number,
    rotY: number,
    skipEntityCheck = false,
    omitCollider = false
  ): boolean => {
    const ext = getExt(kind);
    const { hx, hz } = rotatedHalfExtents(ext.halfW, ext.halfD, rotY);
    const rx = Math.round(x * 100) / 100;
    const rz = Math.round(z * 100) / 100;
    const wallPad = omitCollider ? 0.14 : 0.22;
    if (
      rx - hx < room.bounds.minX + wallPad ||
      rx + hx > room.bounds.maxX - wallPad ||
      rz - hz < room.bounds.minZ + wallPad ||
      rz + hz > room.bounds.maxZ - wallPad
    ) {
      return false;
    }
    const minY = room.floorY;
    const maxY = room.floorY + ext.height;
    if (maxY > room.ceilY - 0.15) return false;
    if (inSpecialRoomExclusion(room, rx, rz)) return false;
    if (!omitCollider && hitsWall(rx - hx, rx + hx, rz - hz, rz + hz, minY, maxY)) return false;
    if (hitsDoorOrPassage(rx, rz, hx, hz, minY)) return false;
    if (!omitCollider && hitsOccupied(rx - hx, rx + hx, rz - hz, rz + hz, minY, maxY, 0.14)) return false;
    if (!skipEntityCheck && !omitCollider && hitsEntities(rx, rz, hx, hz, minY)) return false;

    const prop: PropDef = {
      id,
      roomId: room.id,
      floor: room.floor,
      kind,
      x: rx,
      z: rz,
      rotY,
    };
    if (!omitCollider) {
      prop.collider = { halfW: ext.halfW, halfD: ext.halfD, height: ext.height };
      pushBox(rx, rz, ext.halfW, ext.halfD, rotY, minY, ext.height);
    }
    result.push(prop);
    return true;
  };

  // 1. Place the physical station props for the 14 new interactive puzzles that don't share an existing prop
  const puzzleProps: Array<{ id: string; roomId: string; kind: PropDef['kind']; x: number; z: number; rotY: number }> = [
    { id: 'puz_prop_manor_piano', roomId: 'east_banquet', kind: 'grand_piano', x: 8.5, z: -3.0, rotY: Math.PI / 2 },
    { id: 'puz_prop_greenhouse_herb', roomId: 'greenhouse', kind: 'sewer_valve_wheel', x: -17.5, z: 4.8, rotY: Math.PI },
    { id: 'puz_prop_cottage_lockbox', roomId: 'cottage_2f', kind: 'wood_table', x: 28.5, z: 21.8, rotY: 0 },
    { id: 'puz_prop_chapel_bell', roomId: 'chapel_nave', kind: 'puzzle_shrine', x: 45.4, z: -31.8, rotY: Math.PI / 4 },
    { id: 'puz_prop_castle_wine', roomId: 'castle_b1_cellar', kind: 'curio_cabinet', x: 36.0, z: -45.5, rotY: 0 },
    { id: 'puz_prop_castle_reliquary', roomId: 'castle_3f_reliquary', kind: 'puzzle_shrine', x: 25.5, z: -71.5, rotY: 0 },
    { id: 'puz_prop_rpd_evidence', roomId: 'rpd_west_office', kind: 'locker', x: 61.0, z: 14.0, rotY: Math.PI / 2 },
    { id: 'puz_prop_hospital_pharmacy', roomId: 'hospital_3f_pharmacy', kind: 'medicine_cabinet', x: 125.5, z: 9.2, rotY: 0 },
    { id: 'puz_prop_hospital_director', roomId: 'hospital_8f_director', kind: 'breaker_panel', x: 127.2, z: 24.4, rotY: Math.PI },
    { id: 'puz_prop_station_clockwork', roomId: 'station_7f_clockwork', kind: 'grandfather_clock', x: 73.5, z: 49.2, rotY: 0 },
    { id: 'puz_prop_villa_boudoir', roomId: 'villa_8f_boudoir', kind: 'curio_cabinet', x: -21.5, z: 83.8, rotY: Math.PI },
    { id: 'puz_prop_boathouse_compass', roomId: 'boathouse_shed', kind: 'pedestal', x: -52.5, z: -14.8, rotY: 0 },
    { id: 'puz_prop_gas_pump', roomId: 'raccoon_gas_station', kind: 'breaker_panel', x: 113.2, z: 58.6, rotY: 0 },
    { id: 'puz_prop_miranda_altar', roomId: 'miranda_sanctum', kind: 'puzzle_shrine', x: 80.5, z: -34.5, rotY: 0 },
  ];
  for (const pp of puzzleProps) {
    const room = roomMap.get(pp.roomId);
    if (!room) continue;
    const ext = getExt(pp.kind);
    result.push({
      id: pp.id,
      roomId: room.id,
      floor: room.floor,
      kind: pp.kind,
      x: pp.x,
      z: pp.z,
      rotY: pp.rotY,
      collider: { halfW: ext.halfW, halfD: ext.halfD, height: ext.height },
    });
    pushBox(pp.x, pp.z, ext.halfW, ext.halfD, pp.rotY, room.floorY, ext.height);
  }

  // Deterministic pseudo-random helper per index so layouts remain identical across runs
  let uid = 1;
  const hashPick = <T,>(arr: T[], seed: number): T => arr[Math.abs(seed) % arr.length];
  void defaultSpec;

  const eligibleRooms = ctx.rooms.filter(
    (r) => !r.id.includes('stairwell') && r.id !== 'quarry_descent'
  );

  // 2. Gather per-room perimeter, interior & secondary clutter slots (+1,000 more world furniture/objects cleanly distributed)
  type Candidate = { kind: PropDef['kind']; x: number; z: number; rotY: number; addChair?: boolean; omitCollider?: boolean };
  const roomCandidates: Array<{ room: RoomDef; list: Candidate[]; cursor: number }> = [];

  const compactWallAccents: PropDef['kind'][] = [
    'crate',
    'wooden_barrel',
    'ammo_crate',
    'dining_chair',
    'candlestick_stand',
    'statue_bust',
    'lantern_post',
    'filing_cabinet',
  ];

  for (let rIdx = 0; rIdx < eligibleRooms.length; rIdx++) {
    const room = eligibleRooms[rIdx];
    const palette = getZonePalette(room);
    const { minX, maxX, minZ, maxZ } = room.bounds;
    const w = maxX - minX;
    const d = maxZ - minZ;
    if (w < 3.6 || d < 3.6) continue;

    const list: Candidate[] = [];
    const wallStep = room.isOutdoor ? 2.6 : 1.75;

    // North & South walls (primary furniture)
    for (let x = minX + 1.1; x <= maxX - 1.1; x += wallStep) {
      for (const side of [0, 1] as const) {
        const seed = rIdx * 97 + Math.round(x * 10) + side * 31;
        const kind = hashPick(palette.wallKinds, seed);
        const ext = getExt(kind);
        const rotY = side === 0 ? 0 : Math.PI;
        const { hz } = rotatedHalfExtents(ext.halfW, ext.halfD, rotY);
        const z = side === 0 ? minZ + hz + 0.28 : maxZ - hz - 0.28;
        list.push({ kind, x, z, rotY });
      }
    }

    // West & East walls (primary furniture)
    for (let z = minZ + 1.2; z <= maxZ - 1.2; z += wallStep) {
      for (const side of [0, 1] as const) {
        const seed = rIdx * 131 + Math.round(z * 10) + side * 43;
        const kind = hashPick(palette.wallKinds, seed);
        const ext = getExt(kind);
        const rotY = side === 0 ? Math.PI / 2 : -Math.PI / 2;
        const { hx } = rotatedHalfExtents(ext.halfW, ext.halfD, rotY);
        const x = side === 0 ? minX + hx + 0.28 : maxX - hx - 0.28;
        list.push({ kind, x, z, rotY });
      }
    }

    // Interior islands & clusters for medium/large rooms
    if (w >= 6.8 && d >= 6.8) {
      const inset = room.isOutdoor ? 3.2 : 2.35;
      const stepX = room.isOutdoor ? 3.85 : 3.05;
      const stepZ = room.isOutdoor ? 3.85 : 3.05;
      for (let x = minX + inset; x <= maxX - inset; x += stepX) {
        for (let z = minZ + inset; z <= maxZ - inset; z += stepZ) {
          const seed = rIdx * 211 + Math.round(x * 7 + z * 13);
          const kind = hashPick(palette.interiorKinds, seed);
          const rotY = ((seed % 4) * Math.PI) / 2;
          const jx = ((seed % 5) - 2) * 0.14;
          const jz = (((seed >> 2) % 5) - 2) * 0.14;
          list.push({ kind, x: x + jx, z: z + jz, rotY, addChair: kind === 'wood_table' || kind === 'office_desk' });
        }
      }
    }

    // Secondary compact-prop offset pass (crates, barrels, chairs, stands, cabinets tucked cleanly in wall gaps)
    const offsetStep = room.isOutdoor ? 2.8 : 1.9;
    for (let x = minX + 1.85; x <= maxX - 1.85; x += offsetStep) {
      for (const side of [0, 1] as const) {
        const seed = rIdx * 173 + Math.round(x * 11) + side * 59;
        const kind = hashPick(compactWallAccents, seed);
        const ext = getExt(kind);
        const rotY = side === 0 ? 0 : Math.PI;
        const { hz } = rotatedHalfExtents(ext.halfW, ext.halfD, rotY);
        const z = side === 0 ? minZ + hz + 0.28 : maxZ - hz - 0.28;
        list.push({ kind, x, z, rotY });
      }
    }
    for (let z = minZ + 1.95; z <= maxZ - 1.95; z += offsetStep) {
      for (const side of [0, 1] as const) {
        const seed = rIdx * 199 + Math.round(z * 11) + side * 71;
        const kind = hashPick(compactWallAccents, seed);
        const ext = getExt(kind);
        const rotY = side === 0 ? Math.PI / 2 : -Math.PI / 2;
        const { hx } = rotatedHalfExtents(ext.halfW, ext.halfD, rotY);
        const x = side === 0 ? minX + hx + 0.28 : maxX - hx - 0.28;
        list.push({ kind, x, z, rotY });
      }
    }

    // Indoor Gothic Paintings & Floor Rugs (non-blocking atmospheric richness)
    if (!room.isOutdoor && room.ceilY - room.floorY >= 3.2 && w >= 6 && d >= 6) {
      const cx = (minX + maxX) * 0.5;
      const cz = (minZ + maxZ) * 0.5;
      const id = room.id;
      const isGothic =
        id.startsWith('villa_') ||
        id.startsWith('castle_') ||
        id.startsWith('monastery_') ||
        id.includes('foyer') ||
        id.includes('gallery') ||
        id.includes('library') ||
        id.includes('study') ||
        id.includes('hall') ||
        id.startsWith('rpd_');
      if (isGothic) {
        list.push({ kind: 'painting', x: cx, z: minZ + 0.16, rotY: 0, omitCollider: true });
        list.push({ kind: 'painting', x: minX + 0.16, z: cz, rotY: Math.PI / 2, omitCollider: true });
        if (w >= 9 && d >= 9) {
          list.push({ kind: 'rug_runner', x: cx, z: cz, rotY: w > d ? Math.PI / 2 : 0, omitCollider: true });
        }
      }
    }

    // Interleave positions deterministically so all rooms fill evenly before crowding any single zone
    const reordered: Candidate[] = [];
    const n = list.length;
    const buckets = 7;
    for (let b = 0; b < buckets; b++) {
      for (let i = b; i < n; i += buckets) reordered.push(list[i]);
    }
    if (reordered.length > 0) {
      roomCandidates.push({ room, list: reordered, cursor: 0 });
    }
  }

  const TARGET_EXTRA = 2400;
  let placedInRound = true;
  while (result.length < TARGET_EXTRA && placedInRound) {
    placedInRound = false;
    for (const rc of roomCandidates) {
      if (result.length >= TARGET_EXTRA) break;
      while (rc.cursor < rc.list.length) {
        const cand = rc.list[rc.cursor++];
        if (tryAddProp(`xp_${uid}`, rc.room, cand.kind, cand.x, cand.z, cand.rotY, false, Boolean(cand.omitCollider))) {
          uid++;
          placedInRound = true;
          if (cand.addChair && result.length < TARGET_EXTRA) {
            if (tryAddProp(`xp_${uid}`, rc.room, 'dining_chair', cand.x, cand.z + 0.85, Math.PI)) {
              uid++;
            }
          }
          break;
        }
      }
    }
  }

  return result;
}
