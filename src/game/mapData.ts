import {
  DoorDef,
  EnemyDef,
  FloorId,
  ItemDef,
  PropDef,
  PuzzleStationDef,
  RoomDef,
  RoomId,
  WallRect,
} from './types';

export const ROOMS: RoomDef[] = [
  // ==================== BUILDING 1: ASHWOOD MANOR (1F, 2F, B1) ====================
  {
    id: 'main_foyer',
    name: 'Main Foyer',
    subtitle: 'Manor 1F · Grand Atrium',
    floor: '1F',
    building: 'manor',
    bounds: { minX: -7, maxX: 7, minZ: -6, maxZ: 6 },
    floorY: 0,
    ceilY: 8.6,
    floorStyle: 'marble',
    description:
      'Towering marble hall. You begin unarmed—search the West Study and Under-Stair Archive for a weapon before venturing deeper.',
  },
  {
    id: 'west_study',
    name: 'West Study',
    subtitle: 'Manor 1F · Safe Room',
    floor: '1F',
    building: 'manor',
    bounds: { minX: -16, maxX: -7, minZ: -3, maxZ: 5.5 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    isSafeRoom: true,
    description:
      'A dim sanctuary connecting west to the overgrown Greenhouse Conservatory. Holds a Combat Knife and evacuation files.',
  },
  {
    id: 'greenhouse',
    name: 'West Conservatory',
    subtitle: 'Building 3 · Overgrown Greenhouse',
    floor: '1F',
    building: 'greenhouse',
    bounds: { minX: -28, maxX: -16, minZ: -6, maxZ: 6 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'garden',
    description:
      'Misty shattered-glass botanical conservatory choking with vines, mutated stalkers, and hidden incendiary supplies.',
  },
  {
    id: 'east_banquet',
    name: 'Banquet Hall',
    subtitle: 'Manor 1F · East Wing',
    floor: '1F',
    building: 'manor',
    bounds: { minX: 7, maxX: 17, minZ: -4.5, maxZ: 5.5 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    description:
      'Overturned dining hall. Its east double-door opens onto the sprawling Botanical Garden once the Garden Key is recovered.',
  },
  {
    id: 'east_corridor',
    name: 'East Corridor',
    subtitle: 'Manor 1F · Service Passage',
    floor: '1F',
    building: 'manor',
    bounds: { minX: 9.5, maxX: 14.5, minZ: -16, maxZ: -4.5 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    description:
      'Pitch-black flickering corridor stalked by low Crawlers. Holds a torn Horology ledger and the Armor Key.',
  },
  {
    id: 'guardroom',
    name: 'Guardroom',
    subtitle: 'Manor 1F · Security Armory',
    floor: '1F',
    building: 'manor',
    bounds: { minX: 14.5, maxX: 23.5, minZ: -15.5, maxZ: -7.5 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'grate',
    description:
      'Locked security post housing tactical lockers, a Frag Grenade, medical spray, and the 2F Helmet Key.',
  },
  {
    id: 'north_storeroom',
    name: 'Under-Stair Archive',
    subtitle: 'Manor 1F · Storage Alcove',
    floor: '1F',
    building: 'manor',
    bounds: { minX: 1.8, maxX: 7, minZ: -12, maxZ: -6 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    description:
      'Cramped cellar-style archive tucked beneath the 2F balcony. Guarded by an infected—holds a 9mm Handgun.',
  },
  {
    id: 'art_gallery',
    name: 'North Gallery',
    subtitle: 'Manor 1F · Exhibition Wing',
    floor: '1F',
    building: 'manor',
    bounds: { minX: -7, maxX: 1.8, minZ: -18, maxZ: -6 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'marble',
    description:
      'Shadowed portrait gallery sealed by the Crest Key. Descends north into Sub-Level B1.',
  },

  // ==================== MANOR 2F (y = 4.4) ====================
  {
    id: '2f_balcony',
    name: '2F Mezzanine Balcony',
    subtitle: 'Manor 2F · Upper Atrium',
    floor: '2F',
    building: 'manor',
    bounds: { minX: -7, maxX: 7, minZ: -9.5, maxZ: -5.6 },
    floorY: 4.4,
    ceilY: 8.6,
    floorStyle: 'wood',
    description:
      'Upper landing overlooking the Main Foyer below. Branches west to the Library and east behind the Helmet lock.',
  },
  {
    id: '2f_library',
    name: '2F Grand Library',
    subtitle: 'Manor 2F · Clock Puzzle Chamber',
    floor: '2F',
    building: 'manor',
    bounds: { minX: -16, maxX: -7, minZ: -14, maxZ: -3.5 },
    floorY: 4.4,
    ceilY: 8.6,
    floorStyle: 'wood',
    description:
      'Towering mahogany bookcases surround an antique Grandfather Clock hiding the Botanical Garden Key.',
  },
  {
    id: '2f_infirmary',
    name: '2F Infirmary',
    subtitle: 'Manor 2F · Safe Room',
    floor: '2F',
    building: 'manor',
    bounds: { minX: -16, maxX: -7, minZ: -21, maxZ: -14 },
    floorY: 4.4,
    ceilY: 8.6,
    floorStyle: 'marble',
    isSafeRoom: true,
    description:
      'Quiet upper medical ward stocked with a Green Herb and spare ammunition.',
  },
  {
    id: '2f_east_hall',
    name: '2F East Hallway',
    subtitle: 'Manor 2F · Restricted Corridor',
    floor: '2F',
    building: 'manor',
    bounds: { minX: 7, maxX: 15, minZ: -14, maxZ: -4.5 },
    floorY: 4.4,
    ceilY: 8.6,
    floorStyle: 'wood',
    description:
      'Bloodstained upper hallway unlocked by the Helmet Key, leading east to the Master Suite.',
  },
  {
    id: '2f_master_suite',
    name: '2F Master Suite',
    subtitle: 'Manor 2F · Lord Ashwood Quarters',
    floor: '2F',
    building: 'manor',
    bounds: { minX: 15, maxX: 23, minZ: -14, maxZ: -5 },
    floorY: 4.4,
    ceilY: 8.6,
    floorStyle: 'wood',
    description:
      'Opulent private quarters guarded by a Crimson Head. Contains the Crest Key for 1F North Gallery.',
  },

  // ==================== MANOR B1 (y = -3.6) ====================
  {
    id: 'b1_stairwell',
    name: 'B1 Decontamination',
    subtitle: 'Manor B1 · Sub-Level Entry',
    floor: 'B1',
    building: 'manor',
    bounds: { minX: -6.5, maxX: 1.5, minZ: -28, maxZ: -18 },
    floorY: -3.6,
    ceilY: -0.2,
    floorStyle: 'grate',
    description:
      'Deep concrete stairwell descending beneath the estate into the subterranean bio-research sector.',
  },
  {
    id: 'b1_morgue',
    name: 'B1 Specimen Morgue',
    subtitle: 'Manor B1 · Boss Containment',
    floor: 'B1',
    building: 'manor',
    bounds: { minX: 1.5, maxX: 11.5, minZ: -28, maxZ: -20 },
    floorY: -3.6,
    ceilY: -0.2,
    floorStyle: 'grate',
    description:
      'Freezing autopsy vault bathed in red strobes. Boss Specimen T-02 "Morpheus" guards the Tower Passcard.',
  },
  {
    id: 'b1_bio_lab',
    name: 'B1 Bio-Containment',
    subtitle: 'Manor B1 · Stasis Vault',
    floor: 'B1',
    building: 'manor',
    bounds: { minX: -7.5, maxX: 1.5, minZ: -39, maxZ: -28 },
    floorY: -3.6,
    ceilY: -0.2,
    floorStyle: 'grate',
    description:
      'Breached stasis hall housing mutated stalkers, a Molotov Cocktail, Shotgun Shells, and Chapel generator logs.',
  },

  // ==================== OUTSIDE SNOWY BOTANICAL GROUNDS & VILLAGE (1F, y = 0) ====================
  {
    id: 'garden_west',
    name: 'West Snow Terrace',
    subtitle: 'Botanical Grounds · Snowbound 1F',
    floor: '1F',
    building: 'garden',
    bounds: { minX: 17, maxX: 29, minZ: -6.5, maxZ: 14 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Blizzard-swept stone terrace outside the Manor east doors. Bloodstains in the fresh snow trail east toward the plaza.',
  },
  {
    id: 'garden_plaza',
    name: 'Frozen Fountain Plaza',
    subtitle: 'Botanical Grounds · Central Courtyard',
    floor: '1F',
    building: 'garden',
    bounds: { minX: 29, maxX: 43, minZ: -18, maxZ: 14 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Ice-rimmed central courtyard linking the Caretaker Farmhouse & Armory south, Cemetery & Overlook north, and Village & Tower east.',
  },
  {
    id: 'garden_graveyard',
    name: 'Ashwood Cemetery',
    subtitle: 'Botanical Grounds · Snowed Mausoleum',
    floor: '1F',
    building: 'garden',
    bounds: { minX: 29, maxX: 43, minZ: -30, maxZ: -18 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Frost-covered tombstones and iron mausoleum. Opens north to the Frozen Overlook and east to Old Ashwood Chapel.',
  },
  {
    id: 'frozen_overlook',
    name: 'Frozen North Overlook',
    subtitle: 'Village Outskirts · Cliff Trail',
    floor: '1F',
    building: 'village',
    bounds: { minX: 29, maxX: 43, minZ: -44, maxZ: -30 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Wind-scoured ridge north of the Cemetery where your recon advance team left an emergency supply drop before vanishing.',
  },
  {
    id: 'garden_east',
    name: 'Tower Approach Gate',
    subtitle: 'Botanical Grounds · East Perimeter',
    floor: '1F',
    building: 'garden',
    bounds: { minX: 43, maxX: 53, minZ: -16, maxZ: 6 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Snow-drifted courtyard leading east to the 5F Bio-Research Tower and south down the Snowy Village Lane.',
  },
  {
    id: 'village_trail',
    name: 'Snowy Village Lane',
    subtitle: 'Ashwood Village · Convoy Trail',
    floor: '1F',
    building: 'village',
    bounds: { minX: 50, maxX: 58, minZ: 6, maxZ: 26 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Blood-tracked snow road running south past the Armory to the ambushed rescue convoy in Village Square.',
  },
  {
    id: 'snow_village_square',
    name: 'Ashwood Village Square',
    subtitle: 'Ashwood Village · Crashed Convoy',
    floor: '1F',
    building: 'village',
    bounds: { minX: 16, maxX: 58, minZ: 26, maxZ: 44 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Snowbound hamlet center littered with a wrecked rescue truck, dead operatives, and an Emergency Field Radio Relay.',
  },
  {
    id: 'frozen_mill',
    name: 'Frozen Watermill Barn',
    subtitle: 'Building 7 · West Village Mill',
    floor: '1F',
    building: 'village',
    bounds: { minX: 2, maxX: 16, minZ: 26, maxZ: 44 },
    floorY: 0,
    ceilY: 4.6,
    floorStyle: 'wood',
    description:
      'Timber grain mill sealed by an electric barn latch linked to the Village Convoy Radio. Holds Maya intel & survival munitions.',
  },

  // ==================== BUILDING 4: CARETAKER'S HOUSE (1F & 2F ATTIC) ====================
  {
    id: 'cottage_1f',
    name: "Caretaker's House 1F",
    subtitle: 'Building 4 · Ground Farmhouse',
    floor: '1F',
    building: 'cottage',
    bounds: { minX: 22, maxX: 34, minZ: 14, maxZ: 26 },
    floorY: 0,
    ceilY: 3.65,
    floorStyle: 'wood',
    description:
      'Abandoned timber farmhouse south of the plaza. Wooden stairs along the west wall climb to the 2F Attic.',
  },
  {
    id: 'cottage_2f',
    name: "Caretaker's House 2F",
    subtitle: 'Building 4 · Attic Loft',
    floor: '2F',
    building: 'cottage',
    bounds: { minX: 22, maxX: 34, minZ: 14, maxZ: 26 },
    floorY: 3.8,
    ceilY: 7.4,
    floorStyle: 'wood',
    description:
      'Creaking attic loft harboring a Crawler ambush, a Frag Grenade, and the Watchman Armory Key.',
  },

  // ==================== BUILDING 5: WATCHMAN'S ARMORY SHED ====================
  {
    id: 'armory_shed',
    name: "Watchman's Armory",
    subtitle: 'Building 5 · Grounds Arsenal',
    floor: '1F',
    building: 'armory',
    bounds: { minX: 38, maxX: 50, minZ: 14, maxZ: 26 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'grate',
    description:
      'Reinforced grounds security house unlocked by the Shed Key. Stores the 12G Pump Shotgun and Molotov supplies.',
  },

  // ==================== BUILDING 6: OLD ASHWOOD CHAPEL ====================
  {
    id: 'chapel_nave',
    name: 'Old Ashwood Chapel',
    subtitle: 'Building 6 · Executioner Sanctum',
    floor: '1F',
    building: 'chapel',
    bounds: { minX: 43, maxX: 57, minZ: -34, maxZ: -18 },
    floorY: 0,
    ceilY: 6.4,
    floorStyle: 'stone',
    description:
      'Crumbling gothic church east of the Cemetery. Boss "The Executioner" guards the High-Voltage Power Fuse at the altar.',
  },

  // ==================== BUILDING 2: 5-FLOOR BIO-RESEARCH TOWER ====================
  {
    id: 'tower_1f_lobby',
    name: 'Tower 1F Security Lobby',
    subtitle: 'Tower 1F · Ground Reception',
    floor: '1F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 0,
    ceilY: 3.85,
    floorStyle: 'grate',
    description:
      'Steel-plated ground lobby of the Bio-Research Tower. Connects east to the 5-floor switchback stairwell.',
  },
  {
    id: 'tower_2f_breaker',
    name: 'Tower 2F Power Grid',
    subtitle: 'Tower 2F · Main Breaker Wing',
    floor: '2F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 4.0,
    ceilY: 7.85,
    floorStyle: 'grate',
    description:
      'High-voltage relay room. Insert the Heavy Power Fuse from the Old Chapel to restore upper-floor power.',
  },
  {
    id: 'tower_3f_archive',
    name: 'Tower 3F Beast Archive',
    subtitle: 'Tower 3F · Crest Puzzle Chamber',
    floor: '3F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 8.0,
    ceilY: 11.85,
    floorStyle: 'stone',
    description:
      'Powered blast chamber housing the Three Beasts Crest Shrine, Frag Grenade, and Reactor calibration sheet.',
  },
  {
    id: 'tower_4f_reactor',
    name: 'Tower 4F Bio-Reactor',
    subtitle: 'Tower 4F · Containment Control',
    floor: '4F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 12.0,
    ceilY: 15.85,
    floorStyle: 'grate',
    description:
      'Pressurized bio-reactor deck unlocked by the Vault Keycard. Calibrate the valves to unseal the 5F Rooftop.',
  },
  {
    id: 'tower_5f_helipad',
    name: 'Tower 5F Rooftop Helipad',
    subtitle: 'Tower 5F · Final Boss Deck',
    floor: '5F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 16.0,
    ceilY: 24.0,
    floorStyle: 'stone',
    isOutdoor: true,
    description:
      'Storm-swept rooftop extraction pad. Defeat Boss Apex Tyrant T-04 to safely ignite the Extraction Flare!',
  },
  {
    id: 'tower_stairwell',
    name: 'Tower Switchback Stairwell',
    subtitle: 'Tower 1F–5F · Vertical Core',
    floor: '1F',
    building: 'tower',
    bounds: { minX: 67, maxX: 73, minZ: -16, maxZ: 6 },
    floorY: 0,
    ceilY: 20.0,
    floorStyle: 'grate',
    description:
      'Five-story alternating steel staircase connecting Tower 1F, 2F, 3F, 4F, and the 5F Rooftop Helipad.',
  },
];

export const ROOM_MAP: Record<RoomId, RoomDef> = ROOMS.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RoomId, RoomDef>
);

export const DOORS: DoorDef[] = [
  // Manor 1F Doors
  {
    id: 'door_1f_foyer_study',
    label: 'West Study Door',
    floor: '1F',
    x: -7,
    z: 1.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'main_foyer',
    roomB: 'west_study',
  },
  {
    id: 'door_1f_study_greenhouse',
    label: 'Conservatory Glass Door',
    floor: '1F',
    x: -16,
    z: 1.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'west_study',
    roomB: 'greenhouse',
  },
  {
    id: 'door_1f_foyer_banquet',
    label: 'Banquet Hall Door',
    floor: '1F',
    x: 7,
    z: 1.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'main_foyer',
    roomB: 'east_banquet',
  },
  {
    id: 'door_1f_banquet_corridor',
    label: 'East Service Door',
    floor: '1F',
    x: 12,
    z: -4.5,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'east_banquet',
    roomB: 'east_corridor',
  },
  {
    id: 'door_1f_corridor_guardroom',
    label: 'Guardroom Heavy Door',
    floor: '1F',
    x: 14.5,
    z: -11.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'east_corridor',
    roomB: 'guardroom',
    requiredKey: 'armor_key',
  },
  {
    id: 'door_1f_foyer_storeroom',
    label: 'Archive Alcove Door',
    floor: '1F',
    x: 4.2,
    z: -6,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'main_foyer',
    roomB: 'north_storeroom',
  },
  {
    id: 'door_1f_foyer_gallery',
    label: 'North Gallery Crest Door',
    floor: '1F',
    x: -4.2,
    z: -6,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'main_foyer',
    roomB: 'art_gallery',
    requiredKey: 'crest_key',
  },
  {
    id: 'door_1f_gallery_b1',
    label: 'B1 Sub-Level Hatch',
    floor: '1F',
    x: -2.6,
    z: -18,
    y: 0,
    axis: 'x',
    width: 2.4,
    roomA: 'art_gallery',
    roomB: 'b1_stairwell',
  },
  {
    id: 'door_1f_banquet_garden',
    label: 'Botanical Garden Gate',
    floor: '1F',
    x: 17,
    z: 0.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'east_banquet',
    roomB: 'garden_west',
    requiredKey: 'garden_key',
  },

  // Manor 2F Doors
  {
    id: 'door_2f_balcony_library',
    label: '2F Library Door',
    floor: '2F',
    x: -7,
    z: -7.5,
    y: 4.4,
    axis: 'z',
    width: 2.2,
    roomA: '2f_balcony',
    roomB: '2f_library',
  },
  {
    id: 'door_2f_library_infirmary',
    label: '2F Infirmary Door',
    floor: '2F',
    x: -11.5,
    z: -14,
    y: 4.4,
    axis: 'x',
    width: 2.2,
    roomA: '2f_library',
    roomB: '2f_infirmary',
  },
  {
    id: 'door_2f_balcony_easthall',
    label: '2F East Hall Door',
    floor: '2F',
    x: 7,
    z: -7.5,
    y: 4.4,
    axis: 'z',
    width: 2.2,
    roomA: '2f_balcony',
    roomB: '2f_east_hall',
    requiredKey: 'helmet_key',
  },
  {
    id: 'door_2f_easthall_master',
    label: 'Master Suite Door',
    floor: '2F',
    x: 15,
    z: -9.5,
    y: 4.4,
    axis: 'z',
    width: 2.2,
    roomA: '2f_east_hall',
    roomB: '2f_master_suite',
  },

  // Manor B1 Doors
  {
    id: 'door_b1_stairs_morgue',
    label: 'Morgue Blast Door',
    floor: 'B1',
    x: 1.5,
    z: -25.2,
    y: -3.6,
    axis: 'z',
    width: 2.2,
    roomA: 'b1_stairwell',
    roomB: 'b1_morgue',
  },
  {
    id: 'door_b1_stairs_lab',
    label: 'Containment Vault Door',
    floor: 'B1',
    x: -2.5,
    z: -28,
    y: -3.6,
    axis: 'x',
    width: 2.2,
    roomA: 'b1_stairwell',
    roomB: 'b1_bio_lab',
  },

  // Garden -> Caretaker's House, Watchman's Armory, Old Chapel, Bio-Research Tower
  {
    id: 'door_garden_cottage',
    label: "Caretaker's House Door",
    floor: '1F',
    x: 31.5,
    z: 14,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'garden_plaza',
    roomB: 'cottage_1f',
  },
  {
    id: 'door_garden_armory',
    label: "Watchman's Armory Door",
    floor: '1F',
    x: 40.5,
    z: 14,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'garden_plaza',
    roomB: 'armory_shed',
    requiredKey: 'shed_key',
  },
  {
    id: 'door_graveyard_chapel',
    label: 'Old Chapel Oak Door',
    floor: '1F',
    x: 43,
    z: -24,
    y: 0,
    axis: 'z',
    width: 2.4,
    roomA: 'garden_graveyard',
    roomB: 'chapel_nave',
  },
  {
    id: 'door_garden_tower',
    label: 'Bio-Research Tower Airlock',
    floor: '1F',
    x: 53,
    z: -5,
    y: 0,
    axis: 'z',
    width: 2.4,
    roomA: 'garden_east',
    roomB: 'tower_1f_lobby',
    requiredKey: 'tower_passcard',
  },
  {
    id: 'door_village_mill',
    label: 'Frozen Mill Barn Door',
    floor: '1F',
    x: 16,
    z: 35,
    y: 0,
    axis: 'z',
    width: 2.4,
    roomA: 'snow_village_square',
    roomB: 'frozen_mill',
    lockedByPuzzle: 'radio_relay_puzzle',
  },

  // Tower 1F..5F Doors
  {
    id: 'door_tower_1f_stairs',
    label: 'Tower 1F Stairwell Door',
    floor: '1F',
    x: 67,
    z: 4.5,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'tower_1f_lobby',
    roomB: 'tower_stairwell',
  },
  {
    id: 'door_tower_2f_enter',
    label: '2F Power Grid Door',
    floor: '2F',
    x: 67,
    z: -11.5,
    y: 4.0,
    axis: 'z',
    width: 2.2,
    roomA: 'tower_stairwell',
    roomB: 'tower_2f_breaker',
  },
  {
    id: 'door_tower_3f_enter',
    label: '3F Powered Blast Door',
    floor: '3F',
    x: 67,
    z: 4.5,
    y: 8.0,
    axis: 'z',
    width: 2.2,
    roomA: 'tower_stairwell',
    roomB: 'tower_3f_archive',
    requiresPower: true,
  },
  {
    id: 'door_tower_4f_enter',
    label: '4F Vault Security Door',
    floor: '4F',
    x: 67,
    z: -11.5,
    y: 12.0,
    axis: 'z',
    width: 2.2,
    roomA: 'tower_stairwell',
    roomB: 'tower_4f_reactor',
    requiredKey: 'vault_keycard',
  },
  {
    id: 'door_tower_5f_enter',
    label: '5F Helipad Extraction Airlock',
    floor: '5F',
    x: 67,
    z: 4.5,
    y: 16.0,
    axis: 'z',
    width: 2.4,
    roomA: 'tower_stairwell',
    roomB: 'tower_5f_helipad',
    lockedByPuzzle: 'reactor_valve_puzzle',
    isExitGate: true,
  },
];

export const PUZZLES: PuzzleStationDef[] = [
  {
    id: 'clock_puzzle',
    roomId: '2f_library',
    floor: '2F',
    name: 'Ashwood Grandfather Clock',
    prompt: '[E] Inspect Grandfather Clock Mechanism',
    x: -15.1,
    z: -6.2,
    y: 4.4,
    rewardKey: 'garden_key',
  },
  {
    id: 'radio_relay_puzzle',
    roomId: 'snow_village_square',
    floor: '1F',
    name: 'Convoy Emergency Radio Relay',
    prompt: '[E] Tune Crashed Convoy Radio Relay',
    x: 33.8,
    z: 35.5,
    y: 0,
    unlocksDoorId: 'door_village_mill',
  },
  {
    id: 'crest_dial_puzzle',
    roomId: 'tower_3f_archive',
    floor: '3F',
    name: 'Three Beasts Crest Shrine',
    prompt: '[E] Examine Crest Dial Shrine',
    x: 55.2,
    z: -5.0,
    y: 8.0,
    rewardKey: 'vault_keycard',
  },
  {
    id: 'reactor_valve_puzzle',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    name: 'Bio-Reactor Pressure Console',
    prompt: '[E] Calibrate Bio-Reactor Valves',
    x: 55.2,
    z: -5.0,
    y: 12.0,
    rewardKey: 'rooftop_key',
    unlocksDoorId: 'door_tower_5f_enter',
  },
];

// Player starts UNARMED (Fists only) -> must find Combat Knife, 9mm Pistol, 12G Shotgun, & strictly limited throwables!
export const ITEMS: ItemDef[] = [
  // ==================== MANOR 1F & GREENHOUSE ====================
  {
    id: 'item_memo_study',
    roomId: 'west_study',
    floor: '1F',
    type: 'note',
    name: "Ethan Reed's Rescue Dossier",
    description: 'Blood-smudged mission log left beside the typewriter.',
    x: -13.2,
    z: 0.2,
    noteTitle: 'OPERATION WINTER SHROUD — DECEMBER 1998',
    noteBody: [
      'Your emergency response convoy was ambushed on the ice road outside Ashwood Village. In the whiteout, armed bio-security contractors tore Maya Reed from the armored van and dragged her east through the estate.',
      'You came to locked inside this Manor with empty hands and bruised ribs. Grab the Combat Knife on this desk and check the Under-Stair Archive for a 9mm Pistol before entering the east wing.',
      'Every infected mutates differently: Crawlers bite low, Crimson Ferals rush in darkness, and Tower Tyrants shrug off light caliber. Ration your bullets and aim [RMB/F] for headshots.',
    ],
  },
  {
    id: 'item_weapon_knife',
    roomId: 'west_study',
    floor: '1F',
    type: 'weapon',
    weaponId: 'knife',
    name: 'S.T.A.R.S. Combat Knife',
    description: 'Razor-edged survival blade. Press [2] to equip.',
    x: -10.8,
    z: -1.4,
  },
  {
    id: 'item_herb_study',
    roomId: 'west_study',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: -14.6,
    z: 4.2,
    amount: 45,
  },
  {
    id: 'item_molotov_greenhouse',
    roomId: 'greenhouse',
    floor: '1F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary bottle that leaves a burning fire pool on impact. Press [6] to equip.',
    x: -25.8,
    z: -4.2,
    amount: 1,
  },
  {
    id: 'item_ammo_greenhouse',
    roomId: 'greenhouse',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 pistol rounds hidden among the conservatory planters.',
    x: -25.6,
    z: 4.5,
    amount: 6,
  },
  {
    id: 'item_weapon_pistol',
    roomId: 'north_storeroom',
    floor: '1F',
    type: 'weapon',
    weaponId: 'pistol',
    name: '9mm Tactical Handgun',
    description: 'Standard issue 9mm sidearm loaded with 6 rounds. Press [3] to equip.',
    x: 5.5,
    z: -10.6,
    amount: 6,
  },
  {
    id: 'item_herb_storeroom',
    roomId: 'north_storeroom',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 2.6,
    z: -10.7,
    amount: 45,
  },
  {
    id: 'item_ammo_banquet',
    roomId: 'east_banquet',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 loose rounds behind the hearth.',
    x: 15.6,
    z: -3.2,
    amount: 5,
  },
  {
    id: 'item_note_clock',
    roomId: 'east_corridor',
    floor: '1F',
    type: 'note',
    name: 'Torn Horology Ledger',
    description: 'Ink-stained note tucked beside a crate.',
    x: 10.6,
    z: -11.4,
    noteTitle: 'LIBRARY CLOCK CHIME — HOROLOGY CIPHER',
    noteBody: [
      'Lord Ashwood hid the Botanical Garden Key inside the 2F Library Grandfather Clock.',
      'Set the mechanism to the midnight lunar chime:',
      'HOUR: IV  ·  CREST: MOON  ·  MINUTE: 45',
    ],
  },
  {
    id: 'item_armor_key',
    roomId: 'east_corridor',
    floor: '1F',
    type: 'key',
    keyId: 'armor_key',
    name: 'Armor Key',
    description: 'Engraved iron key. Opens the 1F Guardroom.',
    x: 12.2,
    z: -14.9,
  },
  {
    id: 'item_helmet_key',
    roomId: 'guardroom',
    floor: '1F',
    type: 'key',
    keyId: 'helmet_key',
    name: 'Helmet Key',
    description: 'Engraved silver key. Unlocks the 2F East Wing.',
    x: 21.8,
    z: -11.5,
  },
  {
    id: 'item_grenade_guardroom',
    roomId: 'guardroom',
    floor: '1F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'High-explosive fragmentation grenade. Press [5] to equip.',
    x: 19.0,
    z: -13.6,
    amount: 1,
  },
  {
    id: 'item_spray_guardroom',
    roomId: 'guardroom',
    floor: '1F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 16.0,
    z: -14.2,
    amount: 100,
  },
  {
    id: 'item_ammo_guardroom',
    roomId: 'guardroom',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds tucked by the locker.',
    x: 22.1,
    z: -8.4,
    amount: 6,
  },
  {
    id: 'item_ammo_gallery',
    roomId: 'art_gallery',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds in the dark corner.',
    x: -5.8,
    z: -16.2,
    amount: 6,
  },

  // ==================== MANOR 2F ====================
  {
    id: 'item_ammo_2f_library',
    roomId: '2f_library',
    floor: '2F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 rounds concealed behind the rear bookcase.',
    x: -14.8,
    z: -12.8,
    amount: 5,
  },
  {
    id: 'item_herb_2f_infirmary',
    roomId: '2f_infirmary',
    floor: '2F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: -14.5,
    z: -19.5,
    amount: 45,
  },
  {
    id: 'item_ammo_2f_infirmary',
    roomId: '2f_infirmary',
    floor: '2F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 rounds inside the medical locker.',
    x: -8.3,
    z: -19.5,
    amount: 5,
  },
  {
    id: 'item_crest_key',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'key',
    keyId: 'crest_key',
    name: 'Crest Key',
    description: 'Crimson crest key. Unlocks the 1F North Gallery.',
    x: 20.5,
    z: -9.5,
  },
  {
    id: 'item_ammo_2f_master',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 tactical rounds by the hearth.',
    x: 16.3,
    z: -6.1,
    amount: 5,
  },
  {
    id: 'item_note_master_story',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'note',
    name: "Lady Ashwood's Quarantine Journal",
    description: 'Leather-bound diary dropped near the Master Suite threshold.',
    x: 17.5,
    z: -7.2,
    noteTitle: "LADY ASHWOOD'S JOURNAL — NOV 29",
    noteBody: [
      '"Dr. Vance sealed the mountain pass before the first heavy snow. When the B1 coolant line ruptured, the servants started coughing black spores inside forty minutes."',
      '"My husband locked the Crest Key inside our quarters and fled toward the Chapel. If anyone reads this, burn the basement—nothing sleeping down there is human anymore."',
    ],
  },

  // ==================== MANOR B1 ====================
  {
    id: 'item_note_b1',
    roomId: 'b1_stairwell',
    floor: 'B1',
    type: 'note',
    name: 'B1 Bio-Lab Incident Log',
    description: 'Wall terminal warning about Boss Specimen T-02 and Chapel Fuse.',
    x: -5.2,
    z: -24.5,
    noteTitle: 'SUB-LEVEL B1 — MORPHEUS & POWER FUSE',
    noteBody: [
      'Specimen T-02 "Morpheus" broke containment in the East Morgue holding the Bio-Research Tower Passcard.',
      'Maintenance moved our last Heavy Power Fuse to the Old Ashwood Chapel altar east of the Cemetery.',
    ],
  },
  {
    id: 'item_tower_passcard',
    roomId: 'b1_morgue',
    floor: 'B1',
    type: 'key',
    keyId: 'tower_passcard',
    name: 'Tower Passcard',
    description: 'Electronic clearance card. Unlocks the Bio-Research Tower across the Garden.',
    x: 9.8,
    z: -24.0,
  },
  {
    id: 'item_ammo_b1_morgue',
    roomId: 'b1_morgue',
    floor: 'B1',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds.',
    x: 3.1,
    z: -21.4,
    amount: 6,
  },
  {
    id: 'item_molotov_b1_lab',
    roomId: 'b1_bio_lab',
    floor: 'B1',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary chemical bottle. Press [6] to equip.',
    x: -5.8,
    z: -37.2,
    amount: 1,
  },
  {
    id: 'item_shells_b1_lab',
    roomId: 'b1_bio_lab',
    floor: 'B1',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (3)',
    description: '3 shotgun shells for the 12G Pump Shotgun.',
    x: -2.6,
    z: -36.8,
    amount: 3,
  },
  {
    id: 'item_spray_b1_lab',
    roomId: 'b1_bio_lab',
    floor: 'B1',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 0.4,
    z: -37.4,
    amount: 100,
  },

  // ==================== OUTSIDE BOTANICAL GARDEN, COTTAGE, ARMORY, CHAPEL ====================
  {
    id: 'item_ammo_garden_west',
    roomId: 'garden_west',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 damp rounds beside the hedge corner.',
    x: 22.0,
    z: 11.8,
    amount: 5,
  },
  {
    id: 'item_ammo_cottage_1f',
    roomId: 'cottage_1f',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 rounds on the farmhouse counter.',
    x: 31.8,
    z: 23.5,
    amount: 6,
  },
  {
    id: 'item_note_cottage_story',
    roomId: 'cottage_1f',
    floor: '1F',
    type: 'note',
    name: "Caretaker Miller's Final Note",
    description: 'Shaky pencil note pinned near the farmhouse stairs.',
    x: 26.5,
    z: 23.5,
    noteTitle: 'CARETAKER LOG — WINTER BLACKOUT',
    noteBody: [
      '"Power lines snapped across the whole valley last night. The bells at Old Chapel wouldn\'t stop ringing, and half the village crawled out of their cabins frostbitten and snarling."',
      '"I hid the Watchman\'s Shed Key upstairs in the 2F attic so looters wouldn\'t touch the 12-gauge. God help whoever takes the road south."',
    ],
  },
  {
    id: 'item_shed_key',
    roomId: 'cottage_2f',
    floor: '2F',
    type: 'key',
    keyId: 'shed_key',
    name: "Watchman's Shed Key",
    description: "Brass padlock key. Opens the Watchman's Armory south-east of the plaza.",
    x: 31.5,
    z: 16.5,
  },
  {
    id: 'item_grenade_cottage_2f',
    roomId: 'cottage_2f',
    floor: '2F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Fragmentation grenade hidden in the attic.',
    x: 31.8,
    z: 24.0,
    amount: 1,
  },
  {
    id: 'item_herb_cottage_2f',
    roomId: 'cottage_2f',
    floor: '2F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 26.2,
    z: 24.2,
    amount: 45,
  },
  {
    id: 'item_weapon_shotgun',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'weapon',
    weaponId: 'shotgun',
    name: '12G Pump Shotgun',
    description: 'Devastating close-range combat shotgun loaded with 4 shells. Press [4] to equip.',
    x: 44.0,
    z: 23.5,
    amount: 4,
  },
  {
    id: 'item_shells_armory',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (3)',
    description: '3 shotgun shells on the armory crate.',
    x: 48.0,
    z: 17.5,
    amount: 3,
  },
  {
    id: 'item_molotov_armory',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary bottle. Press [6] to equip.',
    x: 39.8,
    z: 23.5,
    amount: 1,
  },
  {
    id: 'item_note_armory_story',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'note',
    name: "Watchman's Incident Report",
    description: 'Clipboard stamped with Ashwood Security red ink.',
    x: 41.2,
    z: 18.2,
    noteTitle: 'SECURITY POST — ESCORT SIGHTING 02:15',
    noteBody: [
      '"Two armed contractors hauled a young girl in a red winter parka past the Cemetery gate toward the 5F Bio-Tower during the whiteout."',
      '"She dropped her wool mitten by the fountain and yelled for Ethan before they forced her inside. Keep the 12G Pump Shotgun loaded—something massive is loose by the Chapel."',
    ],
  },
  {
    id: 'item_note_crest_clue',
    roomId: 'garden_graveyard',
    floor: '1F',
    type: 'note',
    name: 'Mausoleum Epitaph Rubbing',
    description: 'Weathered brass plaque inside the cemetery mausoleum.',
    x: 36.0,
    z: -25.2,
    noteTitle: 'EPITAPH OF THE THREE BEASTS — TOWER 3F CIPHER',
    noteBody: [
      'Carved upon the Ashwood family crypt for the 3F Archive Shrine:',
      '"First slithers the SERPENT through the moss, then hunts the WOLF beneath the moon, above soars the EAGLE into storm."',
      'Alignment Sequence: SERPENT  —  WOLF  —  EAGLE',
    ],
  },
  {
    id: 'item_herb_graveyard',
    roomId: 'garden_graveyard',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Wild green herb growing beside a gravestone.',
    x: 31.2,
    z: -27.5,
    amount: 45,
  },
  {
    id: 'item_ammo_graveyard',
    roomId: 'garden_graveyard',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds hidden behind a headstone.',
    x: 41.0,
    z: -27.5,
    amount: 6,
  },
  {
    id: 'item_power_fuse',
    roomId: 'chapel_nave',
    floor: '1F',
    type: 'key',
    keyId: 'power_fuse',
    name: 'Heavy Power Fuse',
    description: 'High-voltage relay fuse guarded by The Executioner. Restores power at Tower 2F.',
    x: 54.6,
    z: -26.0,
  },
  {
    id: 'item_shells_chapel',
    roomId: 'chapel_nave',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (3)',
    description: '3 shells left behind the chapel altar.',
    x: 54.6,
    z: -29.5,
    amount: 3,
  },
  {
    id: 'item_spray_chapel',
    roomId: 'chapel_nave',
    floor: '1F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 54.6,
    z: -21.5,
    amount: 100,
  },
  {
    id: 'item_note_chapel_story',
    roomId: 'chapel_nave',
    floor: '1F',
    type: 'note',
    name: "Father Holloway's Confession",
    description: 'Rain-warped parish ledger left between the pews.',
    x: 46.2,
    z: -26.0,
    noteTitle: 'ASHWOOD PARISH — LAST RITES',
    noteBody: [
      '"They brought the Heavy Power Fuse here when the Tower generators burned out, hoping to starve whatever was growing on the upper decks."',
      '"Our bell-ringer inhaled the mist and swelled into a monster with an iron axe. I barred the nave doors and prayed the cold would claim me before he did."',
    ],
  },

  // ==================== OUTSIDE SNOW VILLAGE & FROZEN OVERLOOK ====================
  {
    id: 'item_note_convoy',
    roomId: 'village_trail',
    floor: '1F',
    type: 'note',
    name: 'Fallen Ranger Radio Log',
    description: 'Frozen field pad clutched by a dead convoy operative.',
    x: 54.0,
    z: 18.0,
    noteTitle: 'CONVOY AMBUSH — EMERGENCY RADIO CIPHER',
    noteBody: [
      '"The villagers turned in the blizzard. We crashed in the Square—our survivors locked the heavy supplies inside the Frozen Mill Barn."',
      '"To trip the Mill electronic latch and ping extraction, tune the wrecked truck\'s Emergency Field Radio Relay to:"',
      'CHANNEL: 04   ·   BAND: B   ·   SQUELCH: 72',
    ],
  },
  {
    id: 'item_ammo_village',
    roomId: 'snow_village_square',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 cold rounds inside a cracked convoy ammo tin.',
    x: 38.5,
    z: 36.2,
    amount: 6,
  },
  {
    id: 'item_herb_village',
    roomId: 'snow_village_square',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Frost-hardy Green Herb growing by the village shrine.',
    x: 24.0,
    z: 38.0,
    amount: 45,
  },
  {
    id: 'item_note_mill_story',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'note',
    name: 'Dr. Moreau Winter Ledger',
    description: 'Confidential field transcript revealing Maya’s location.',
    x: 6.5,
    z: 35.0,
    noteTitle: 'PROJECT WINTER SHROUD — SUBJECT MAYA REED',
    noteBody: [
      'Transcript dated Dec 10: "The child carries natural immunity to the sub-zero Mold strain. We transferred her into evacuation custody atop the 5F Bio-Research Tower while Apex Tyrant T-04 guards the helipad."',
      'Our chopper awaits the 5F Rooftop Extraction Flare once Tyrant T-04 is neutralized.',
    ],
  },
  {
    id: 'item_shells_mill',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (4)',
    description: '4 heavy buckshot shells stashed in the grain mill.',
    x: 5.0,
    z: 29.0,
    amount: 4,
  },
  {
    id: 'item_molotov_mill',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Winter kerosene bottle. Press [6] to equip.',
    x: 5.0,
    z: 40.5,
    amount: 1,
  },
  {
    id: 'item_spray_mill',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 11.5,
    z: 40.5,
    amount: 100,
  },
  {
    id: 'item_note_overlook',
    roomId: 'frozen_overlook',
    floor: '1F',
    type: 'note',
    name: 'Recon Scout Sitrep',
    description: 'Final message scratched onto a frost-covered clipboard.',
    x: 36.0,
    z: -39.0,
    noteTitle: 'NORTH RIDGE OVERLOOK — EVACUATION CORRIDOR',
    noteBody: [
      '"From up here we saw the Bio-Research Tower Beacon lit against the blizzard. If you have the Chapel Power Fuse, restore 2F Grid power, grab the 4F Vault Card, and climb to 5F."',
      '"Left a Frag Grenade and Green Herb for whoever makes it through the graveyard."',
    ],
  },
  {
    id: 'item_grenade_overlook',
    roomId: 'frozen_overlook',
    floor: '1F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Military frag grenade left by the fallen recon scout.',
    x: 32.0,
    z: -38.5,
    amount: 1,
  },
  {
    id: 'item_herb_overlook',
    roomId: 'frozen_overlook',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 40.2,
    z: -38.5,
    amount: 45,
  },

  // ==================== BUILDING 2: 5-FLOOR BIO-RESEARCH TOWER ====================
  {
    id: 'item_note_tower_dir',
    roomId: 'tower_1f_lobby',
    floor: '1F',
    type: 'note',
    name: 'Tower Vertical Containment Memo',
    description: 'Security directive on the 1F Tower reception desk.',
    x: 58.2,
    z: -3.2,
    noteTitle: 'BIO-RESEARCH TOWER — 5-FLOOR EVACUATION',
    noteBody: [
      '1F Lobby -> 2F Power Grid -> 3F Beast Archive -> 4F Bio-Reactor -> 5F Rooftop Helipad.',
      'Warning: Upper floors have no power. Insert the Heavy Power Fuse from Old Ashwood Chapel at the 2F Breaker.',
      'Defeat Apex Tyrant T-04 on 5F to safely trigger the Extraction Flare.',
    ],
  },
  {
    id: 'item_ammo_tower_1f',
    roomId: 'tower_1f_lobby',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 rounds left under the security desk.',
    x: 54.6,
    z: -13.5,
    amount: 6,
  },
  {
    id: 'item_shells_tower_2f',
    roomId: 'tower_2f_breaker',
    floor: '2F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (2)',
    description: '2 shells next to the relay cabinets.',
    x: 61.5,
    z: 3.5,
    amount: 2,
  },
  {
    id: 'item_note_tower_2f_story',
    roomId: 'tower_2f_breaker',
    floor: '2F',
    type: 'note',
    name: 'Torn Jacket Cuff & Guard Note',
    description: 'Crayon-scrawled scrap tucked beside a snapped breaker tag.',
    x: 62.5,
    z: -8.5,
    noteTitle: 'BREAKER DECK — MAYA TRAIL CONFIRMED',
    noteBody: [
      'Pinned to a guard shift slip is a torn cuff from Maya\'s red winter coat and faint handwriting in charcoal:',
      '"Dad — they took me up the metal stairs past the monster tanks. I left my button on 4F. Don\'t leave me."',
    ],
  },
  {
    id: 'item_note_reactor_clue',
    roomId: 'tower_3f_archive',
    floor: '3F',
    type: 'note',
    name: 'Reactor Pressure Calibration Sheet',
    description: 'Engineering sheet clipped inside the 3F Archive.',
    x: 61.8,
    z: -12.8,
    noteTitle: '4F BIO-REACTOR — VALVE PRESSURE CODE',
    noteBody: [
      'Set the three 4F containment valve gauges exactly to:',
      'PRIMARY = 3   ·   COOLANT = 1   ·   PURGE = 4   (Code: 3 - 1 - 4)',
    ],
  },
  {
    id: 'item_grenade_tower_3f',
    roomId: 'tower_3f_archive',
    floor: '3F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Military fragmentation grenade for the final rooftop battle.',
    x: 55.2,
    z: 3.8,
    amount: 1,
  },
  {
    id: 'item_shells_tower_4f',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (3)',
    description: '3 emergency shells before the rooftop.',
    x: 63.0,
    z: 3.5,
    amount: 3,
  },
  {
    id: 'item_spray_tower_4f',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 55.2,
    z: 3.5,
    amount: 100,
  },
  {
    id: 'item_note_tower_4f_story',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    type: 'note',
    name: "Dr. Vance's Evacuation Order",
    description: 'Stamped emergency protocol beside the containment tubes.',
    x: 62.8,
    z: -11.5,
    noteTitle: 'BLACKOUT DIRECTIVE — HELIPAD SEAL',
    noteBody: [
      '"Evac helicopter Theta-3 cannot land while Subject T-04 patrols the 5F snow pad. The Reed girl is secured in the rooftop airlock shelter."',
      '"Whoever opens the 4F Reactor Interlock will face Apex Tyrant T-04 in open blizzard conditions. Save every explosive and shell you have left."',
    ],
  },
];

export const ENEMIES: EnemyDef[] = [
  // Manor 1F & Greenhouse (Melee-only survival horror monsters: Crawler 7, Villager 10, Mutated Stalker 12, Crimson 15, Brute 20, Bosses 22-28)
  { id: 'z_greenhouse_1', roomId: 'greenhouse', floor: '1F', kind: 'crawler', x: -21.5, z: -2.2, hp: 45, speed: 2.45, damage: 7 },
  { id: 'z_greenhouse_2', roomId: 'greenhouse', floor: '1F', kind: 'spitter', x: -24.8, z: 1.5, hp: 85, speed: 1.85, damage: 12 },
  { id: 'z_storeroom_1', roomId: 'north_storeroom', floor: '1F', kind: 'zombie', x: 4.5, z: -9.5, hp: 50, speed: 1.55, damage: 10 },
  { id: 'z_banquet_1', roomId: 'east_banquet', floor: '1F', kind: 'zombie', x: 11.5, z: 2.8, hp: 55, speed: 1.55, damage: 10 },
  { id: 'z_banquet_2', roomId: 'east_banquet', floor: '1F', kind: 'crawler', x: 14.8, z: -1.8, hp: 48, speed: 2.5, damage: 7 },
  { id: 'z_corridor_1', roomId: 'east_corridor', floor: '1F', kind: 'crawler', x: 12.0, z: -8.6, hp: 52, speed: 2.55, damage: 7 },
  { id: 'z_corridor_2', roomId: 'east_corridor', floor: '1F', kind: 'crimson', x: 12.0, z: -13.4, hp: 78, speed: 2.2, damage: 15 },
  { id: 'z_guard_1', roomId: 'guardroom', floor: '1F', kind: 'zombie', x: 17.8, z: -12.8, hp: 60, speed: 1.65, damage: 10 },
  { id: 'z_guard_2', roomId: 'guardroom', floor: '1F', kind: 'crimson', x: 20.5, z: -10.2, hp: 82, speed: 2.25, damage: 15 },
  { id: 'z_gallery_1', roomId: 'art_gallery', floor: '1F', kind: 'spitter', x: -5.0, z: -10.5, hp: 90, speed: 1.9, damage: 12 },
  { id: 'z_gallery_2', roomId: 'art_gallery', floor: '1F', kind: 'crimson', x: -2.2, z: -15.5, hp: 82, speed: 2.25, damage: 15 },

  // Manor 2F
  { id: 'z_2f_balcony', roomId: '2f_balcony', floor: '2F', kind: 'zombie', x: 4.5, z: -7.6, hp: 60, speed: 1.6, damage: 10 },
  { id: 'z_2f_lib_1', roomId: '2f_library', floor: '2F', kind: 'crawler', x: -10.4, z: -6.4, hp: 52, speed: 2.55, damage: 7 },
  { id: 'z_2f_lib_2', roomId: '2f_library', floor: '2F', kind: 'crimson', x: -13.6, z: -11.5, hp: 82, speed: 2.2, damage: 15 },
  { id: 'z_2f_hall_1', roomId: '2f_east_hall', floor: '2F', kind: 'zombie', x: 10.6, z: -6.8, hp: 65, speed: 1.7, damage: 10 },
  { id: 'z_2f_hall_2', roomId: '2f_east_hall', floor: '2F', kind: 'spitter', x: 12.8, z: -12.0, hp: 90, speed: 1.9, damage: 12 },
  { id: 'z_2f_master_1', roomId: '2f_master_suite', floor: '2F', kind: 'crimson', x: 19.5, z: -9.5, hp: 92, speed: 2.3, damage: 15 },

  // Manor B1 (BOSS #1: SPECIMEN T-02 "MORPHEUS")
  { id: 'z_b1_stairs', roomId: 'b1_stairwell', floor: 'B1', kind: 'crawler', x: -2.0, z: -25.2, hp: 55, speed: 2.55, damage: 7 },
  { id: 'z_b1_morgue_1', roomId: 'b1_morgue', floor: 'B1', kind: 'crimson', x: 5.5, z: -22.5, hp: 85, speed: 2.25, damage: 15 },
  { id: 'boss_morpheus', roomId: 'b1_morgue', floor: 'B1', kind: 'brute', bossName: 'SPECIMEN T-02 "MORPHEUS"', x: 8.8, z: -25.2, hp: 280, speed: 2.05, damage: 22 },
  { id: 'z_b1_lab_1', roomId: 'b1_bio_lab', floor: 'B1', kind: 'spitter', x: -5.2, z: -31.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_b1_lab_2', roomId: 'b1_bio_lab', floor: 'B1', kind: 'crimson', x: -0.5, z: -34.5, hp: 88, speed: 2.25, damage: 15 },

  // Snowy Botanical Grounds, Ashwood Village, Overlook, Caretaker's House, Armory, Chapel (BOSS #2)
  { id: 'z_garden_west_1', roomId: 'garden_west', floor: '1F', kind: 'crawler', x: 24.5, z: 5.0, hp: 55, speed: 2.6, damage: 7 },
  { id: 'z_garden_plaza_1', roomId: 'garden_plaza', floor: '1F', kind: 'zombie', x: 33.0, z: 6.5, hp: 65, speed: 1.7, damage: 10 },
  { id: 'z_garden_plaza_2', roomId: 'garden_plaza', floor: '1F', kind: 'spitter', x: 39.0, z: -8.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_garden_grave_1', roomId: 'garden_graveyard', floor: '1F', kind: 'crawler', x: 32.5, z: -22.0, hp: 58, speed: 2.65, damage: 7 },
  { id: 'z_garden_grave_2', roomId: 'garden_graveyard', floor: '1F', kind: 'crimson', x: 39.5, z: -24.5, hp: 88, speed: 2.3, damage: 15 },
  { id: 'z_overlook_1', roomId: 'frozen_overlook', floor: '1F', kind: 'zombie', x: 32.5, z: -36.0, hp: 68, speed: 1.75, damage: 10 },
  { id: 'z_overlook_2', roomId: 'frozen_overlook', floor: '1F', kind: 'crimson', x: 39.5, z: -38.0, hp: 90, speed: 2.3, damage: 15 },
  { id: 'z_garden_east_1', roomId: 'garden_east', floor: '1F', kind: 'zombie', x: 48.0, z: -2.0, hp: 70, speed: 1.75, damage: 10 },

  // Snowy Village Trail, Square, & Frozen Mill
  { id: 'z_vtrail_1', roomId: 'village_trail', floor: '1F', kind: 'crawler', x: 54.0, z: 12.5, hp: 58, speed: 2.6, damage: 7 },
  { id: 'z_vsq_1', roomId: 'snow_village_square', floor: '1F', kind: 'zombie', x: 45.0, z: 32.5, hp: 70, speed: 1.7, damage: 10 },
  { id: 'z_vsq_2', roomId: 'snow_village_square', floor: '1F', kind: 'zombie', x: 28.0, z: 39.0, hp: 70, speed: 1.7, damage: 10 },
  { id: 'z_vsq_3', roomId: 'snow_village_square', floor: '1F', kind: 'spitter', x: 21.0, z: 30.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_vsq_4', roomId: 'snow_village_square', floor: '1F', kind: 'crimson', x: 42.0, z: 39.5, hp: 90, speed: 2.25, damage: 15 },
  { id: 'z_mill_1', roomId: 'frozen_mill', floor: '1F', kind: 'brute', x: 9.0, z: 35.0, hp: 150, speed: 1.95, damage: 20 },
  { id: 'z_mill_2', roomId: 'frozen_mill', floor: '1F', kind: 'crawler', x: 6.0, z: 39.0, hp: 58, speed: 2.6, damage: 7 },

  { id: 'z_cottage_1', roomId: 'cottage_1f', floor: '1F', kind: 'zombie', x: 27.5, z: 21.0, hp: 65, speed: 1.7, damage: 10 },
  { id: 'z_cottage_2', roomId: 'cottage_1f', floor: '1F', kind: 'crimson', x: 31.0, z: 18.0, hp: 85, speed: 2.25, damage: 15 },
  { id: 'z_cottage_2f_1', roomId: 'cottage_2f', floor: '2F', kind: 'crawler', x: 28.5, z: 21.5, hp: 58, speed: 2.6, damage: 7 },
  { id: 'z_cottage_2f_2', roomId: 'cottage_2f', floor: '2F', kind: 'spitter', x: 31.5, z: 19.5, hp: 95, speed: 1.9, damage: 12 },

  { id: 'z_armory_1', roomId: 'armory_shed', floor: '1F', kind: 'crimson', x: 44.0, z: 19.5, hp: 90, speed: 2.3, damage: 15 },
  { id: 'z_armory_2', roomId: 'armory_shed', floor: '1F', kind: 'spitter', x: 47.5, z: 22.0, hp: 95, speed: 1.9, damage: 12 },

  { id: 'z_chapel_1', roomId: 'chapel_nave', floor: '1F', kind: 'crawler', x: 47.5, z: -21.0, hp: 58, speed: 2.6, damage: 7 },
  { id: 'boss_executioner', roomId: 'chapel_nave', floor: '1F', kind: 'executioner', bossName: 'THE BELLTOWER EXECUTIONER', x: 52.5, z: -26.0, hp: 360, speed: 2.15, damage: 25 },

  // 5-Floor Bio-Research Tower (BOSS #3: APEX TYRANT T-04)
  { id: 'z_tower_1f_1', roomId: 'tower_1f_lobby', floor: '1F', kind: 'spitter', x: 60.0, z: -10.5, hp: 100, speed: 1.95, damage: 12 },
  { id: 'z_tower_2f_1', roomId: 'tower_2f_breaker', floor: '2F', kind: 'crawler', x: 58.0, z: 1.5, hp: 62, speed: 2.65, damage: 7 },
  { id: 'z_tower_2f_2', roomId: 'tower_2f_breaker', floor: '2F', kind: 'crimson', x: 59.5, z: -11.5, hp: 92, speed: 2.35, damage: 15 },
  { id: 'z_tower_3f_1', roomId: 'tower_3f_archive', floor: '3F', kind: 'spitter', x: 59.0, z: -2.0, hp: 105, speed: 1.95, damage: 12 },
  { id: 'z_tower_3f_2', roomId: 'tower_3f_archive', floor: '3F', kind: 'crimson', x: 59.0, z: -11.0, hp: 95, speed: 2.35, damage: 15 },
  { id: 'z_tower_4f_1', roomId: 'tower_4f_reactor', floor: '4F', kind: 'crimson', x: 61.5, z: -3.5, hp: 95, speed: 2.35, damage: 15 },
  { id: 'z_tower_4f_brute', roomId: 'tower_4f_reactor', floor: '4F', kind: 'brute', x: 58.5, z: 0.5, hp: 165, speed: 2.0, damage: 20 },
  { id: 'z_tower_5f_crimson', roomId: 'tower_5f_helipad', floor: '5F', kind: 'crimson', x: 61.5, z: -11.0, hp: 95, speed: 2.35, damage: 15 },
  { id: 'boss_tyrant', roomId: 'tower_5f_helipad', floor: '5F', kind: 'tyrant', bossName: 'APEX TYRANT T-04', x: 59.5, z: -5.0, hp: 460, speed: 2.3, damage: 28 },
];

export const PROPS: PropDef[] = [
  // Manor 1F
  { id: 'foyer_stair', roomId: 'main_foyer', floor: '1F', kind: 'staircase', x: 0, z: -3.3 },
  { id: 'foyer_p1', roomId: 'main_foyer', floor: '1F', kind: 'pillar', x: -4.2, z: -1.8, collider: { halfW: 0.45, halfD: 0.45, height: 8.4 } },
  { id: 'foyer_p2', roomId: 'main_foyer', floor: '1F', kind: 'pillar', x: 4.2, z: -1.8, collider: { halfW: 0.45, halfD: 0.45, height: 8.4 } },
  { id: 'foyer_p3', roomId: 'main_foyer', floor: '1F', kind: 'pillar', x: -4.2, z: 2.8, collider: { halfW: 0.45, halfD: 0.45, height: 8.4 } },
  { id: 'foyer_p4', roomId: 'main_foyer', floor: '1F', kind: 'pillar', x: 4.2, z: 2.8, collider: { halfW: 0.45, halfD: 0.45, height: 8.4 } },
  { id: 'foyer_shutter', roomId: 'main_foyer', floor: '1F', kind: 'shutter', x: 0, z: 5.85 },

  { id: 'study_desk', roomId: 'west_study', floor: '1F', kind: 'typewriter_desk', x: -13.2, z: -1.0, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: 'study_book1', roomId: 'west_study', floor: '1F', kind: 'bookcase', x: -15.4, z: -1.4, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 1.3 } },
  { id: 'study_book2', roomId: 'west_study', floor: '1F', kind: 'bookcase', x: -10.2, z: -2.4, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'study_chair', roomId: 'west_study', floor: '1F', kind: 'armchair', x: -10.8, z: 3.4, rotY: -Math.PI / 4, collider: { halfW: 0.55, halfD: 0.55 } },

  // West Greenhouse Conservatory
  { id: 'green_planter1', roomId: 'greenhouse', floor: '1F', kind: 'planter', x: -20.5, z: -2.5, collider: { halfW: 1.2, halfD: 0.7 } },
  { id: 'green_planter2', roomId: 'greenhouse', floor: '1F', kind: 'planter', x: -20.5, z: 2.5, collider: { halfW: 1.2, halfD: 0.7 } },
  { id: 'green_planter3', roomId: 'greenhouse', floor: '1F', kind: 'planter', x: -25.2, z: 0.0, rotY: Math.PI / 2, collider: { halfW: 0.7, halfD: 1.2 } },
  { id: 'green_crate', roomId: 'greenhouse', floor: '1F', kind: 'crate', x: -26.8, z: -4.2, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'green_blood', roomId: 'greenhouse', floor: '1F', kind: 'blood_pool', x: -23.0, z: 0.5 },

  { id: 'banquet_table', roomId: 'east_banquet', floor: '1F', kind: 'banquet_table', x: 11.8, z: 0.8, collider: { halfW: 2.1, halfD: 0.75 } },
  { id: 'banquet_fire', roomId: 'east_banquet', floor: '1F', kind: 'fireplace', x: 16.3, z: -2.6, rotY: -Math.PI / 2, collider: { halfW: 0.55, halfD: 1.2 } },
  { id: 'banquet_blood', roomId: 'east_banquet', floor: '1F', kind: 'blood_pool', x: 9.8, z: 2.8 },

  { id: 'corr_crate', roomId: 'east_corridor', floor: '1F', kind: 'crate', x: 10.3, z: -10.2, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'corr_blood', roomId: 'east_corridor', floor: '1F', kind: 'blood_pool', x: 12.2, z: -12.8 },
  { id: 'guard_lock1', roomId: 'guardroom', floor: '1F', kind: 'locker', x: 17.5, z: -14.9, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'guard_lock2', roomId: 'guardroom', floor: '1F', kind: 'locker', x: 20.5, z: -14.9, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'guard_crate', roomId: 'guardroom', floor: '1F', kind: 'crate', x: 19.0, z: -9.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'guard_corpse', roomId: 'guardroom', floor: '1F', kind: 'corpse_guard', x: 16.2, z: -9.0, rotY: 0.7 },

  { id: 'store_crate', roomId: 'north_storeroom', floor: '1F', kind: 'crate', x: 4.5, z: -9.8, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'gal_pedestal', roomId: 'art_gallery', floor: '1F', kind: 'pedestal', x: -2.6, z: -12.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'gal_paint1', roomId: 'art_gallery', floor: '1F', kind: 'painting', x: -6.78, z: -9.5, rotY: Math.PI / 2 },
  { id: 'gal_paint2', roomId: 'art_gallery', floor: '1F', kind: 'painting', x: -6.78, z: -14.5, rotY: Math.PI / 2 },
  { id: 'gal_paint3', roomId: 'art_gallery', floor: '1F', kind: 'painting', x: 1.58, z: -9.5, rotY: -Math.PI / 2 },
  { id: 'gal_blood', roomId: 'art_gallery', floor: '1F', kind: 'blood_pool', x: -3.2, z: -15.5 },

  // Manor 2F
  { id: '2f_lib_clock', roomId: '2f_library', floor: '2F', kind: 'grandfather_clock', x: -15.1, z: -6.2, rotY: Math.PI / 2, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: '2f_lib_book1', roomId: '2f_library', floor: '2F', kind: 'bookcase', x: -11.5, z: -9.2, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: '2f_lib_book2', roomId: '2f_library', floor: '2F', kind: 'bookcase', x: -15.4, z: -11.2, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 1.3 } },
  { id: '2f_lib_blood', roomId: '2f_library', floor: '2F', kind: 'blood_pool', x: -13.2, z: -11.2 },
  { id: '2f_inf_desk', roomId: '2f_infirmary', floor: '2F', kind: 'typewriter_desk', x: -13.0, z: -16.8, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: '2f_inf_lock', roomId: '2f_infirmary', floor: '2F', kind: 'locker', x: -8.5, z: -15.5, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: '2f_hall_blood', roomId: '2f_east_hall', floor: '2F', kind: 'blood_pool', x: 11.5, z: -9.8 },
  { id: '2f_mast_fire', roomId: '2f_master_suite', floor: '2F', kind: 'fireplace', x: 22.4, z: -9.5, rotY: -Math.PI / 2, collider: { halfW: 0.55, halfD: 1.2 } },
  { id: '2f_mast_chair', roomId: '2f_master_suite', floor: '2F', kind: 'armchair', x: 18.5, z: -12.0, rotY: 0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: '2f_mast_ped', roomId: '2f_master_suite', floor: '2F', kind: 'pedestal', x: 20.5, z: -9.5, collider: { halfW: 0.55, halfD: 0.55 } },

  // Manor B1
  { id: 'b1_term', roomId: 'b1_stairwell', floor: 'B1', kind: 'terminal', x: -5.2, z: -24.0, rotY: Math.PI / 4, collider: { halfW: 0.6, halfD: 0.5 } },
  { id: 'b1_morg_t1', roomId: 'b1_morgue', floor: 'B1', kind: 'morgue_table', x: 5.5, z: -24.0, collider: { halfW: 0.9, halfD: 0.5 } },
  { id: 'b1_morg_lock', roomId: 'b1_morgue', floor: 'B1', kind: 'locker', x: 10.7, z: -26.5, rotY: -Math.PI / 2, collider: { halfW: 0.45, halfD: 0.85 } },
  { id: 'b1_morg_blood', roomId: 'b1_morgue', floor: 'B1', kind: 'blood_pool', x: 7.5, z: -25.2 },
  { id: 'b1_morg_corpse', roomId: 'b1_morgue', floor: 'B1', kind: 'corpse_guard', x: 9.8, z: -21.8, rotY: -1.1 },
  { id: 'b1_tube1', roomId: 'b1_bio_lab', floor: 'B1', kind: 'bio_tube', x: -6.0, z: -31.5, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'b1_tube2', roomId: 'b1_bio_lab', floor: 'B1', kind: 'bio_tube', x: 0.1, z: -31.5, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'b1_tube3', roomId: 'b1_bio_lab', floor: 'B1', kind: 'bio_tube', x: -6.0, z: -35.5, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'b1_tube4', roomId: 'b1_bio_lab', floor: 'B1', kind: 'bio_tube', x: 0.1, z: -35.5, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'b1_lab_blood', roomId: 'b1_bio_lab', floor: 'B1', kind: 'blood_pool', x: -2.8, z: -33.5 },

  // Snowy Botanical Grounds & North Overlook
  { id: 'garden_fountain', roomId: 'garden_plaza', floor: '1F', kind: 'fountain', x: 36.0, z: -2.0, collider: { halfW: 2.1, halfD: 2.1, height: 3.0 } },
  { id: 'garden_p1', roomId: 'garden_plaza', floor: '1F', kind: 'pillar', x: 30.8, z: -12.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.2 } },
  { id: 'garden_p2', roomId: 'garden_plaza', floor: '1F', kind: 'pillar', x: 41.2, z: -12.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.2 } },
  { id: 'garden_west_blood', roomId: 'garden_west', floor: '1F', kind: 'blood_pool', x: 20.5, z: 1.5 },
  { id: 'garden_mausoleum', roomId: 'garden_graveyard', floor: '1F', kind: 'mausoleum', x: 36.0, z: -27.2, collider: { halfW: 2.2, halfD: 1.1, height: 3.2 } },
  { id: 'garden_g1', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 31.5, z: -21.0, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g2', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 31.5, z: -26.5, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g3', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 40.5, z: -21.0, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g4', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 40.5, z: -26.5, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_crate', roomId: 'garden_west', floor: '1F', kind: 'crate', x: 22.0, z: 10.6, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'garden_blood', roomId: 'garden_east', floor: '1F', kind: 'blood_pool', x: 49.0, z: -5.0 },
  { id: 'overlook_shrine', roomId: 'frozen_overlook', floor: '1F', kind: 'village_shrine', x: 36.0, z: -41.5, collider: { halfW: 0.7, halfD: 0.7, height: 2.4 } },
  { id: 'overlook_corpse', roomId: 'frozen_overlook', floor: '1F', kind: 'corpse_guard', x: 36.0, z: -38.8, rotY: 0.4 },
  { id: 'overlook_crate', roomId: 'frozen_overlook', floor: '1F', kind: 'crate', x: 32.0, z: -39.6, collider: { halfW: 0.55, halfD: 0.55 } },

  // Snowy Ashwood Village Lane, Square & Frozen Mill
  { id: 'vtrail_corpse', roomId: 'village_trail', floor: '1F', kind: 'corpse_guard', x: 54.2, z: 18.2, rotY: -0.6 },
  { id: 'vtrail_blood', roomId: 'village_trail', floor: '1F', kind: 'blood_pool', x: 53.6, z: 13.5 },
  { id: 'vsq_truck', roomId: 'snow_village_square', floor: '1F', kind: 'rescue_truck', x: 37.5, z: 33.8, rotY: 0.35, collider: { halfW: 2.3, halfD: 1.35, height: 2.2 } },
  { id: 'vsq_radio', roomId: 'snow_village_square', floor: '1F', kind: 'radio_terminal', x: 33.8, z: 35.5, rotY: Math.PI / 4, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'vsq_shrine', roomId: 'snow_village_square', floor: '1F', kind: 'village_shrine', x: 24.0, z: 35.5, collider: { halfW: 0.7, halfD: 0.7, height: 2.4 } },
  { id: 'vsq_corpse', roomId: 'snow_village_square', floor: '1F', kind: 'corpse_guard', x: 34.8, z: 31.2, rotY: 1.5 },
  { id: 'vsq_blood1', roomId: 'snow_village_square', floor: '1F', kind: 'blood_pool', x: 46.5, z: 31.0 },
  { id: 'vsq_blood2', roomId: 'snow_village_square', floor: '1F', kind: 'blood_pool', x: 31.5, z: 38.0 },
  { id: 'mill_crate1', roomId: 'frozen_mill', floor: '1F', kind: 'crate', x: 5.0, z: 28.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'mill_crate2', roomId: 'frozen_mill', floor: '1F', kind: 'crate', x: 5.0, z: 41.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'mill_desk', roomId: 'frozen_mill', floor: '1F', kind: 'typewriter_desk', x: 6.5, z: 35.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 1.1 } },
  { id: 'mill_blood', roomId: 'frozen_mill', floor: '1F', kind: 'blood_pool', x: 10.5, z: 35.0 },

  // Caretaker's House (1F & 2F)
  { id: 'cott_stair', roomId: 'cottage_1f', floor: '1F', kind: 'cottage_staircase', x: 23.3, z: 19.5 },
  { id: 'cott_table', roomId: 'cottage_1f', floor: '1F', kind: 'banquet_table', x: 29.0, z: 21.5, collider: { halfW: 2.0, halfD: 0.7 } },
  { id: 'cott_fire', roomId: 'cottage_1f', floor: '1F', kind: 'fireplace', x: 33.4, z: 20.0, rotY: -Math.PI / 2, collider: { halfW: 0.55, halfD: 1.1 } },
  { id: 'cott_blood', roomId: 'cottage_1f', floor: '1F', kind: 'blood_pool', x: 28.0, z: 17.5 },
  { id: 'cott2_crate', roomId: 'cottage_2f', floor: '2F', kind: 'crate', x: 32.5, z: 24.8, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'cott2_desk', roomId: 'cottage_2f', floor: '2F', kind: 'typewriter_desk', x: 29.5, z: 15.5, collider: { halfW: 1.1, halfD: 0.6 } },

  // Watchman's Armory Shed
  { id: 'arm_lock1', roomId: 'armory_shed', floor: '1F', kind: 'locker', x: 46.5, z: 25.0, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'arm_lock2', roomId: 'armory_shed', floor: '1F', kind: 'locker', x: 43.0, z: 25.0, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'arm_crate', roomId: 'armory_shed', floor: '1F', kind: 'crate', x: 48.0, z: 16.5, collider: { halfW: 0.55, halfD: 0.55 } },

  // Old Ashwood Chapel
  { id: 'chapel_altar', roomId: 'chapel_nave', floor: '1F', kind: 'altar', x: 54.6, z: -26.0, rotY: -Math.PI / 2, collider: { halfW: 0.75, halfD: 1.4 } },
  { id: 'chapel_pew1', roomId: 'chapel_nave', floor: '1F', kind: 'pew', x: 48.0, z: -22.2, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'chapel_pew2', roomId: 'chapel_nave', floor: '1F', kind: 'pew', x: 48.0, z: -29.8, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'chapel_blood', roomId: 'chapel_nave', floor: '1F', kind: 'blood_pool', x: 51.0, z: -26.0 },

  // 5-Floor Bio-Research Tower
  { id: 'tower_1f_desk', roomId: 'tower_1f_lobby', floor: '1F', kind: 'typewriter_desk', x: 58.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 1.1 } },
  { id: 'tower_1f_lock', roomId: 'tower_1f_lobby', floor: '1F', kind: 'locker', x: 54.4, z: -14.8, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'tower_2f_breaker_box', roomId: 'tower_2f_breaker', floor: '2F', kind: 'breaker_panel', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.55, halfD: 0.85 } },
  { id: 'tower_2f_crate', roomId: 'tower_2f_breaker', floor: '2F', kind: 'crate', x: 61.5, z: 4.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'tower_2f_corpse', roomId: 'tower_2f_breaker', floor: '2F', kind: 'corpse_guard', x: 57.5, z: -12.0, rotY: 1.2 },
  { id: 'tower_3f_shrine', roomId: 'tower_3f_archive', floor: '3F', kind: 'puzzle_shrine', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_3f_book', roomId: 'tower_3f_archive', floor: '3F', kind: 'bookcase', x: 61.8, z: -14.8, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'tower_4f_console', roomId: 'tower_4f_reactor', floor: '4F', kind: 'terminal', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_4f_tube1', roomId: 'tower_4f_reactor', floor: '4F', kind: 'bio_tube', x: 59.5, z: -12.0, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_4f_tube2', roomId: 'tower_4f_reactor', floor: '4F', kind: 'bio_tube', x: 59.5, z: 2.0, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_5f_beacon', roomId: 'tower_5f_helipad', floor: '5F', kind: 'helipad_beacon', x: 58.5, z: -5.0 },
  { id: 'tower_5f_crate1', roomId: 'tower_5f_helipad', floor: '5F', kind: 'crate', x: 64.5, z: -13.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'tower_5f_crate2', roomId: 'tower_5f_helipad', floor: '5F', kind: 'crate', x: 55.0, z: 3.5, collider: { halfW: 0.55, halfD: 0.55 } },
];

export function buildWallColliders(): WallRect[] {
  const t = 0.4;
  const walls: WallRect[] = [];

  type WallOpts = {
    isFence?: boolean;
    isLab?: boolean;
    isTower?: boolean;
    isRailing?: boolean;
    isHedge?: boolean;
    isWoodHouse?: boolean;
    isChapel?: boolean;
    isGlass?: boolean;
  };

  const pushXWall = (
    z: number,
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    gaps: Array<[number, number]> = [],
    opts: WallOpts = {}
  ) => {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cursor = minX;
    for (const [gMin, gMax] of sorted) {
      if (gMin > cursor + 0.05) {
        walls.push({ minX: cursor, maxX: gMin, minZ: z - t / 2, maxZ: z + t / 2, minY, maxY, ...opts });
      }
      cursor = Math.max(cursor, gMax);
    }
    if (maxX > cursor + 0.05) {
      walls.push({ minX: cursor, maxX, minZ: z - t / 2, maxZ: z + t / 2, minY, maxY, ...opts });
    }
  };

  const pushZWall = (
    x: number,
    minZ: number,
    maxZ: number,
    minY: number,
    maxY: number,
    gaps: Array<[number, number]> = [],
    opts: WallOpts = {}
  ) => {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cursor = minZ;
    for (const [gMin, gMax] of sorted) {
      if (gMin > cursor + 0.05) {
        walls.push({ minX: x - t / 2, maxX: x + t / 2, minZ: cursor, maxZ: gMin, minY, maxY, ...opts });
      }
      cursor = Math.max(cursor, gMax);
    }
    if (maxZ > cursor + 0.05) {
      walls.push({ minX: x - t / 2, maxX: x + t / 2, minZ: cursor, maxZ, minY, maxY, ...opts });
    }
  };

  // ==================== MANOR 1F & GREENHOUSE ====================
  pushXWall(6, -7.2, 7.2, 0, 8.6);
  pushXWall(-6, -7.2, 7.2, 0, 4.2, [[-5.3, -3.1], [-1.45, 1.45], [3.1, 5.3]]);
  pushZWall(-7, -6, 6, 0, 4.2, [[0.4, 2.6]]);
  pushZWall(-7, -5.6, 6, 4.2, 8.6);
  pushZWall(7, -6, 6, 0, 4.2, [[0.4, 2.6]]);
  pushZWall(7, -5.6, 6, 4.2, 8.6);

  pushZWall(-1.55, -5.6, -1.0, 0, 5.6, [], { isRailing: true });
  pushZWall(1.55, -5.6, -1.0, 0, 5.6, [], { isRailing: true });

  // West Study (with Greenhouse door at x = -16, z: 0.4..2.6)
  pushXWall(-3, -16.2, -6.8, 0, 4.2);
  pushXWall(5.5, -16.2, -6.8, 0, 4.2);
  pushZWall(-16, -3, 5.5, 0, 4.2, [[0.4, 2.6]]);

  // West Greenhouse Conservatory (-28..-16, -6..6)
  pushXWall(-6, -28.2, -15.8, 0, 4.4, [], { isGlass: true });
  pushXWall(6, -28.2, -15.8, 0, 4.4, [], { isGlass: true });
  pushZWall(-28, -6, 6, 0, 4.4, [], { isGlass: true });
  pushZWall(-16, -6, -3, 0, 4.4, [], { isGlass: true });
  pushZWall(-16, 5.5, 6, 0, 4.4, [], { isGlass: true });

  // East Banquet
  pushXWall(5.5, 6.8, 17.2, 0, 4.2);
  pushXWall(-4.5, 6.8, 17.2, 0, 4.2, [[10.9, 13.1]]);
  pushZWall(17, -4.5, 5.5, 0, 4.2, [[-0.6, 1.6]]);

  pushZWall(9.5, -16, -4.5, 0, 4.2);
  pushZWall(14.5, -16, -4.5, 0, 4.2, [[-12.6, -10.4]]);
  pushXWall(-16, 9.3, 14.7, 0, 4.2);

  pushXWall(-7.5, 14.3, 23.7, 0, 4.2);
  pushXWall(-15.5, 14.3, 23.7, 0, 4.2);
  pushZWall(23.5, -15.5, -7.5, 0, 4.2);

  pushZWall(1.8, -18, -6, 0, 4.2);
  pushZWall(7, -12, -6, 0, 4.2);
  pushXWall(-12, 1.6, 7.2, 0, 4.2);

  pushZWall(-7, -18, -6, 0, 4.2);
  pushXWall(-18, -7.2, 2.0, 0, 4.2, [[-3.8, -1.4]]);

  // ==================== MANOR 2F ====================
  pushXWall(-5.6, -7.2, 7.2, 4.4, 5.55, [[-1.45, 1.45]], { isRailing: true });
  pushXWall(-9.5, -7.2, 7.2, 4.4, 8.6);
  pushZWall(-7, -9.5, -5.6, 4.4, 8.6, [[-8.6, -6.4]]);
  pushZWall(7, -9.5, -5.6, 4.4, 8.6, [[-8.6, -6.4]]);

  pushXWall(-3.5, -16.2, -6.8, 4.4, 8.6);
  pushZWall(-7, -14, -9.5, 4.4, 8.6);
  pushZWall(-7, -5.6, -3.5, 4.4, 8.6);
  pushZWall(-16, -14, -3.5, 4.4, 8.6);
  pushXWall(-14, -16.2, -6.8, 4.4, 8.6, [[-12.6, -10.4]]);

  pushZWall(-16, -21, -14, 4.4, 8.6);
  pushZWall(-7, -21, -14, 4.4, 8.6);
  pushXWall(-21, -16.2, -6.8, 4.4, 8.6);

  pushXWall(-4.5, 6.8, 15.2, 4.4, 8.6);
  pushXWall(-14, 6.8, 15.2, 4.4, 8.6);
  pushZWall(7, -14, -9.5, 4.4, 8.6);
  pushZWall(7, -5.6, -4.5, 4.4, 8.6);
  pushZWall(15, -14, -4.5, 4.4, 8.6, [[-10.6, -8.4]]);

  pushXWall(-5, 14.8, 23.2, 4.4, 8.6);
  pushXWall(-14, 14.8, 23.2, 4.4, 8.6);
  pushZWall(23, -14, -5, 4.4, 8.6);

  // ==================== MANOR B1 ====================
  pushZWall(-6.5, -28, -18, -3.6, 4.2, [], { isLab: true });
  pushZWall(1.5, -28, -18, -3.6, 4.2, [[-26.3, -24.1]], { isLab: true });
  pushXWall(-28, -6.7, 1.7, -3.6, -0.2, [[-3.6, -1.4]], { isLab: true });

  pushXWall(-20, 1.3, 11.7, -3.6, -0.2, [], { isLab: true });
  pushXWall(-28, 1.3, 11.7, -3.6, -0.2, [], { isLab: true });
  pushZWall(11.5, -28, -20, -3.6, -0.2, [], { isLab: true });

  pushXWall(-28, -7.7, -6.5, -3.6, -0.2, [], { isLab: true });
  pushZWall(-7.5, -39, -28, -3.6, -0.2, [], { isLab: true });
  pushZWall(1.5, -39, -28, -3.6, -0.2, [], { isLab: true });
  pushXWall(-39, -7.7, 1.7, -3.6, -0.2, [], { isLab: true });

  // ==================== BOTANICAL GARDEN WALLS & HEDGES (1F) ====================
  pushZWall(17, 5.5, 14, 0, 2.4, [], { isFence: true });
  pushZWall(17, -6.5, -4.5, 0, 2.4, [], { isFence: true });
  pushXWall(-6.5, 16.8, 29.2, 0, 2.4, [], { isHedge: true });
  pushXWall(14, 16.8, 29.2, 0, 2.4, [], { isFence: true });
  pushZWall(23.5, -2.5, 4.0, 0, 2.2, [], { isHedge: true });
  pushXWall(6.5, 19.5, 26.5, 0, 2.2, [], { isHedge: true });

  // Fountain Plaza (29..43, -18..14) — south wall has doors to Caretaker's House (30.4..32.6) & Armory (39.4..41.6)
  pushZWall(29, -18, -6.5, 0, 2.4, [], { isHedge: true });
  pushXWall(14, 28.8, 43.2, 0, 2.4, [[30.4, 32.6], [39.4, 41.6]], { isFence: true });
  pushZWall(43, 6.0, 14.0, 0, 2.4, [], { isFence: true });
  pushZWall(43, -18, -16, 0, 2.4, [], { isHedge: true });
  pushXWall(-18, 29, 43, 0, 2.2, [[33.5, 38.5]], { isHedge: true });
  pushZWall(29, -6.5, 14, 0, 2.2, [[-3.5, 3.5]], { isHedge: true });
  pushZWall(43, -16, 6, 0, 2.2, [[-7.5, -2.5]], { isHedge: true });

  // Ashwood Cemetery (29..43, -30..-18) — north gate opens to Frozen Overlook (34.2..37.8), east wall has Chapel door (-25.2..-22.8)
  pushZWall(29, -30, -18, 0, 2.4, [], { isFence: true });
  pushZWall(43, -30, -18, 0, 2.4, [[-25.2, -22.8]], { isFence: true });
  pushXWall(-30, 28.8, 43.2, 0, 2.4, [[34.2, 37.8]], { isFence: true });

  // Frozen North Overlook (29..43, -44..-30)
  pushZWall(29, -44, -30, 0, 2.4, [], { isFence: true });
  pushZWall(43, -44, -30, 0, 2.4, [], { isFence: true });
  pushXWall(-44, 28.8, 43.2, 0, 2.4, [], { isFence: true });

  // Tower Approach Gate (with south archway to Village Lane at x: 49.8..53.0)
  pushXWall(-16, 42.8, 53.2, 0, 2.4, [], { isFence: true });
  pushXWall(6, 42.8, 58.2, 0, 2.4, [[49.8, 53.0]], { isFence: true });

  // Snowy Village Lane (50..58, z: 6..26)
  pushZWall(50, 6, 14, 0, 2.4, [], { isFence: true });
  pushZWall(58, 6, 26, 0, 2.4, [], { isFence: true });

  // Ashwood Snowy Village Square (16..58, z: 26..44)
  pushXWall(26, 15.8, 22.0, 0, 2.4, [], { isFence: true });
  pushXWall(26, 34.0, 38.0, 0, 2.4, [], { isFence: true });
  pushZWall(58, 26, 44, 0, 2.4, [], { isFence: true });
  pushXWall(44, 15.8, 58.2, 0, 2.4, [], { isFence: true });
  pushZWall(16, 26, 44, 0, 4.6, [[33.8, 36.2]], { isWoodHouse: true });

  // Building 7: Frozen Watermill Barn (2..16, z: 26..44)
  pushZWall(2, 26, 44, 0, 4.6, [], { isWoodHouse: true });
  pushXWall(26, 1.8, 16.2, 0, 4.6, [], { isWoodHouse: true });
  pushXWall(44, 1.8, 16.2, 0, 4.6, [], { isWoodHouse: true });

  // ==================== BUILDING 4: CARETAKER'S HOUSE (22..34, 14..26, y: 0..7.4) ====================
  pushXWall(14, 21.8, 34.2, 0, 3.8, [[30.4, 32.6]], { isWoodHouse: true });
  pushXWall(14, 21.8, 34.2, 3.8, 7.4, [], { isWoodHouse: true });
  pushXWall(26, 21.8, 34.2, 0, 7.4, [], { isWoodHouse: true });
  pushZWall(22, 14, 26, 0, 7.4, [], { isWoodHouse: true });
  pushZWall(34, 14, 26, 0, 7.4, [], { isWoodHouse: true });
  // Internal staircase guardrail on 2F opening (x=24.6, z: 16.5..22.5)
  pushZWall(24.6, 16.5, 22.5, 0, 4.9, [], { isRailing: true });

  // ==================== BUILDING 5: WATCHMAN'S ARMORY (38..50, 14..26, y: 0..4.0) ====================
  pushXWall(14, 37.8, 50.2, 0, 4.0, [[39.4, 41.6]], { isLab: true });
  pushXWall(26, 37.8, 50.2, 0, 4.0, [], { isLab: true });
  pushZWall(38, 14, 26, 0, 4.0, [], { isLab: true });
  pushZWall(50, 14, 26, 0, 4.0, [], { isLab: true });

  // ==================== BUILDING 6: OLD ASHWOOD CHAPEL (43..57, -34..-18, y: 0..6.4) ====================
  pushZWall(43, -34, -18, 0, 6.4, [[-25.2, -22.8]], { isChapel: true });
  pushZWall(57, -34, -18, 0, 6.4, [], { isChapel: true });
  pushXWall(-34, 42.8, 57.2, 0, 6.4, [], { isChapel: true });
  pushXWall(-18, 42.8, 57.2, 0, 6.4, [], { isChapel: true });

  // ==================== BUILDING 2: 5-FLOOR BIO-RESEARCH TOWER ====================
  pushZWall(53, -16, 6, 0, 4.0, [[-6.2, -3.8]], { isTower: true });
  pushZWall(53, -16, 6, 4.0, 16.0, [], { isTower: true });
  pushZWall(53, -16, 6, 16.0, 17.3, [], { isRailing: true });

  pushXWall(6, 52.8, 73.2, 0, 16.0, [], { isTower: true });
  pushXWall(6, 52.8, 73.2, 16.0, 17.3, [], { isRailing: true });
  pushXWall(-16, 52.8, 73.2, 0, 16.0, [], { isTower: true });
  pushXWall(-16, 52.8, 67.0, 16.0, 17.3, [], { isRailing: true });

  pushZWall(73, -16, 6, 0, 20.0, [], { isTower: true });
  pushXWall(-16, 67.0, 73.2, 16.0, 20.0, [], { isTower: true });
  pushXWall(6, 67.0, 73.2, 16.0, 20.0, [], { isTower: true });

  pushZWall(67, -16, 6, 0, 4.0, [[3.4, 5.6]], { isTower: true });
  pushZWall(67, -16, 6, 4.0, 8.0, [[-12.6, -10.4]], { isTower: true });
  pushZWall(67, -16, 6, 8.0, 12.0, [[3.4, 5.6]], { isTower: true });
  pushZWall(67, -16, 6, 12.0, 16.0, [[-12.6, -10.4]], { isTower: true });
  pushZWall(67, -16, 6, 16.0, 20.0, [[3.3, 5.7]], { isTower: true });

  pushZWall(70.1, -7.0, 3.0, 0, 20.0, [], { isTower: true });
  pushXWall(3.0, 70.1, 73.0, 0, 1.3, [], { isRailing: true });
  pushXWall(3.0, 67.0, 70.1, 16.0, 17.3, [], { isRailing: true });

  return walls;
}

export function groundHeightAt(x: number, y: number, z: number): number {
  // 1. Building 2: 5-Floor Bio-Research Tower (x >= 52.8, z >= -16.5)
  if (x >= 52.8 && z >= -16.5) {
    if (x >= 66.9) {
      if (z >= 3.0) {
        if (y < 4.5) return 0;
        if (y < 12.5) return 8.0;
        return 16.0;
      }
      if (z <= -7.0) {
        return y < 8.5 ? 4.0 : 12.0;
      }
      if (x < 70.1) {
        const t = Math.max(0, Math.min(1, (3.0 - z) / 10.0));
        const f1 = 4.0 * t;
        const f3 = 8.0 + 4.0 * t;
        return Math.abs(y - f1) <= Math.abs(y - f3) ? f1 : f3;
      } else {
        const t = Math.max(0, Math.min(1, (z - -7.0) / 10.0));
        const f2 = 4.0 + 4.0 * t;
        const f4 = 12.0 + 4.0 * t;
        return Math.abs(y - f2) <= Math.abs(y - f4) ? f2 : f4;
      }
    }
    if (y < 2.2) return 0;
    if (y < 6.2) return 4.0;
    if (y < 10.2) return 8.0;
    if (y < 14.2) return 12.0;
    return 16.0;
  }

  // 2. Building 4: Caretaker's House 1F/2F (x: 22..34, z: 14..26)
  if (x >= 22 && x <= 34 && z >= 14 && z <= 26) {
    if (x <= 24.6 && z >= 16.5 && z <= 22.5) {
      const t = Math.max(0, Math.min(1, (z - 16.5) / 6.0));
      return 3.8 * t;
    }
    if (y >= 2.3) return 3.8;
    return 0;
  }

  // 3. Garden, Chapel, Armory, Greenhouse
  if (x >= 23.5 || x <= -16.0 || z >= 6.0) {
    return 0;
  }

  // 4. Building 1: Ashwood Manor
  if (x >= -1.6 && x <= 1.6 && z >= -5.65 && z <= -0.95 && y > -1.0) {
    const t = Math.max(0, Math.min(1, (-0.95 - z) / (5.65 - 0.95)));
    return 4.4 * t;
  }
  if (y >= 2.8) return 4.4;
  if (x >= -6.7 && x <= 1.7 && z <= -18 && z >= -23) {
    const t = Math.max(0, Math.min(1, (-18 - z) / 5.0));
    return -3.6 * t;
  }
  if ((x < 12.5 && z < -20) || y < -1.8) return -3.6;

  return 0;
}

export function getFloorAtY(y: number, x = 0, z = 0): FloorId {
  if (x >= 52.8 && z >= -16.5) {
    if (y >= 14.2) return '5F';
    if (y >= 10.2) return '4F';
    if (y >= 6.2) return '3F';
    if (y >= 2.2) return '2F';
    return '1F';
  }
  if (x >= 22 && x <= 34 && z >= 14 && z <= 26) {
    return y >= 2.3 ? '2F' : '1F';
  }
  if (y >= 2.8) return '2F';
  if (y <= -1.2) return 'B1';
  return '1F';
}

export function getRoomAt(x: number, y: number, z: number): RoomDef {
  const floor = getFloorAtY(y, x, z);
  for (const room of ROOMS) {
    if (
      room.floor === floor &&
      x >= room.bounds.minX &&
      x <= room.bounds.maxX &&
      z >= room.bounds.minZ &&
      z <= room.bounds.maxZ
    ) {
      return room;
    }
  }
  if (x >= 67 && x <= 73.2 && z >= -16 && z <= 6) {
    return ROOM_MAP['tower_stairwell'];
  }
  for (const room of ROOMS) {
    if (
      x >= room.bounds.minX &&
      x <= room.bounds.maxX &&
      z >= room.bounds.minZ &&
      z <= room.bounds.maxZ
    ) {
      return room;
    }
  }
  return ROOMS[0];
}
