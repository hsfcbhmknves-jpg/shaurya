import {
  ContainerDef,
  DoorDef,
  EnemyDef,
  FloorId,
  ItemDef,
  MerchantDef,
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
      'Towering marble hall. You begin completely unarmed—search the West Study and Under-Stair Archive for your first weapons and search drawers for Lei.',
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
      'A dim sanctuary connecting west to the overgrown Greenhouse Conservatory. Holds a Combat Knife, evacuation dossier on the desk, and a supply cupboard.',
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
      'Overturned dining hall. Its east double-door opens onto the sprawling Snow Garden once the Garden Key is recovered.',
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
      'Pitch-black flickering corridor stalked by low Crawlers. Holds a torn Horology ledger on a side table and the Armor Key.',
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
      'Locked security post housing tactical drawers, a Frag Grenade, medical spray, and the 2F Helmet Key.',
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
      'Cramped cellar-style archive tucked beneath the 2F balcony. Guarded by an infected—holds a 9mm Tactical Handgun.',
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
      'Quiet upper medical ward stocked with a supply cupboard, Green Herb, and spare pistol ammunition.',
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
      'Opulent private quarters guarded by a Crimson Head. Contains Lady Ashwood’s journal on the table, a dresser drawer, and the Crest Key.',
  },

  // ==================== MANOR B1 (y = -3.6) ====================
  {
    id: 'b1_stairwell',
    name: 'B1 Decontamination',
    subtitle: 'Manor B1 · Merchant & Sub-Level',
    floor: 'B1',
    building: 'manor',
    bounds: { minX: -6.5, maxX: 1.5, minZ: -28, maxZ: -18 },
    floorY: -3.6,
    ceilY: -0.2,
    floorStyle: 'grate',
    isSafeRoom: true,
    description:
      'Sub-level staging chamber housing The Merchant stall right before Specimen T-02 "Morpheus" in the East Morgue.',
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
      'Freezing autopsy vault bathed in red strobes. Defeat Boss Specimen T-02 "Morpheus" to claim the Tower Passcard.',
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
      'Breached stasis hall housing mutated stalkers, a Molotov Cocktail, a lab supply cupboard, and medical spray.',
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
      'Ice-rimmed courtyard linking Caretaker Farmhouse & Armory south, Cemetery & Ashwood Castle north, and Village & Tower east.',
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
      'Frost-covered tombstones, a Merchant cart before the Chapel, and an iron mausoleum leading north toward Ashwood Castle.',
  },
  {
    id: 'frozen_overlook',
    name: 'Frozen North Overlook',
    subtitle: 'Castle Approach · Ridge Gate',
    floor: '1F',
    building: 'village',
    bounds: { minX: 29, maxX: 43, minZ: -44, maxZ: -30 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Wind-scoured ridge north of the Cemetery leading straight up to the towering Iron Gate of 6-floor Ashwood Castle.',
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
      'Snowbound hamlet center with a wrecked truck, Emergency Radio Relay, and a Merchant cart staging outside the Frozen Watermill.',
  },
  {
    id: 'frozen_mill',
    name: 'Frozen Watermill Barn',
    subtitle: 'Building 7 · Mill Goliath Lair',
    floor: '1F',
    building: 'village',
    bounds: { minX: 2, maxX: 16, minZ: 26, maxZ: 44 },
    floorY: 0,
    ceilY: 4.6,
    floorStyle: 'wood',
    description:
      'Timber grain mill sealed by the Village Radio Relay. Defeat Boss "The Mill Goliath" to recover the Ancient Castle Gate Key.',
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
      'Abandoned timber farmhouse south of the plaza. Check the table note and dresser drawer before climbing to the 2F Attic.',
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
      'Reinforced grounds security house unlocked by the Shed Key. Stores the 12G Pump Shotgun and a supply cupboard.',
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
      'Crumbling gothic church east of the Cemetery. Defeat Boss "The Belltower Executioner" to seize the Heavy Power Fuse.',
  },

  // ==================== BUILDING 8: ASHWOOD CASTLE (B2, B1, 1F, 2F, 3F, 4F) ====================
  {
    id: 'castle_1f_hall',
    name: 'Castle 1F Grand Gallery',
    subtitle: 'Castle 1F · Entrance Nave',
    floor: '1F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -60, maxZ: -44 },
    floorY: 0,
    ceilY: 4.05,
    floorStyle: 'castle',
    description:
      'Torchlit Gothic nave of Ashwood Castle, unlocked by the Castle Gate Key. Connects north to the Great Dining Hall and east to the 6-floor Stairwell.',
  },
  {
    id: 'castle_1f_dining',
    name: 'Castle 1F Banquet Crypt',
    subtitle: 'Castle 1F · North Wing',
    floor: '1F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -60 },
    floorY: 0,
    ceilY: 4.05,
    floorStyle: 'castle',
    description:
      'Banquet hall draped in tattered crimson banners. Check the oak cupboard and long table dossier before descending into Castle B1.',
  },
  {
    id: 'castle_b1_cellar',
    name: 'Castle B1 Wine & Torture Cellar',
    subtitle: 'Castle B1 · Sub-Level Merchant',
    floor: 'B1',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -44 },
    floorY: -4.0,
    ceilY: -0.15,
    floorStyle: 'stone',
    description:
      'Damp dungeon vault beneath the Castle. A Merchant waits near the north landing before you descend to Duke Malakor in B2.',
  },
  {
    id: 'castle_b2_ossuary',
    name: 'Castle B2 Deep Ossuary',
    subtitle: 'Castle B2 · Boss Catacomb',
    floor: 'B2',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -44 },
    floorY: -8.0,
    ceilY: -4.15,
    floorStyle: 'stone',
    description:
      'Lowest catacomb flooded with ancient Mold roots. Defeat Boss "Duke Malakor" to claim the Upper Spire Key for Castle 3F.',
  },
  {
    id: 'castle_2f_study',
    name: 'Castle 2F Countess Study',
    subtitle: 'Castle 2F · North Chambers',
    floor: '2F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -60 },
    floorY: 4.2,
    ceilY: 8.25,
    floorStyle: 'castle',
    description:
      'Carved oak library overlooking the dungeon wells. Search the dresser drawer for Lei and read the Countess ledger on the desk.',
  },
  {
    id: 'castle_2f_armory',
    name: 'Castle 2F Royal Armory',
    subtitle: 'Castle 2F · Relic Vault',
    floor: '2F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -60, maxZ: -44 },
    floorY: 4.2,
    ceilY: 8.25,
    floorStyle: 'castle',
    description:
      'Guard armory harboring Crimson Ferals, an oak cupboard with sniper cartridges, and the heavy .357 Magnum Revolver.',
  },
  {
    id: 'castle_3f_reliquary',
    name: 'Castle 3F Bell Reliquary',
    subtitle: 'Castle 3F · Merchant & Sniper Alcove',
    floor: '3F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -44 },
    floorY: 8.4,
    ceilY: 12.45,
    floorStyle: 'castle',
    description:
      'High stone gallery sealed by the Spire Key. Claims the Bolt-Action Sniper Rifle and a Merchant shop before the 4F Throne Room.',
  },
  {
    id: 'castle_4f_throne',
    name: 'Castle 4F Crimson Throne Room',
    subtitle: 'Castle 4F · Matriarch Sanctum',
    floor: '4F',
    building: 'castle',
    bounds: { minX: 22, maxX: 44, minZ: -74, maxZ: -44 },
    floorY: 12.6,
    ceilY: 17.6,
    floorStyle: 'castle',
    description:
      'Towering blood-draped throne hall atop Ashwood Castle. Defeat Boss "Countess Vera" to claim the Crimson Castle Sigil.',
  },
  {
    id: 'castle_stairwell',
    name: 'Castle Six-Floor Stairwell',
    subtitle: 'Castle B2–4F · Switchback Core',
    floor: '1F',
    building: 'castle',
    bounds: { minX: 44, maxX: 50, minZ: -74, maxZ: -44 },
    floorY: -8.0,
    ceilY: 17.6,
    floorStyle: 'stone',
    description:
      'Six-level ashlar stone switchback staircase linking Castle B2, B1, 1F, 2F, 3F, and the 4F Crimson Throne Room.',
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
      'High-voltage relay room. Insert the Heavy Power Fuse from Old Ashwood Chapel to restore upper-floor power.',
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
      'Powered blast chamber housing the Three Beasts Crest Shrine, Frag Grenade, supply drawer, and Reactor calibration sheet.',
  },
  {
    id: 'tower_4f_reactor',
    name: 'Tower 4F Bio-Reactor',
    subtitle: 'Tower 4F · Containment & Merchant',
    floor: '4F',
    building: 'tower',
    bounds: { minX: 53, maxX: 67, minZ: -16, maxZ: 6 },
    floorY: 12.0,
    ceilY: 15.85,
    floorStyle: 'grate',
    description:
      'Pressurized bio-reactor deck with a final Merchant Emporium. Calibrate the valves and hold the Castle Sigil to unseal the 5F Helipad.',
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

  // ==================== POND, LARGER VILLAGE, RUINED HOUSES & SECRET CHIMNEY BASEMENT ====================
  {
    id: 'garden_pond',
    name: 'Frozen Reflection Pond',
    subtitle: 'Botanical Grounds · Ice-Rimmed Basin',
    floor: '1F',
    building: 'garden',
    bounds: { minX: -22, maxX: 17, minZ: 6, maxZ: 26 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Dark freezing mirror pond veiled in moss and reeds west of the terrace. A rotting wooden dock extends over black water toward the ruined southern hamlet.',
  },
  {
    id: 'ruined_hamlet_west',
    name: 'West Ruined Hamlet',
    subtitle: 'Ashwood Outskirts · Overgrown Trail',
    floor: '1F',
    building: 'village',
    bounds: { minX: -22, maxX: 2, minZ: 26, maxZ: 44 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    isDestroyed: true,
    description:
      'Vines and tall wild weeds swallow broken stone fences along the frost trail south toward Lady Seraphina’s estate.',
  },
  {
    id: 'village_south_lane',
    name: 'Ashwood Village South Lane',
    subtitle: 'Ashwood Village · Abandoned Row',
    floor: '1F',
    building: 'village',
    bounds: { minX: 12, maxX: 58, minZ: 44, maxZ: 66 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Sprawling snow-choked village thoroughfare bordered by collapsed cottages and overgrown hedges leading west to the Villa.',
  },
  {
    id: 'abandoned_house_1',
    name: 'Abandoned Ruined Cottage',
    subtitle: 'Village Ruins · Collapsed Roof',
    floor: '1F',
    building: 'village',
    bounds: { minX: 12, maxX: 24, minZ: 66, maxZ: 78 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'wood',
    isDestroyed: true,
    description:
      'Caved-in peasant house choked with weeds, shattered beams, and mostly looted cupboards.',
  },
  {
    id: 'abandoned_house_2',
    name: 'Charred Chimney House',
    subtitle: 'Village Ruins · Secret Entrance',
    floor: '1F',
    building: 'village',
    bounds: { minX: 26, maxX: 38, minZ: 66, maxZ: 78 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'wood',
    isDestroyed: true,
    description:
      'Destroyed timber house whose brick Chimney Hearth hides iron ladder rungs leading straight down into a Secret Basement.',
  },
  {
    id: 'secret_basement',
    name: 'Smuggler Secret Basement',
    subtitle: 'Village B1 · Chimney Vault',
    floor: 'B1',
    building: 'village',
    bounds: { minX: 26, maxX: 38, minZ: 66, maxZ: 78 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'stone',
    description:
      'Hidden brick cellar reached only by climbing down the Destroyed House Chimney. Conceals the Villa Courtyard Key.',
  },

  // ==================== LONG LADY'S VILLA ESTATE (RE8 TRIBUTE) ====================
  {
    id: 'tall_lady_courtyard',
    name: "Seraphina's Moss Courtyard",
    subtitle: 'Tall Lady Estate · Vine Gate',
    floor: '1F',
    building: 'villa',
    bounds: { minX: -24, maxX: 12, minZ: 44, maxZ: 64 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'garden',
    isOutdoor: true,
    description:
      'Moss-stained forecourt outside the towering gothic Villa. A Merchant stalls under the ivy arches before you face Lady Seraphina.',
  },
  {
    id: 'tall_lady_hall',
    name: "Lady Seraphina's Grand Salon",
    subtitle: 'Tall Lady Villa 1F · Boss Hall',
    floor: '1F',
    building: 'villa',
    bounds: { minX: -24, maxX: 0, minZ: 64, maxZ: 86 },
    floorY: 0,
    ceilY: 5.8,
    floorStyle: 'marble',
    description:
      'Towering cream-and-gold manor hall stalked by Boss Lady Seraphina ("The Tall Lady"). Defeat her to claim the R.P.D. Lieutenant Badge.',
  },
  {
    id: 'tall_lady_cellar',
    name: 'Villa Crimson Wine Cellar',
    subtitle: 'Tall Lady Villa B1 · Sub-Vault',
    floor: 'B1',
    building: 'villa',
    bounds: { minX: -24, maxX: 0, minZ: 64, maxZ: 86 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'stone',
    description:
      'Damp stone cellar beneath the Salon lined with antique casks, blood pools, and stashed magnum rounds.',
  },

  // ==================== RACCOON CITY, R.P.D., HOSPITAL, TRAIN STATION & MOTHER MIRANDA ====================
  {
    id: 'city_avenue',
    name: 'East Raccoon Outskirt Avenue',
    subtitle: 'Ruined City · Police Barricade',
    floor: '1F',
    building: 'city',
    bounds: { minX: 58, maxX: 106, minZ: 26, maxZ: 48 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description:
      'Snow-drifted asphalt boulevard littered with wrecked R.P.D. patrol cruisers, flickering streetlights, R.P.D. Precinct north, St. Jude Hospital east, and Train Station south.',
  },
  {
    id: 'rpd_main_hall',
    name: 'R.P.D. Main Hall',
    subtitle: 'Police Precinct 1F · Goddess Hall',
    floor: '1F',
    building: 'rpd',
    bounds: { minX: 76, maxX: 106, minZ: -8, maxZ: 26 },
    floorY: 0,
    ceilY: 6.4,
    floorStyle: 'marble',
    isSafeRoom: true,
    description:
      'Grand R.P.D. precinct atrium built around the Marble Goddess Statue, mahogany balconies, typewriter desk, and stairways to 2F S.T.A.R.S. Office and B1 Holding Cells.',
  },
  {
    id: 'rpd_west_office',
    name: 'R.P.D. West Operations Office',
    subtitle: 'Police Precinct 1F · Briefing Room',
    floor: '1F',
    building: 'rpd',
    bounds: { minX: 59, maxX: 76, minZ: 8, maxZ: 26 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'wood',
    description:
      'Ransacked detective office filled with evidence lockers, tactical files, and creeping shadows.',
  },
  {
    id: 'rpd_stars_office',
    name: 'R.P.D. 2F S.T.A.R.S. Office',
    subtitle: 'Police Precinct 2F · Command & Merchant',
    floor: '2F',
    building: 'rpd',
    bounds: { minX: 76, maxX: 106, minZ: -8, maxZ: 8 },
    floorY: 4.2,
    ceilY: 8.2,
    floorStyle: 'wood',
    description:
      'Upper S.T.A.R.S. command room housing a pre-boss Merchant supply wagon right before Mother Miranda’s Sanctum.',
  },
  {
    id: 'rpd_basement',
    name: 'R.P.D. B1 Holding Cells',
    subtitle: 'Police Precinct B1 · Sub-Cells',
    floor: 'B1',
    building: 'rpd',
    bounds: { minX: 76, maxX: 106, minZ: -8, maxZ: 26 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'grate',
    description:
      'Subterranean precinct detention corridor hiding emergency ordinance inside steel drawers.',
  },
  {
    id: 'hospital_lobby',
    name: 'St. Jude Hospital Lobby',
    subtitle: 'Hospital 1F · Triage Desk',
    floor: '1F',
    building: 'hospital',
    bounds: { minX: 106, maxX: 130, minZ: 26, maxZ: 44 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'tile',
    description:
      'Abandoned white-tiled emergency triage reception east of City Avenue.',
  },
  {
    id: 'hospital_ward',
    name: 'St. Jude Patient Ward',
    subtitle: 'Hospital 1F · Quarantine Wing',
    floor: '1F',
    building: 'hospital',
    bounds: { minX: 106, maxX: 130, minZ: 8, maxZ: 26 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'tile',
    description:
      'Gurney-lined quarantine ward ascending east to the 2F Intensive Care Unit.',
  },
  {
    id: 'hospital_icu',
    name: 'Hospital 2F Intensive Care',
    subtitle: 'Hospital 2F · Vaccine & Station Key',
    floor: '2F',
    building: 'hospital',
    bounds: { minX: 106, maxX: 130, minZ: 8, maxZ: 26 },
    floorY: 4.2,
    ceilY: 8.0,
    floorStyle: 'tile',
    description:
      'Upper ICU wing holding First Aid Spray and the Central Train Station Master Key.',
  },
  {
    id: 'train_station_hall',
    name: 'Ashwood Central Train Station',
    subtitle: 'Station 1F · Ticket Concourse',
    floor: '1F',
    building: 'station',
    bounds: { minX: 60, maxX: 94, minZ: 48, maxZ: 62 },
    floorY: 0,
    ceilY: 4.8,
    floorStyle: 'stone',
    description:
      'Brick Victorian rail concourse unlocked by the Station Key, leading south onto the frozen Rail Platform.',
  },
  {
    id: 'train_platform',
    name: 'Frozen Rail Platform',
    subtitle: 'Station 1F · Armored Locomotive',
    floor: '1F',
    building: 'station',
    bounds: { minX: 60, maxX: 112, minZ: 62, maxZ: 78 },
    floorY: 0,
    ceilY: 16,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description:
      'Snow-buried rail platform housing the stalled Rescue Locomotive, high-caliber sniper rounds, and survivor dispatches.',
  },
  {
    id: 'miranda_sanctum',
    name: "Mother Miranda's Ritual Sanctum",
    subtitle: 'Megamycete Shrine · Boss Arena',
    floor: '1F',
    building: 'sanctum',
    bounds: { minX: 76, maxX: 106, minZ: -38, maxZ: -8 },
    floorY: 0,
    ceilY: 7.0,
    floorStyle: 'stone',
    description:
      'Fungal gothic shrine north of R.P.D. Main Hall. Defeat Boss Mother Miranda to claim the Miranda Black-Wing Crest!',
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

  // Garden -> Caretaker's House, Watchman's Armory, Old Chapel, Village, Bio-Research Tower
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

  // ==================== BUILDING 8: ASHWOOD CASTLE (B2..4F) ====================
  {
    id: 'door_overlook_castle',
    label: 'Ashwood Castle Iron Portcullis',
    floor: '1F',
    x: 36,
    z: -44,
    y: 0,
    axis: 'x',
    width: 2.4,
    roomA: 'frozen_overlook',
    roomB: 'castle_1f_hall',
    requiredKey: 'castle_key',
  },
  {
    id: 'door_castle_1f_dining',
    label: 'Banquet Crypt Arch Door',
    floor: '1F',
    x: 33,
    z: -60,
    y: 0,
    axis: 'x',
    width: 2.4,
    roomA: 'castle_1f_hall',
    roomB: 'castle_1f_dining',
  },
  {
    id: 'door_castle_1f_enter',
    label: 'Castle 1F Stairwell Door',
    floor: '1F',
    x: 44,
    z: -47,
    y: 0,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_1f_hall',
    roomB: 'castle_stairwell',
  },
  {
    id: 'door_castle_b1_enter',
    label: 'Castle B1 Cellar Door',
    floor: 'B1',
    x: 44,
    z: -69,
    y: -4.0,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_stairwell',
    roomB: 'castle_b1_cellar',
  },
  {
    id: 'door_castle_b2_enter',
    label: 'Castle B2 Ossuary Gate',
    floor: 'B2',
    x: 44,
    z: -47,
    y: -8.0,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_stairwell',
    roomB: 'castle_b2_ossuary',
  },
  {
    id: 'door_castle_2f_enter',
    label: 'Castle 2F Study Door',
    floor: '2F',
    x: 44,
    z: -69,
    y: 4.2,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_stairwell',
    roomB: 'castle_2f_study',
  },
  {
    id: 'door_castle_2f_armory',
    label: 'Royal Armory Door',
    floor: '2F',
    x: 33,
    z: -60,
    y: 4.2,
    axis: 'x',
    width: 2.4,
    roomA: 'castle_2f_study',
    roomB: 'castle_2f_armory',
  },
  {
    id: 'door_castle_3f_enter',
    label: 'Castle 3F Reliquary Door',
    floor: '3F',
    x: 44,
    z: -47,
    y: 8.4,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_stairwell',
    roomB: 'castle_3f_reliquary',
    requiredKey: 'spire_key',
  },
  {
    id: 'door_castle_4f_enter',
    label: 'Castle 4F Crimson Throne Gate',
    floor: '4F',
    x: 44,
    z: -69,
    y: 12.6,
    axis: 'z',
    width: 2.4,
    roomA: 'castle_stairwell',
    roomB: 'castle_4f_throne',
  },

  // ==================== TOWER 1F..5F DOORS ====================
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
    requiredKey: 'miranda_crest',
    lockedByPuzzle: 'reactor_valve_puzzle',
    isExitGate: true,
  },

  // ==================== NEW VILLAGE, VILLA, R.P.D., HOSPITAL, STATION & SANCTUM DOORS ====================
  {
    id: 'door_village_house1',
    label: 'Abandoned Cottage Door',
    floor: '1F',
    x: 18,
    z: 66,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'village_south_lane',
    roomB: 'abandoned_house_1',
  },
  {
    id: 'door_village_house2',
    label: 'Charred Chimney House Door',
    floor: '1F',
    x: 32,
    z: 66,
    y: 0,
    axis: 'x',
    width: 2.2,
    roomA: 'village_south_lane',
    roomB: 'abandoned_house_2',
  },
  {
    id: 'door_tall_lady_hall',
    label: "Lady Seraphina's Villa Doors",
    floor: '1F',
    x: -12,
    z: 64,
    y: 0,
    axis: 'x',
    width: 2.6,
    roomA: 'tall_lady_courtyard',
    roomB: 'tall_lady_hall',
    requiredKey: 'villa_key',
  },
  {
    id: 'door_city_rpd',
    label: 'R.P.D. Precinct Grand Doors',
    floor: '1F',
    x: 91,
    z: 26,
    y: 0,
    axis: 'x',
    width: 2.6,
    roomA: 'city_avenue',
    roomB: 'rpd_main_hall',
    requiredKey: 'rpd_badge',
  },
  {
    id: 'door_rpd_west',
    label: 'R.P.D. West Office Door',
    floor: '1F',
    x: 76,
    z: 17,
    y: 0,
    axis: 'z',
    width: 2.2,
    roomA: 'rpd_main_hall',
    roomB: 'rpd_west_office',
  },
  {
    id: 'door_rpd_miranda',
    label: 'Fungal Sanctum Iron Gate',
    floor: '1F',
    x: 91,
    z: -8,
    y: 0,
    axis: 'x',
    width: 2.6,
    roomA: 'rpd_main_hall',
    roomB: 'miranda_sanctum',
    requiredKey: 'station_key',
  },
  {
    id: 'door_city_hospital',
    label: 'St. Jude Hospital Doors',
    floor: '1F',
    x: 106,
    z: 35,
    y: 0,
    axis: 'z',
    width: 2.4,
    roomA: 'city_avenue',
    roomB: 'hospital_lobby',
  },
  {
    id: 'door_hospital_ward',
    label: 'Quarantine Ward Double Door',
    floor: '1F',
    x: 118,
    z: 26,
    y: 0,
    axis: 'x',
    width: 2.4,
    roomA: 'hospital_lobby',
    roomB: 'hospital_ward',
  },
  {
    id: 'door_city_station',
    label: 'Train Station Concourse Gate',
    floor: '1F',
    x: 77,
    z: 48,
    y: 0,
    axis: 'x',
    width: 2.6,
    roomA: 'city_avenue',
    roomB: 'train_station_hall',
    requiredKey: 'station_key',
  },
  {
    id: 'door_station_platform',
    label: 'Rail Platform Concourse Door',
    floor: '1F',
    x: 77,
    z: 62,
    y: 0,
    axis: 'x',
    width: 2.6,
    roomA: 'train_station_hall',
    roomB: 'train_platform',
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

// ==================== INTERACTIVE CUPBOARDS & DRAWERS (MANY INTENTIONALLY EMPTY) ====================
export const CONTAINERS: ContainerDef[] = [
  { id: 'cont_foyer_drawer', roomId: 'main_foyer', floor: '1F', kind: 'drawer_chest', label: 'Foyer Mahogany Drawer', x: -5.6, z: 4.6, rotY: 0 },
  { id: 'cont_study_cupboard', roomId: 'west_study', floor: '1F', kind: 'cupboard', label: 'Study Oak Cupboard', x: -8.4, z: -2.3, rotY: 0 },
  { id: 'cont_banquet_cupboard', roomId: 'east_banquet', floor: '1F', kind: 'cupboard', label: 'Banquet China Cupboard', x: 9.2, z: 4.8, rotY: Math.PI },
  { id: 'cont_guard_drawer', roomId: 'guardroom', floor: '1F', kind: 'drawer_chest', label: 'Guardroom Steel Drawer', x: 22.7, z: -13.2, rotY: -Math.PI / 2 },
  { id: 'cont_infirmary_cupboard', roomId: '2f_infirmary', floor: '2F', kind: 'cupboard', label: 'Infirmary Medicine Cupboard', x: -14.6, z: -15.5, rotY: Math.PI / 2 },
  { id: 'cont_master_drawer', roomId: '2f_master_suite', floor: '2F', kind: 'drawer_chest', label: 'Master Suite Vanity Drawer', x: 17.5, z: -13.3, rotY: 0 },
  { id: 'cont_b1_cupboard', roomId: 'b1_bio_lab', floor: 'B1', kind: 'cupboard', label: 'Bio-Lab Chemical Cupboard', x: -6.8, z: -29.8, rotY: Math.PI / 2 },
  { id: 'cont_cottage_drawer', roomId: 'cottage_1f', floor: '1F', kind: 'drawer_chest', label: 'Farmhouse Pantry Drawer', x: 27.0, z: 25.3, rotY: Math.PI },
  { id: 'cont_armory_cupboard', roomId: 'armory_shed', floor: '1F', kind: 'cupboard', label: 'Armory Munitions Cupboard', x: 38.8, z: 22.0, rotY: Math.PI / 2 },
  { id: 'cont_mill_cupboard', roomId: 'frozen_mill', floor: '1F', kind: 'cupboard', label: 'Mill Supply Cupboard', x: 14.8, z: 28.5, rotY: -Math.PI / 2 },
  { id: 'cont_castle_1f_cupboard', roomId: 'castle_1f_dining', floor: '1F', kind: 'cupboard', label: 'Castle Banquet Cupboard', x: 23.0, z: -71.5, rotY: Math.PI / 2 },
  { id: 'cont_castle_b1_drawer', roomId: 'castle_b1_cellar', floor: 'B1', kind: 'drawer_chest', label: 'Cellar Oak Chest', x: 23.0, z: -63.0, rotY: Math.PI / 2 },
  { id: 'cont_castle_2f_drawer', roomId: 'castle_2f_study', floor: '2F', kind: 'drawer_chest', label: 'Countess Study Drawer', x: 39.5, z: -73.2, rotY: 0 },
  { id: 'cont_castle_2f_cupboard', roomId: 'castle_2f_armory', floor: '2F', kind: 'cupboard', label: 'Royal Armory Cupboard', x: 23.0, z: -52.0, rotY: Math.PI / 2 },
  { id: 'cont_castle_3f_cupboard', roomId: 'castle_3f_reliquary', floor: '3F', kind: 'cupboard', label: 'Reliquary Supply Cupboard', x: 23.0, z: -62.0, rotY: Math.PI / 2 },
  { id: 'cont_tower_3f_drawer', roomId: 'tower_3f_archive', floor: '3F', kind: 'drawer_chest', label: 'Archive Tactical Drawer', x: 65.8, z: -7.5, rotY: -Math.PI / 2 },
  // New ruined village, Tall Lady Villa, R.P.D., Hospital & Train Station containers (~half empty!)
  { id: 'cont_ruin1_cupboard', roomId: 'abandoned_house_1', floor: '1F', kind: 'cupboard', label: 'Rotted Ruin Cupboard', x: 13.0, z: 72.0, rotY: Math.PI / 2 },
  { id: 'cont_ruin2_drawer', roomId: 'abandoned_house_2', floor: '1F', kind: 'drawer_chest', label: 'Charred Oak Drawer', x: 27.0, z: 71.5, rotY: Math.PI / 2 },
  { id: 'cont_villa_cupboard', roomId: 'tall_lady_hall', floor: '1F', kind: 'cupboard', label: 'Porcelain China Cupboard', x: -1.2, z: 76.0, rotY: -Math.PI / 2 },
  { id: 'cont_villa_cellar_drawer', roomId: 'tall_lady_cellar', floor: 'B1', kind: 'drawer_chest', label: 'Wine Cellar Chest', x: -14.0, z: 84.8, rotY: Math.PI },
  { id: 'cont_rpd_west_drawer', roomId: 'rpd_west_office', floor: '1F', kind: 'drawer_chest', label: 'Detective Desk Drawer', x: 63.0, z: 10.0, rotY: 0 },
  { id: 'cont_rpd_stars_cupboard', roomId: 'rpd_stars_office', floor: '2F', kind: 'cupboard', label: 'S.T.A.R.S. Locker Cupboard', x: 78.0, z: 2.0, rotY: Math.PI / 2 },
  { id: 'cont_rpd_b1_drawer', roomId: 'rpd_basement', floor: 'B1', kind: 'drawer_chest', label: 'Holding Cells Evidence Drawer', x: 96.0, z: 24.5, rotY: Math.PI },
  { id: 'cont_hosp_ward_cupboard', roomId: 'hospital_ward', floor: '1F', kind: 'cupboard', label: 'Quarantine Supply Cupboard', x: 107.2, z: 16.0, rotY: Math.PI / 2 },
  { id: 'cont_hosp_icu_drawer', roomId: 'hospital_icu', floor: '2F', kind: 'drawer_chest', label: 'ICU Narcotics Drawer', x: 112.0, z: 9.2, rotY: 0 },
  { id: 'cont_station_cupboard', roomId: 'train_station_hall', floor: '1F', kind: 'cupboard', label: 'Ticket Booth Cupboard', x: 64.0, z: 58.0, rotY: Math.PI / 2 },
];

// ==================== PRE-BOSS MERCHANT STALLS (1 BEFORE EVERY BOSS) ====================
export const MERCHANTS: MerchantDef[] = [
  {
    id: 'merch_b1',
    roomId: 'b1_stairwell',
    floor: 'B1',
    name: 'Sub-Level Black Market',
    subtitle: 'Safe Staging Before Boss #1 · Specimen T-02',
    greeting: 'Specimen T-02 "Morpheus" lurks behind the Morgue blast door. Better stock up, stranger.',
    x: -4.8,
    z: -26.5,
    rotY: Math.PI / 2,
  },
  {
    id: 'merch_chapel',
    roomId: 'garden_graveyard',
    floor: '1F',
    name: 'Cemetery Lantern Wagon',
    subtitle: 'Safe Staging Before Boss #2 · The Executioner',
    greeting: 'The Belltower Executioner guards the Heavy Power Fuse inside Old Chapel. Keep your scattergun close.',
    x: 41.0,
    z: -19.8,
    rotY: -Math.PI / 2,
  },
  {
    id: 'merch_village',
    roomId: 'snow_village_square',
    floor: '1F',
    name: 'Village Square Merchant',
    subtitle: 'Safe Staging Before Boss #3 · Mill Goliath',
    greeting: 'The Mill Goliath guards the Castle Gate Key inside the Frozen Watermill. Firepower is never wasted.',
    x: 20.5,
    z: 39.5,
    rotY: Math.PI / 4,
  },
  {
    id: 'merch_villa',
    roomId: 'tall_lady_courtyard',
    floor: '1F',
    name: 'Villa Gate Peddler',
    subtitle: 'Safe Staging Before Boss · Lady Seraphina',
    greeting: 'Lady Seraphina towers inside her Salon beyond those doors. Long claws cut deep—keep shotgun shells ready.',
    x: 4.5,
    z: 59.5,
    rotY: Math.PI,
  },
  {
    id: 'merch_castle_b1',
    roomId: 'castle_b1_cellar',
    floor: 'B1',
    name: 'Castle Cellar Emporium',
    subtitle: 'Safe Staging Before Boss · Duke Malakor',
    greeting: 'Duke Malakor stalks Castle B2 Deep Ossuary below this landing. Crack his bone armor cleanly.',
    x: 39.5,
    z: -69.5,
    rotY: -Math.PI / 2,
  },
  {
    id: 'merch_castle_3f',
    roomId: 'castle_3f_reliquary',
    floor: '3F',
    name: 'Spire Reliquary Peddler',
    subtitle: 'Safe Staging Before Boss · Countess Vera',
    greeting: 'Countess Vera rules the 4F Crimson Throne Room above you. A fine rifle or magnum makes all the difference.',
    x: 39.5,
    z: -50.0,
    rotY: -Math.PI / 2,
  },
  {
    id: 'merch_rpd',
    roomId: 'rpd_stars_office',
    floor: '2F',
    name: 'R.P.D. S.T.A.R.S. Quartermaster',
    subtitle: 'Safe Staging Before Boss · Mother Miranda',
    greeting: 'Mother Miranda waits in the Fungal Sanctum north of Main Hall. Buy everything you can before facing the Archon.',
    x: 98.5,
    z: 2.5,
    rotY: -Math.PI / 2,
  },
  {
    id: 'merch_tower_4f',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    name: 'Bio-Reactor Supply Cart',
    subtitle: 'Final Staging Before Final Boss · Apex Tyrant T-04',
    greeting: 'Apex Tyrant T-04 patrols the blizzard-swept 5F Rooftop Helipad. Spend every last Lei before stepping out.',
    x: 64.5,
    z: -9.2,
    rotY: -Math.PI / 2,
  },
];

// Player starts UNARMED -> no fists, zero starting ammo!
// Weapons [1]..[7]: Knife, Pistol, Shotgun, .357 Revolver, Bolt-Action Sniper, Frag Grenade, Molotov.
export const ITEMS: ItemDef[] = [
  // ==================== MANOR 1F & GREENHOUSE ====================
  {
    id: 'item_lei_foyer',
    roomId: 'main_foyer',
    floor: '1F',
    type: 'lei',
    name: '45 Lei Coin Pouch',
    description: 'Small silver coin pouch stashed in the Foyer mahogany drawer for the Merchant.',
    x: -5.6,
    z: 4.6,
    tableHeight: 0.82,
    containerId: 'cont_foyer_drawer',
    amount: 45,
  },
  {
    id: 'item_memo_study',
    roomId: 'west_study',
    floor: '1F',
    type: 'note',
    name: "Ethan Reed's Rescue Dossier",
    description: 'Blood-smudged mission dossier resting on the study desk.',
    x: -13.2,
    z: -1.0,
    tableHeight: 0.86,
    noteTitle: 'OPERATION WINTER SHROUD — DECEMBER 1998',
    noteBody: [
      'Your emergency response convoy was ambushed on the ice road outside Ashwood Village. In the whiteout, Countess Vera’s hounds and bio-security contractors dragged Maya Reed east toward the 5F Bio-Tower.',
      'You awoke locked inside this Manor completely empty-handed. Take the Combat Knife beside this desk, inspect cupboards and drawers [E] for concealed rounds and Lei, and locate a 9mm Handgun in the Under-Stair Archive.',
      'Before every major boss fight, seek out the hooded Merchant cart to upgrade your weapons, purchase strictly rationed shells, and heal.',
    ],
  },
  {
    id: 'item_weapon_knife',
    roomId: 'west_study',
    floor: '1F',
    type: 'weapon',
    weaponId: 'knife',
    name: 'S.T.A.R.S. Combat Knife',
    description: 'Razor-edged survival blade. Press [1] to equip.',
    x: -12.3,
    z: -1.0,
    tableHeight: 0.86,
  },
  {
    id: 'item_ammo_study_cupboard',
    roomId: 'west_study',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 handgun cartridges concealed inside the Study Oak Cupboard.',
    x: -8.4,
    z: -2.3,
    tableHeight: 0.92,
    containerId: 'cont_study_cupboard',
    amount: 6,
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
    description: 'Incendiary bottle that leaves a burning fire pool on impact. Press [7] to equip.',
    x: -26.8,
    z: -4.2,
    tableHeight: 0.72,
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
    description: 'Standard issue 9mm sidearm loaded with 6 rounds. Press [2] to equip.',
    x: 4.5,
    z: -9.8,
    tableHeight: 0.72,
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
  // cont_banquet_cupboard intentionally left EMPTY for sparse Resident Evil scavenging!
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
    description: 'Ink-stained note resting neatly on the corridor table.',
    x: 10.6,
    z: -11.6,
    tableHeight: 0.80,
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
    description: 'High-explosive fragmentation grenade. Press [6] to equip.',
    x: 19.0,
    z: -9.5,
    tableHeight: 0.72,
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
    description: '6 tactical rounds stowed inside the Guardroom Steel Drawer.',
    x: 22.7,
    z: -13.2,
    tableHeight: 0.82,
    containerId: 'cont_guard_drawer',
    amount: 6,
  },
  {
    id: 'item_ammo_gallery',
    roomId: 'art_gallery',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds on the pedestal.',
    x: -2.6,
    z: -12.0,
    tableHeight: 1.08,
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
    id: 'item_spray_2f_cupboard',
    roomId: '2f_infirmary',
    floor: '2F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Sterile spray stored inside the Infirmary Medicine Cupboard.',
    x: -14.6,
    z: -15.5,
    tableHeight: 0.92,
    containerId: 'cont_infirmary_cupboard',
    amount: 100,
  },
  {
    id: 'item_ammo_2f_infirmary',
    roomId: '2f_infirmary',
    floor: '2F',
    type: 'ammo',
    name: '9mm Rounds (5)',
    description: '5 rounds on the Infirmary desk.',
    x: -13.0,
    z: -16.8,
    tableHeight: 0.86,
    amount: 5,
  },
  {
    id: 'item_crest_key',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'key',
    keyId: 'crest_key',
    name: 'Crest Key',
    description: 'Crimson crest key resting on the Master Suite pedestal. Unlocks the 1F North Gallery.',
    x: 20.5,
    z: -9.5,
    tableHeight: 1.08,
  },
  {
    id: 'item_lei_master',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'lei',
    name: '55 Lei Silver Pouch',
    description: 'Antique silver coins hidden inside the Master Suite Vanity Drawer.',
    x: 17.5,
    z: -13.3,
    tableHeight: 0.82,
    containerId: 'cont_master_drawer',
    amount: 55,
  },
  {
    id: 'item_note_master_story',
    roomId: '2f_master_suite',
    floor: '2F',
    type: 'note',
    name: "Lady Ashwood's Quarantine Journal",
    description: 'Leather-bound diary left open on the side table.',
    x: 16.5,
    z: -6.8,
    tableHeight: 0.80,
    noteTitle: "LADY ASHWOOD'S JOURNAL — NOV 29",
    noteBody: [
      '"Dr. Vance sealed the mountain pass before the first heavy snow. When the B1 coolant line ruptured, the servants started coughing black spores inside forty minutes."',
      '"Countess Vera barricaded the northern Castle gates and claimed the ancient Mold beneath her catacombs was a divine inheritance. If anyone reads this, burn the basement—nothing sleeping down there is human anymore."',
    ],
  },

  // ==================== MANOR B1 ====================
  {
    id: 'item_note_b1',
    roomId: 'b1_stairwell',
    floor: 'B1',
    type: 'note',
    name: 'B1 Bio-Lab Incident Log',
    description: 'Security clipboard lying on the B1 terminal console.',
    x: -5.2,
    z: -24.0,
    tableHeight: 1.02,
    noteTitle: 'SUB-LEVEL B1 — MORPHEUS & POWER FUSE',
    noteBody: [
      'Specimen T-02 "Morpheus" broke containment in the East Morgue while gripping the Bio-Research Tower Passcard.',
      'Gear up at the Merchant stall beside this stairwell before breaching the Morgue blast door.',
    ],
  },
  {
    id: 'item_tower_passcard',
    roomId: 'b1_morgue',
    floor: 'B1',
    type: 'key',
    keyId: 'tower_passcard',
    name: 'Tower Passcard',
    description: 'Electronic clearance card guarded by Boss Specimen T-02. Unlocks the Bio-Research Tower.',
    x: 9.8,
    z: -24.0,
    guardedByBossId: 'boss_morpheus',
  },
  {
    id: 'item_ammo_b1_morgue',
    roomId: 'b1_morgue',
    floor: 'B1',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 tactical rounds beside the autopsy table.',
    x: 5.5,
    z: -24.0,
    tableHeight: 0.86,
    amount: 6,
  },
  {
    id: 'item_molotov_b1_lab',
    roomId: 'b1_bio_lab',
    floor: 'B1',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary chemical bottle. Press [7] to equip.',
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
    description: '3 shotgun shells locked inside the Bio-Lab Chemical Cupboard.',
    x: -6.8,
    z: -29.8,
    tableHeight: 0.92,
    containerId: 'cont_b1_cupboard',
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
    description: '5 damp rounds on the supply crate.',
    x: 22.0,
    z: 10.6,
    tableHeight: 0.72,
    amount: 5,
  },
  // cont_cottage_drawer intentionally left EMPTY!
  {
    id: 'item_note_cottage_story',
    roomId: 'cottage_1f',
    floor: '1F',
    type: 'note',
    name: "Caretaker Miller's Final Note",
    description: 'Shaky pencil note laid atop the farmhouse oak table.',
    x: 29.0,
    z: 21.5,
    tableHeight: 0.84,
    noteTitle: 'CARETAKER LOG — WINTER BLACKOUT',
    noteBody: [
      '"Power lines snapped across the whole valley last night. The bells at Old Chapel wouldn\'t stop ringing, and half the village crawled out of their cabins frostbitten and snarling."',
      '"I hid the Watchman\'s Shed Key upstairs in the 2F attic so looters wouldn\'t touch the 12-gauge. Also locked spare bullets in the pantry drawer by the wall."',
    ],
  },
  {
    id: 'item_shed_key',
    roomId: 'cottage_2f',
    floor: '2F',
    type: 'key',
    keyId: 'shed_key',
    name: "Watchman's Shed Key",
    description: "Brass padlock key on the attic desk. Opens the Watchman's Armory.",
    x: 29.5,
    z: 15.5,
    tableHeight: 0.86,
  },
  {
    id: 'item_grenade_cottage_2f',
    roomId: 'cottage_2f',
    floor: '2F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Fragmentation grenade on the attic crate.',
    x: 32.5,
    z: 24.8,
    tableHeight: 0.72,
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
    description: 'Devastating close-range combat shotgun loaded with 4 shells. Press [3] to equip.',
    x: 48.0,
    z: 16.5,
    tableHeight: 0.72,
    amount: 4,
  },
  {
    id: 'item_shells_armory',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (3)',
    description: '3 shotgun shells inside the Armory Munitions Cupboard.',
    x: 38.8,
    z: 22.0,
    tableHeight: 0.92,
    containerId: 'cont_armory_cupboard',
    amount: 3,
  },
  {
    id: 'item_molotov_armory',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary bottle. Press [7] to equip.',
    x: 44.0,
    z: 22.8,
    amount: 1,
  },
  {
    id: 'item_note_armory_story',
    roomId: 'armory_shed',
    floor: '1F',
    type: 'note',
    name: "Watchman's Incident Report",
    description: 'Clipboard stamped with Ashwood Security red ink on the worktable.',
    x: 41.2,
    z: 18.2,
    tableHeight: 0.80,
    noteTitle: 'SECURITY POST — ESCORT SIGHTING 02:15',
    noteBody: [
      '"Two armed contractors hauled a young girl in a red winter parka past the Cemetery gate toward the 5F Bio-Tower during the whiteout."',
      '"Keep the 12G Pump Shotgun loaded—visit the Merchant wagon outside Old Chapel before facing the monster inside."',
    ],
  },
  {
    id: 'item_note_crest_clue',
    roomId: 'garden_graveyard',
    floor: '1F',
    type: 'note',
    name: 'Mausoleum Epitaph Rubbing',
    description: 'Engraved parchment laid upon the cemetery stone pedestal.',
    x: 36.0,
    z: -25.4,
    tableHeight: 1.08,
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
    description: 'High-voltage relay fuse guarded by The Belltower Executioner. Restores power at Tower 2F.',
    x: 54.6,
    z: -26.0,
    tableHeight: 0.94,
    guardedByBossId: 'boss_executioner',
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
    description: 'Rain-warped parish ledger resting on a side oak table.',
    x: 48.0,
    z: -26.0,
    tableHeight: 0.80,
    noteTitle: 'ASHWOOD PARISH — LAST RITES',
    noteBody: [
      '"They brought the Heavy Power Fuse here when the Tower generators burned out, hoping to starve whatever was growing on the upper decks."',
      '"Our bell-ringer inhaled the mist and swelled into a monster with an iron axe. Whoever beats him can claim the Fuse from the high altar."',
    ],
  },

  // ==================== OUTSIDE SNOW VILLAGE, MILL & FROZEN OVERLOOK ====================
  {
    id: 'item_note_convoy',
    roomId: 'village_trail',
    floor: '1F',
    type: 'note',
    name: 'Fallen Ranger Radio Log',
    description: 'Frozen field pad set atop a field crate table.',
    x: 52.0,
    z: 18.0,
    tableHeight: 0.80,
    noteTitle: 'CONVOY AMBUSH — EMERGENCY RADIO CIPHER',
    noteBody: [
      '"The villagers turned in the blizzard. We crashed in the Square—our survivors locked the Castle Gate Key inside the Frozen Mill Barn."',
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
    description: 'Confidential field transcript resting on the mill desk.',
    x: 6.5,
    z: 35.0,
    tableHeight: 0.86,
    noteTitle: 'PROJECT WINTER SHROUD — THE CASTLE SEAL',
    noteBody: [
      'Transcript dated Dec 10: "Countess Vera sealed the 5F Helipad Lockdown under the ancestral Crimson Castle Sigil kept atop her 4F Throne Room."',
      'Recover the Ancient Castle Gate Key from the Mill Goliath here, unlock Ashwood Castle north of the Overlook, and claim the Crimson Sigil before confronting Apex Tyrant T-04 on Tower 5F.',
    ],
  },
  {
    id: 'item_castle_key',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'key',
    keyId: 'castle_key',
    name: 'Ancient Castle Gate Key',
    description: 'Wrought-iron key guarded by Boss Mill Goliath. Unlocks Ashwood Castle north of Frozen Overlook.',
    x: 11.5,
    z: 31.0,
    guardedByBossId: 'z_mill_1',
  },
  {
    id: 'item_shells_mill',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (4)',
    description: '4 heavy buckshot shells on the mill crate.',
    x: 5.0,
    z: 28.0,
    tableHeight: 0.72,
    amount: 4,
  },
  {
    id: 'item_molotov_mill',
    roomId: 'frozen_mill',
    floor: '1F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Winter kerosene bottle. Press [7] to equip.',
    x: 5.0,
    z: 41.5,
    tableHeight: 0.72,
    amount: 1,
  },
  // cont_mill_cupboard intentionally left EMPTY!
  {
    id: 'item_note_overlook',
    roomId: 'frozen_overlook',
    floor: '1F',
    type: 'note',
    name: 'Recon Scout Sitrep',
    description: 'Field clipboard resting on a frozen recon camp table.',
    x: 33.8,
    z: -38.5,
    tableHeight: 0.80,
    noteTitle: 'NORTH RIDGE OVERLOOK — ASHWOOD CASTLE AHEAD',
    noteBody: [
      '"Beyond these iron pillars rises Ashwood Castle—six stories tall with two flooded dungeon levels underground and four towers above."',
      '"The Frozen Watermill down in Village Square holds the Castle Gate Key. Without Countess Vera\'s Crimson Sigil from Castle 4F, the 5F Tower Helipad airlock stays deadlocked."',
    ],
  },
  {
    id: 'item_grenade_overlook',
    roomId: 'frozen_overlook',
    floor: '1F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Military frag grenade left on the recon crate.',
    x: 32.0,
    z: -39.6,
    tableHeight: 0.72,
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

  // ==================== BUILDING 8: ASHWOOD CASTLE (B2..4F) ====================
  {
    id: 'item_note_castle_1f',
    roomId: 'castle_1f_dining',
    floor: '1F',
    type: 'note',
    name: 'History of House Ashwood',
    description: 'Gilded chronicle open on the Castle 1F Banquet table.',
    x: 30.0,
    z: -67.0,
    tableHeight: 0.84,
    noteTitle: 'CHRONICLE OF CASTLE ASHWOOD — SIX FLOORS',
    noteBody: [
      'Before the Bio-Tower existed, Castle Ashwood stood above a vast subterranean Mold cavern. Four upper stories housed the Countess and her Royal Armory; two underground vaults sealed the Ossuary.',
      'Duke Malakor dragged the Upper Spire Key down to B2 Deep Ossuary. Visit the Merchant in B1 Cellar before entering his bone pit.',
    ],
  },
  {
    id: 'item_revolver_ammo_c1f',
    roomId: 'castle_1f_dining',
    floor: '1F',
    type: 'revolver_ammo',
    name: '.357 Magnum Rounds (4)',
    description: '4 heavy magnum rounds locked inside the Castle Banquet Cupboard.',
    x: 23.0,
    z: -71.5,
    tableHeight: 0.92,
    containerId: 'cont_castle_1f_cupboard',
    amount: 4,
  },
  {
    id: 'item_herb_castle_1f',
    roomId: 'castle_1f_hall',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 25.5,
    z: -48.0,
    amount: 45,
  },
  {
    id: 'item_note_castle_b1',
    roomId: 'castle_b1_cellar',
    floor: 'B1',
    type: 'note',
    name: 'Dungeon Jailer Ledger',
    description: 'Damp ledger spread across the cellar oak table.',
    x: 26.5,
    z: -55.0,
    tableHeight: 0.80,
    noteTitle: 'B2 OSSUARY — THE BONE DUKE',
    noteBody: [
      '"Malakor mutated after drinking straight from the B2 Ossuary well. Bone plates fused over his chest—only magnum fire, buckshot, or grenades crack him cleanly."',
      '"Defeat him in B2 and take the Spire Key back up the stairwell to Castle 3F."',
    ],
  },
  // cont_castle_b1_drawer intentionally left EMPTY!
  {
    id: 'item_spire_key',
    roomId: 'castle_b2_ossuary',
    floor: 'B2',
    type: 'key',
    keyId: 'spire_key',
    name: 'Upper Spire Key',
    description: 'Silver spire key guarded by Boss Duke Malakor. Unlocks Castle 3F Reliquary.',
    x: 26.0,
    z: -60.0,
    tableHeight: 1.08,
    guardedByBossId: 'boss_malakor',
  },
  {
    id: 'item_spray_castle_b2',
    roomId: 'castle_b2_ossuary',
    floor: 'B2',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 38.0,
    z: -70.0,
    amount: 100,
  },
  {
    id: 'item_grenade_castle_b2',
    roomId: 'castle_b2_ossuary',
    floor: 'B2',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Military grenade beside the bone pillars.',
    x: 25.0,
    z: -48.5,
    amount: 1,
  },
  {
    id: 'item_note_castle_2f',
    roomId: 'castle_2f_study',
    floor: '2F',
    type: 'note',
    name: "Countess Vera's Blood Pact",
    description: 'Wax-sealed parchment laid neatly on the Study desk.',
    x: 28.0,
    z: -68.0,
    tableHeight: 0.86,
    noteTitle: 'COUNTESS VERA — ARCHIVE TRANSCRIPT',
    noteBody: [
      '"Vance begs for Maya Reed\'s blood samples to synthesize a vaccine, yet even here on 4F the snow listens when I call. My Crimson Sigil stays at my throne."',
      '"The Royal Armory next door still holds my father\'s .357 Magnum Revolver—take it if the dead walk the 2F gallery."',
    ],
  },
  {
    id: 'item_lei_c2f',
    roomId: 'castle_2f_study',
    floor: '2F',
    type: 'lei',
    name: '60 Lei Ducats',
    description: 'Small gold ducat pouch inside the Countess Study Drawer.',
    x: 39.5,
    z: -73.2,
    tableHeight: 0.82,
    containerId: 'cont_castle_2f_drawer',
    amount: 60,
  },
  {
    id: 'item_weapon_revolver',
    roomId: 'castle_2f_armory',
    floor: '2F',
    type: 'weapon',
    weaponId: 'revolver',
    name: '.357 Magnum Revolver',
    description: 'High-caliber six-shot hand cannon loaded with 4 rounds. Press [4] to equip.',
    x: 33.0,
    z: -51.5,
    tableHeight: 1.08,
    amount: 4,
  },
  {
    id: 'item_sniper_ammo_c2f',
    roomId: 'castle_2f_armory',
    floor: '2F',
    type: 'sniper_ammo',
    name: '7.62mm Rifle Rounds (3)',
    description: '3 armor-piercing rifle cartridges inside the Royal Armory Cupboard.',
    x: 23.0,
    z: -52.0,
    tableHeight: 0.92,
    containerId: 'cont_castle_2f_cupboard',
    amount: 3,
  },
  {
    id: 'item_weapon_sniper',
    roomId: 'castle_3f_reliquary',
    floor: '3F',
    type: 'weapon',
    weaponId: 'sniper',
    name: 'Bolt-Action Sniper Rifle',
    description: 'Precision scoped long rifle loaded with 3 rounds. Right-click [RMB/F] for optical zoom. Press [5] to equip.',
    x: 32.0,
    z: -62.0,
    tableHeight: 0.72,
    amount: 3,
  },
  // cont_castle_3f_cupboard intentionally left EMPTY!
  {
    id: 'item_note_castle_3f',
    roomId: 'castle_3f_reliquary',
    floor: '3F',
    type: 'note',
    name: 'Sniper Spotter Manual',
    description: 'Ballistics card resting flat on the 3F oak table.',
    x: 27.0,
    z: -56.0,
    tableHeight: 0.80,
    noteTitle: 'THRONE ROOM ASCENT — LONG-RANGE BRIEF',
    noteBody: [
      'Hold Right Mouse [RMB] or [F] with the Bolt-Action Sniper Rifle to engage the 2.8x optical scope.',
      'Aim at Countess Vera\'s head across the 4F Crimson Throne Room—one scoped headshot deals massive piercing trauma.',
    ],
  },
  {
    id: 'item_castle_sigil',
    roomId: 'castle_4f_throne',
    floor: '4F',
    type: 'key',
    keyId: 'castle_sigil',
    name: 'Crimson Castle Sigil',
    description: 'Ornate gold-and-ruby crest guarded by Countess Vera. Unlocks the Tower 5F Rooftop Extraction Airlock.',
    x: 33.0,
    z: -69.0,
    tableHeight: 1.08,
    guardedByBossId: 'boss_countess',
  },
  {
    id: 'item_note_castle_4f',
    roomId: 'castle_4f_throne',
    floor: '4F',
    type: 'note',
    name: "Countess Vera's Final Proclamation",
    description: 'Blood-spattered decree lying on a small throne-room table.',
    x: 26.5,
    z: -49.0,
    tableHeight: 0.80,
    noteTitle: 'THE CRIMSON MATRIARCH — FINAL STAND',
    noteBody: [
      '"If you have climbed from my flooded ossuary to stand before my throne, then witness what Ashwood blood becomes."',
      '"Take the Crimson Sigil only from my cooling hands—then climb the Bio-Tower to settle accounts with Vance and T-04."',
    ],
  },
  {
    id: 'item_molotov_castle_4f',
    roomId: 'castle_4f_throne',
    floor: '4F',
    type: 'molotov',
    name: 'Molotov Cocktail',
    description: 'Incendiary flask. Press [7] to equip.',
    x: 39.0,
    z: -50.0,
    amount: 1,
  },

  // ==================== BUILDING 2: 5-FLOOR BIO-RESEARCH TOWER ====================
  {
    id: 'item_note_tower_dir',
    roomId: 'tower_1f_lobby',
    floor: '1F',
    type: 'note',
    name: 'Tower Vertical Containment Memo',
    description: 'Security directive sitting on the 1F Tower reception desk.',
    x: 58.2,
    z: -4.8,
    tableHeight: 0.86,
    noteTitle: 'BIO-RESEARCH TOWER — 5-FLOOR EVACUATION',
    noteBody: [
      '1F Lobby -> 2F Power Grid -> 3F Beast Archive -> 4F Bio-Reactor -> 5F Rooftop Helipad.',
      'Upper floors lack power (install the Chapel Fuse on 2F) and the 5F Helipad Airlock requires BOTH the 4F Reactor Calibration AND Countess Vera\'s Crimson Sigil from Castle 4F.',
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
    description: '2 shells resting on the relay crate.',
    x: 61.5,
    z: 4.5,
    tableHeight: 0.72,
    amount: 2,
  },
  {
    id: 'item_note_tower_2f_story',
    roomId: 'tower_2f_breaker',
    floor: '2F',
    type: 'note',
    name: 'Torn Jacket Cuff & Guard Note',
    description: 'Crayon-scrawled scrap set on the breaker utility table.',
    x: 62.5,
    z: -8.5,
    tableHeight: 0.80,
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
    description: 'Engineering sheet set neatly on the 3F archive table.',
    x: 61.8,
    z: -11.5,
    tableHeight: 0.80,
    noteTitle: '4F BIO-REACTOR — VALVE PRESSURE CODE',
    noteBody: [
      'Set the three 4F containment valve gauges exactly to:',
      'PRIMARY = 3   ·   COOLANT = 1   ·   PURGE = 4   (Code: 3 - 1 - 4)',
    ],
  },
  {
    id: 'item_revolver_ammo_t3f',
    roomId: 'tower_3f_archive',
    floor: '3F',
    type: 'revolver_ammo',
    name: '.357 Magnum Rounds (4)',
    description: '4 heavy magnum rounds inside the Archive Tactical Drawer.',
    x: 65.8,
    z: -7.5,
    tableHeight: 0.82,
    containerId: 'cont_tower_3f_drawer',
    amount: 4,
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
    id: 'item_sniper_ammo_t4f',
    roomId: 'tower_4f_reactor',
    floor: '4F',
    type: 'sniper_ammo',
    name: '7.62mm Rifle Rounds (3)',
    description: '3 rifle rounds beside the reactor control deck.',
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
    description: 'Stamped emergency protocol resting on the 4F engineering table.',
    x: 62.8,
    z: -11.5,
    tableHeight: 0.80,
    noteTitle: 'BLACKOUT DIRECTIVE — HELIPAD SEAL',
    noteBody: [
      '"Evac helicopter Theta-3 cannot land while Subject T-04 patrols the 5F snow pad. The Reed girl is secured in the rooftop airlock shelter."',
      '"You must hold Countess Vera’s Crimson Sigil, Mother Miranda’s Black-Wing Crest, and calibrate the 4F Reactor before stepping out."',
    ],
  },

  // ==================== NEW POND, RUINED HOUSES, CHIMNEY BASEMENT, VILLA, R.P.D., HOSPITAL, STATION & MIRANDA ====================
  {
    id: 'item_note_pond',
    roomId: 'garden_pond',
    floor: '1F',
    type: 'note',
    name: 'Waterlogged Angler Journal',
    description: 'Damp field ledger left on the wooden pond pier.',
    x: -1.5,
    z: 16.0,
    tableHeight: 0.45,
    noteTitle: 'FROZEN POND — CHIMNEY RUMOR',
    noteBody: [
      '"Village elders boarded up the southern ruined cottages when Seraphina locked her Villa Courtyard."',
      '"Someone welded iron rungs down inside the brick chimney of the second ruined house south of Village Lane—leading into an old smuggler cellar with the Villa Key."',
    ],
  },
  {
    id: 'item_herb_pond',
    roomId: 'garden_pond',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 11.0,
    z: 10.5,
    amount: 45,
  },
  {
    id: 'item_note_chimney',
    roomId: 'abandoned_house_2',
    floor: '1F',
    type: 'note',
    name: 'Smuggler Chimney Note',
    description: 'Soot-stained parchment resting beside the brick chimney.',
    x: 29.0,
    z: 70.0,
    tableHeight: 0.80,
    noteTitle: 'SECRET CHIMNEY FLUE — [E] TO DESCEND',
    noteBody: [
      '"Approach the open Chimney Hearth along the south wall and press [E] to climb down into the Secret Basement below."',
      '"The Villa Key was stashed down there before the blizzard broke."',
    ],
  },
  // cont_ruin1_cupboard intentionally left EMPTY!
  {
    id: 'item_ammo_ruin2_drawer',
    roomId: 'abandoned_house_2',
    floor: '1F',
    type: 'ammo',
    name: '9mm Rounds (6)',
    description: '6 pistol cartridges inside the Charred Oak Drawer.',
    x: 27.0,
    z: 71.5,
    tableHeight: 0.82,
    containerId: 'cont_ruin2_drawer',
    amount: 6,
  },
  {
    id: 'item_villa_key',
    roomId: 'secret_basement',
    floor: 'B1',
    type: 'key',
    keyId: 'villa_key',
    name: 'Villa Crest Key',
    description: "Wrought brass crest key hidden in the Chimney Basement. Unlocks Lady Seraphina's Estate.",
    x: 35.5,
    z: 69.0,
    tableHeight: 1.08,
  },
  {
    id: 'item_lei_basement',
    roomId: 'secret_basement',
    floor: 'B1',
    type: 'lei',
    name: '50 Lei Coin Stash',
    description: '50 Lei left on a barrel crate.',
    x: 28.0,
    z: 69.0,
    tableHeight: 0.72,
    amount: 50,
  },
  {
    id: 'item_rpd_badge',
    roomId: 'tall_lady_hall',
    floor: '1F',
    type: 'key',
    keyId: 'rpd_badge',
    name: 'R.P.D. Lieutenant Badge',
    description: 'Heavy precinct clearance badge guarded by Lady Seraphina. Unlocks R.P.D. Main Hall east of the Village.',
    x: -12.0,
    z: 82.0,
    tableHeight: 1.08,
    guardedByBossId: 'boss_tall_lady',
  },
  // cont_villa_cupboard intentionally left EMPTY!
  {
    id: 'item_revolver_villa_cellar',
    roomId: 'tall_lady_cellar',
    floor: 'B1',
    type: 'revolver_ammo',
    name: '.357 Magnum Rounds (4)',
    description: '4 heavy magnum shells inside the Wine Cellar Chest.',
    x: -14.0,
    z: 84.8,
    tableHeight: 0.82,
    containerId: 'cont_villa_cellar_drawer',
    amount: 4,
  },
  {
    id: 'item_lei_city',
    roomId: 'city_avenue',
    floor: '1F',
    type: 'lei',
    name: '40 Lei Officer Coins',
    description: '40 Lei inside a patrol trunk crate.',
    x: 78.0,
    z: 42.0,
    tableHeight: 0.72,
    amount: 40,
  },
  {
    id: 'item_note_rpd',
    roomId: 'rpd_main_hall',
    floor: '1F',
    type: 'note',
    name: 'R.P.D. Chief Dispatch Log',
    description: 'Urgent Raccoon Police typed log on the Main Hall reception desk.',
    x: 94.0,
    z: 19.0,
    tableHeight: 0.86,
    noteTitle: 'R.P.D. PRECINCT LOG — MOTHER MIRANDA',
    noteBody: [
      '"The Goddess Statue seals only broken pipes down in B1. Worse—Mother Miranda descended into the north Sanctum behind the precinct."',
      '"Hospital ICU (2F east of City Avenue) holds the Train Station Key needed both to escape on the rail platform or breach Miranda’s iron gate."',
    ],
  },
  {
    id: 'item_rpd_west_ammo',
    roomId: 'rpd_west_office',
    floor: '1F',
    type: 'shotgun_ammo',
    name: '12G Buckshot Shells (4)',
    description: '4 buckshot shells inside the Detective Desk Drawer.',
    x: 63.0,
    z: 10.0,
    tableHeight: 0.82,
    containerId: 'cont_rpd_west_drawer',
    amount: 4,
  },
  // cont_rpd_stars_cupboard & cont_rpd_b1_drawer: leave b1 drawer EMPTY, put Lei in stars cupboard!
  {
    id: 'item_lei_rpd_stars',
    roomId: 'rpd_stars_office',
    floor: '2F',
    type: 'lei',
    name: '60 Lei Tactical Fund',
    description: '60 Lei stored inside the S.T.A.R.S. Locker Cupboard.',
    x: 78.0,
    z: 2.0,
    tableHeight: 0.92,
    containerId: 'cont_rpd_stars_cupboard',
    amount: 60,
  },
  {
    id: 'item_herb_hospital_ward',
    roomId: 'hospital_ward',
    floor: '1F',
    type: 'green_herb',
    name: 'Green Herb',
    description: 'Restores +45 Vitality.',
    x: 112.0,
    z: 22.0,
    amount: 45,
  },
  // cont_hosp_ward_cupboard intentionally left EMPTY!
  {
    id: 'item_station_key',
    roomId: 'hospital_icu',
    floor: '2F',
    type: 'key',
    keyId: 'station_key',
    name: 'Train Station & Sanctum Key',
    description: 'Brass master passkey from Hospital 2F ICU. Unlocks Central Train Station and Miranda Sanctum Gate.',
    x: 116.0,
    z: 12.0,
    tableHeight: 0.86,
  },
  {
    id: 'item_spray_hosp_icu',
    roomId: 'hospital_icu',
    floor: '2F',
    type: 'first_aid',
    name: 'First Aid Spray',
    description: 'Restores full Vitality.',
    x: 112.0,
    z: 9.2,
    tableHeight: 0.82,
    containerId: 'cont_hosp_icu_drawer',
    amount: 100,
  },
  {
    id: 'item_sniper_train',
    roomId: 'train_platform',
    floor: '1F',
    type: 'sniper_ammo',
    name: '7.62mm Rifle Rounds (4)',
    description: '4 heavy rifle cartridges beside the Rescue Locomotive.',
    x: 74.0,
    z: 70.0,
    tableHeight: 0.72,
    amount: 4,
  },
  {
    id: 'item_grenade_train',
    roomId: 'train_platform',
    floor: '1F',
    type: 'grenade',
    name: 'M67 Frag Grenade',
    description: 'Fragmentation grenade on the station cargo crate.',
    x: 98.0,
    z: 66.0,
    tableHeight: 0.72,
    amount: 1,
  },
  {
    id: 'item_note_train',
    roomId: 'train_platform',
    floor: '1F',
    type: 'note',
    name: 'Engineer Evacuation Notice',
    description: 'Soiled timetable clipped onto the platform table.',
    x: 68.0,
    z: 68.0,
    tableHeight: 0.80,
    noteTitle: 'NORTHERN RAIL LINE BLOCKED — HELIPAD ONLY WAY OUT',
    noteBody: [
      '"Avalanche buried the tunnel tracks two miles east. Rescue Chopper Theta-3 on Tower 5F Helipad is the last bird out."',
      '"Mother Miranda still seals the northern Sanctum behind R.P.D. Main Hall—take her Black-Wing Crest before climbing the 5F Bio-Tower."',
    ],
  },
  {
    id: 'item_miranda_crest',
    roomId: 'miranda_sanctum',
    floor: '1F',
    type: 'key',
    keyId: 'miranda_crest',
    name: 'Miranda Black-Wing Crest',
    description: 'Six-winged obsidian crest guarded by Mother Miranda. Opens the Final Extraction Airlock on Tower 5F alongside the Castle Sigil.',
    x: 91.0,
    z: -33.0,
    tableHeight: 1.08,
    guardedByBossId: 'boss_miranda',
  },
];

export const ENEMIES: EnemyDef[] = [
  // Manor 1F & Greenhouse (Pruned regular zombies for balanced tense survival!)
  { id: 'z_greenhouse_1', roomId: 'greenhouse', floor: '1F', kind: 'crawler', x: -21.5, z: -2.2, hp: 45, speed: 2.45, damage: 7 },
  { id: 'z_greenhouse_2', roomId: 'greenhouse', floor: '1F', kind: 'spitter', x: -24.8, z: 1.5, hp: 85, speed: 1.85, damage: 12 },
  { id: 'z_storeroom_1', roomId: 'north_storeroom', floor: '1F', kind: 'zombie', x: 4.5, z: -9.5, hp: 50, speed: 1.55, damage: 10 },
  { id: 'z_banquet_1', roomId: 'east_banquet', floor: '1F', kind: 'zombie', x: 11.5, z: 2.8, hp: 55, speed: 1.55, damage: 10 },
  { id: 'z_corridor_2', roomId: 'east_corridor', floor: '1F', kind: 'crimson', x: 12.0, z: -13.4, hp: 78, speed: 2.2, damage: 15 },
  { id: 'z_guard_2', roomId: 'guardroom', floor: '1F', kind: 'crimson', x: 20.5, z: -10.2, hp: 82, speed: 2.25, damage: 15 },
  { id: 'z_gallery_1', roomId: 'art_gallery', floor: '1F', kind: 'spitter', x: -5.0, z: -10.5, hp: 90, speed: 1.9, damage: 12 },

  // Manor 2F
  { id: 'z_2f_balcony', roomId: '2f_balcony', floor: '2F', kind: 'zombie', x: 4.5, z: -7.6, hp: 60, speed: 1.6, damage: 10 },
  { id: 'z_2f_lib_2', roomId: '2f_library', floor: '2F', kind: 'crimson', x: -13.6, z: -11.5, hp: 82, speed: 2.2, damage: 15 },
  { id: 'z_2f_hall_2', roomId: '2f_east_hall', floor: '2F', kind: 'spitter', x: 12.8, z: -12.0, hp: 90, speed: 1.9, damage: 12 },
  { id: 'z_2f_master_1', roomId: '2f_master_suite', floor: '2F', kind: 'crimson', x: 19.5, z: -9.5, hp: 92, speed: 2.3, damage: 15 },

  // Manor B1 (BOSS #1: SPECIMEN T-02 "MORPHEUS" — 500 HP)
  { id: 'z_b1_stairs', roomId: 'b1_stairwell', floor: 'B1', kind: 'crawler', x: -2.0, z: -22.2, hp: 55, speed: 2.55, damage: 7 },
  { id: 'boss_morpheus', roomId: 'b1_morgue', floor: 'B1', kind: 'brute', bossName: 'SPECIMEN T-02 "MORPHEUS"', x: 8.8, z: -25.2, hp: 500, speed: 2.05, damage: 22 },
  { id: 'z_b1_lab_2', roomId: 'b1_bio_lab', floor: 'B1', kind: 'crimson', x: -0.5, z: -34.5, hp: 88, speed: 2.25, damage: 15 },

  // Snowy Botanical Grounds, Overlook, Caretaker's House, Armory, Chapel (BOSS #2: 560 HP)
  { id: 'z_garden_west_1', roomId: 'garden_west', floor: '1F', kind: 'crawler', x: 24.5, z: 5.0, hp: 55, speed: 2.6, damage: 7 },
  { id: 'z_garden_plaza_2', roomId: 'garden_plaza', floor: '1F', kind: 'spitter', x: 39.0, z: -8.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_garden_grave_2', roomId: 'garden_graveyard', floor: '1F', kind: 'crimson', x: 39.5, z: -24.5, hp: 88, speed: 2.3, damage: 15 },
  { id: 'z_overlook_2', roomId: 'frozen_overlook', floor: '1F', kind: 'crimson', x: 39.5, z: -38.0, hp: 90, speed: 2.3, damage: 15 },
  { id: 'z_garden_east_1', roomId: 'garden_east', floor: '1F', kind: 'zombie', x: 48.0, z: -2.0, hp: 70, speed: 1.75, damage: 10 },

  // Snowy Village, Frozen Mill (BOSS #3: MILL GOLIATH — 530 HP), & Pond
  { id: 'z_pond_1', roomId: 'garden_pond', floor: '1F', kind: 'crawler', x: 4.0, z: 22.0, hp: 55, speed: 2.55, damage: 7 },
  { id: 'z_vtrail_1', roomId: 'village_trail', floor: '1F', kind: 'crawler', x: 54.0, z: 12.5, hp: 58, speed: 2.6, damage: 7 },
  { id: 'z_vsq_1', roomId: 'snow_village_square', floor: '1F', kind: 'zombie', x: 45.0, z: 32.5, hp: 70, speed: 1.7, damage: 10 },
  { id: 'z_vsq_3', roomId: 'snow_village_square', floor: '1F', kind: 'spitter', x: 21.0, z: 30.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_vsouth_1', roomId: 'village_south_lane', floor: '1F', kind: 'zombie', x: 44.0, z: 54.0, hp: 75, speed: 1.75, damage: 10 },
  { id: 'z_ruin1_1', roomId: 'abandoned_house_1', floor: '1F', kind: 'crawler', x: 18.0, z: 73.0, hp: 58, speed: 2.6, damage: 7 },
  { id: 'z_mill_1', roomId: 'frozen_mill', floor: '1F', kind: 'brute', bossName: 'THE MILL GOLIATH', x: 9.0, z: 35.0, hp: 530, speed: 2.0, damage: 22 },

  // Long Lady's Villa (BOSS #4: LADY SERAPHINA — 620 HP)
  { id: 'boss_tall_lady', roomId: 'tall_lady_hall', floor: '1F', kind: 'tall_lady', bossName: 'LADY SERAPHINA · THE TALL LADY', x: -12.0, z: 75.5, hp: 620, speed: 2.15, damage: 25 },
  { id: 'z_villa_cellar_1', roomId: 'tall_lady_cellar', floor: 'B1', kind: 'crimson', x: -10.0, z: 76.0, hp: 100, speed: 2.3, damage: 15 },

  { id: 'z_cottage_1', roomId: 'cottage_1f', floor: '1F', kind: 'zombie', x: 27.5, z: 21.0, hp: 65, speed: 1.7, damage: 10 },
  { id: 'z_cottage_2f_2', roomId: 'cottage_2f', floor: '2F', kind: 'spitter', x: 31.5, z: 19.5, hp: 95, speed: 1.9, damage: 12 },
  { id: 'z_armory_1', roomId: 'armory_shed', floor: '1F', kind: 'crimson', x: 44.0, z: 19.5, hp: 90, speed: 2.3, damage: 15 },

  { id: 'boss_executioner', roomId: 'chapel_nave', floor: '1F', kind: 'executioner', bossName: 'THE BELLTOWER EXECUTIONER', x: 52.5, z: -26.0, hp: 560, speed: 2.15, damage: 25 },

  // ==================== BUILDING 8: ASHWOOD CASTLE (B2..4F) ====================
  { id: 'z_castle_1f_2', roomId: 'castle_1f_hall', floor: '1F', kind: 'crimson', x: 38.5, z: -55.0, hp: 100, speed: 2.3, damage: 15 },
  { id: 'z_castle_1f_3', roomId: 'castle_1f_dining', floor: '1F', kind: 'spitter', x: 37.0, z: -68.0, hp: 110, speed: 1.95, damage: 12 },
  { id: 'z_castle_b1_2', roomId: 'castle_b1_cellar', floor: 'B1', kind: 'crimson', x: 30.0, z: -64.0, hp: 105, speed: 2.35, damage: 15 },
  { id: 'boss_malakor', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'ossuary_lord', bossName: 'DUKE MALAKOR · OSSUARY ABOMINATION', x: 29.0, z: -62.0, hp: 600, speed: 2.1, damage: 24 },
  { id: 'z_castle_2f_1', roomId: 'castle_2f_study', floor: '2F', kind: 'zombie', x: 31.0, z: -65.0, hp: 85, speed: 1.8, damage: 10 },
  { id: 'z_castle_2f_2', roomId: 'castle_2f_armory', floor: '2F', kind: 'crimson', x: 28.0, z: -51.5, hp: 108, speed: 2.35, damage: 15 },
  { id: 'z_castle_3f_2', roomId: 'castle_3f_reliquary', floor: '3F', kind: 'brute', x: 35.0, z: -67.0, hp: 185, speed: 2.0, damage: 20 },
  { id: 'boss_countess', roomId: 'castle_4f_throne', floor: '4F', kind: 'matriarch', bossName: 'COUNTESS VERA · CRIMSON MATRIARCH', x: 33.0, z: -63.5, hp: 650, speed: 2.35, damage: 26 },

  // ==================== RACCOON CITY, R.P.D., HOSPITAL, TRAIN STATION & MOTHER MIRANDA (680 HP) ====================
  { id: 'z_city_1', roomId: 'city_avenue', floor: '1F', kind: 'zombie', x: 74.0, z: 36.0, hp: 85, speed: 1.8, damage: 12 },
  { id: 'z_city_2', roomId: 'city_avenue', floor: '1F', kind: 'crimson', x: 96.0, z: 34.0, hp: 105, speed: 2.3, damage: 15 },
  { id: 'z_rpd_west_1', roomId: 'rpd_west_office', floor: '1F', kind: 'crimson', x: 67.0, z: 16.0, hp: 105, speed: 2.3, damage: 15 },
  { id: 'z_rpd_b1_1', roomId: 'rpd_basement', floor: 'B1', kind: 'crawler', x: 90.0, z: 16.0, hp: 65, speed: 2.6, damage: 8 },
  { id: 'z_hosp_ward_1', roomId: 'hospital_ward', floor: '1F', kind: 'spitter', x: 118.0, z: 16.0, hp: 110, speed: 1.95, damage: 12 },
  { id: 'z_hosp_icu_1', roomId: 'hospital_icu', floor: '2F', kind: 'crimson', x: 115.0, z: 18.0, hp: 115, speed: 2.35, damage: 15 },
  { id: 'z_station_1', roomId: 'train_platform', floor: '1F', kind: 'crimson', x: 84.0, z: 65.0, hp: 115, speed: 2.35, damage: 15 },
  { id: 'boss_miranda', roomId: 'miranda_sanctum', floor: '1F', kind: 'miranda', bossName: 'MOTHER MIRANDA · BLACK-WINGED ARCHON', x: 91.0, z: -26.0, hp: 680, speed: 2.35, damage: 28 },

  // ==================== 5-FLOOR BIO-RESEARCH TOWER (FINAL BOSS: APEX TYRANT T-04 — 700 HP) ====================
  { id: 'z_tower_1f_1', roomId: 'tower_1f_lobby', floor: '1F', kind: 'spitter', x: 60.0, z: -10.5, hp: 100, speed: 1.95, damage: 12 },
  { id: 'z_tower_2f_2', roomId: 'tower_2f_breaker', floor: '2F', kind: 'crimson', x: 59.5, z: -11.5, hp: 92, speed: 2.35, damage: 15 },
  { id: 'z_tower_3f_2', roomId: 'tower_3f_archive', floor: '3F', kind: 'crimson', x: 59.0, z: -11.0, hp: 95, speed: 2.35, damage: 15 },
  { id: 'z_tower_4f_brute', roomId: 'tower_4f_reactor', floor: '4F', kind: 'brute', x: 58.5, z: 0.5, hp: 165, speed: 2.0, damage: 20 },
  { id: 'boss_tyrant', roomId: 'tower_5f_helipad', floor: '5F', kind: 'tyrant', bossName: 'APEX TYRANT T-04 · FINAL BOW', x: 59.5, z: -5.0, hp: 700, speed: 2.35, damage: 30 },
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
  { id: 'study_book2', roomId: 'west_study', floor: '1F', kind: 'bookcase', x: -11.2, z: -2.4, collider: { halfW: 1.1, halfD: 0.45 } },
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

  { id: 'corr_crate', roomId: 'east_corridor', floor: '1F', kind: 'crate', x: 10.3, z: -9.6, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'corr_table', roomId: 'east_corridor', floor: '1F', kind: 'wood_table', x: 10.6, z: -11.6, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 0.65 } },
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
  { id: '2f_mast_chair', roomId: '2f_master_suite', floor: '2F', kind: 'armchair', x: 18.5, z: -11.5, rotY: 0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: '2f_mast_table', roomId: '2f_master_suite', floor: '2F', kind: 'wood_table', x: 16.5, z: -6.8, collider: { halfW: 0.65, halfD: 0.45 } },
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
  { id: 'garden_pedestal', roomId: 'garden_graveyard', floor: '1F', kind: 'pedestal', x: 36.0, z: -25.4, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'garden_g1', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 31.5, z: -21.0, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g2', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 31.5, z: -26.5, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g3', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 40.5, z: -21.0, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_g4', roomId: 'garden_graveyard', floor: '1F', kind: 'gravestone', x: 40.5, z: -26.5, collider: { halfW: 0.45, halfD: 0.25, height: 1.4 } },
  { id: 'garden_crate', roomId: 'garden_west', floor: '1F', kind: 'crate', x: 22.0, z: 10.6, collider: { halfW: 0.5, halfD: 0.5 } },
  { id: 'garden_blood', roomId: 'garden_east', floor: '1F', kind: 'blood_pool', x: 49.0, z: -5.0 },
  { id: 'overlook_shrine', roomId: 'frozen_overlook', floor: '1F', kind: 'village_shrine', x: 31.8, z: -41.5, collider: { halfW: 0.7, halfD: 0.7, height: 2.4 } },
  { id: 'overlook_table', roomId: 'frozen_overlook', floor: '1F', kind: 'wood_table', x: 33.8, z: -38.5, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'overlook_corpse', roomId: 'frozen_overlook', floor: '1F', kind: 'corpse_guard', x: 38.2, z: -38.8, rotY: 0.4 },
  { id: 'overlook_crate', roomId: 'frozen_overlook', floor: '1F', kind: 'crate', x: 32.0, z: -39.6, collider: { halfW: 0.55, halfD: 0.55 } },

  // Snowy Ashwood Village Lane, Square & Frozen Mill
  { id: 'vtrail_table', roomId: 'village_trail', floor: '1F', kind: 'wood_table', x: 52.0, z: 18.0, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 0.65 } },
  { id: 'vtrail_corpse', roomId: 'village_trail', floor: '1F', kind: 'corpse_guard', x: 54.4, z: 18.2, rotY: -0.6 },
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
  { id: 'arm_table', roomId: 'armory_shed', floor: '1F', kind: 'wood_table', x: 41.2, z: 18.2, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 0.65 } },
  { id: 'arm_crate', roomId: 'armory_shed', floor: '1F', kind: 'crate', x: 48.0, z: 16.5, collider: { halfW: 0.55, halfD: 0.55 } },

  // Old Ashwood Chapel
  { id: 'chapel_altar', roomId: 'chapel_nave', floor: '1F', kind: 'altar', x: 54.6, z: -26.0, rotY: -Math.PI / 2, collider: { halfW: 0.75, halfD: 1.4 } },
  { id: 'chapel_table', roomId: 'chapel_nave', floor: '1F', kind: 'wood_table', x: 48.0, z: -26.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'chapel_pew1', roomId: 'chapel_nave', floor: '1F', kind: 'pew', x: 48.0, z: -22.2, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'chapel_pew2', roomId: 'chapel_nave', floor: '1F', kind: 'pew', x: 48.0, z: -29.8, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'chapel_blood', roomId: 'chapel_nave', floor: '1F', kind: 'blood_pool', x: 51.0, z: -26.0 },

  // ==================== BUILDING 8: ASHWOOD CASTLE PROPS (B2..4F) ====================
  { id: 'c1f_p1', roomId: 'castle_1f_hall', floor: '1F', kind: 'pillar', x: 26.5, z: -50.0, collider: { halfW: 0.45, halfD: 0.45, height: 4.0 } },
  { id: 'c1f_p2', roomId: 'castle_1f_hall', floor: '1F', kind: 'pillar', x: 39.5, z: -50.0, collider: { halfW: 0.45, halfD: 0.45, height: 4.0 } },
  { id: 'c1f_blood', roomId: 'castle_1f_hall', floor: '1F', kind: 'blood_pool', x: 34.0, z: -52.5 },
  { id: 'c1f_din_table', roomId: 'castle_1f_dining', floor: '1F', kind: 'banquet_table', x: 30.0, z: -67.0, collider: { halfW: 2.1, halfD: 0.75 } },
  { id: 'c1f_din_fire', roomId: 'castle_1f_dining', floor: '1F', kind: 'fireplace', x: 22.7, z: -66.5, rotY: Math.PI / 2, collider: { halfW: 0.55, halfD: 1.2 } },
  { id: 'cb1_table', roomId: 'castle_b1_cellar', floor: 'B1', kind: 'wood_table', x: 26.5, z: -55.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'cb1_crate', roomId: 'castle_b1_cellar', floor: 'B1', kind: 'crate', x: 38.0, z: -53.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'cb1_blood', roomId: 'castle_b1_cellar', floor: 'B1', kind: 'blood_pool', x: 33.0, z: -61.0 },
  { id: 'cb2_p1', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'pillar', x: 29.0, z: -54.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.8 } },
  { id: 'cb2_p2', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'pillar', x: 37.0, z: -54.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.8 } },
  { id: 'cb2_p3', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'pillar', x: 29.0, z: -66.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.8 } },
  { id: 'cb2_p4', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'pillar', x: 37.0, z: -66.0, collider: { halfW: 0.45, halfD: 0.45, height: 3.8 } },
  { id: 'cb2_ped', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'pedestal', x: 26.0, z: -60.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'cb2_blood', roomId: 'castle_b2_ossuary', floor: 'B2', kind: 'blood_pool', x: 33.0, z: -60.0 },
  { id: 'c2f_desk', roomId: 'castle_2f_study', floor: '2F', kind: 'typewriter_desk', x: 28.0, z: -68.0, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: 'c2f_book1', roomId: 'castle_2f_study', floor: '2F', kind: 'bookcase', x: 23.0, z: -69.5, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 1.3 } },
  { id: 'c2f_book2', roomId: 'castle_2f_study', floor: '2F', kind: 'bookcase', x: 33.5, z: -73.3, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'c2f_ped', roomId: 'castle_2f_armory', floor: '2F', kind: 'pedestal', x: 33.0, z: -51.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'c2f_lock', roomId: 'castle_2f_armory', floor: '2F', kind: 'locker', x: 38.0, z: -45.2, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'c3f_crate', roomId: 'castle_3f_reliquary', floor: '3F', kind: 'crate', x: 32.0, z: -62.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'c3f_table', roomId: 'castle_3f_reliquary', floor: '3F', kind: 'wood_table', x: 27.0, z: -56.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'c3f_paint', roomId: 'castle_3f_reliquary', floor: '3F', kind: 'painting', x: 22.25, z: -56.0, rotY: Math.PI / 2 },
  { id: 'c4f_throne', roomId: 'castle_4f_throne', floor: '4F', kind: 'throne', x: 33.0, z: -72.0, rotY: 0, collider: { halfW: 0.8, halfD: 0.7 } },
  { id: 'c4f_ped', roomId: 'castle_4f_throne', floor: '4F', kind: 'pedestal', x: 33.0, z: -69.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'c4f_table', roomId: 'castle_4f_throne', floor: '4F', kind: 'wood_table', x: 26.5, z: -49.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'c4f_p1', roomId: 'castle_4f_throne', floor: '4F', kind: 'pillar', x: 27.5, z: -58.0, collider: { halfW: 0.45, halfD: 0.45, height: 4.9 } },
  { id: 'c4f_p2', roomId: 'castle_4f_throne', floor: '4F', kind: 'pillar', x: 38.5, z: -58.0, collider: { halfW: 0.45, halfD: 0.45, height: 4.9 } },
  { id: 'c4f_blood', roomId: 'castle_4f_throne', floor: '4F', kind: 'blood_pool', x: 33.0, z: -62.0 },

  // 5-Floor Bio-Research Tower
  { id: 'tower_1f_desk', roomId: 'tower_1f_lobby', floor: '1F', kind: 'typewriter_desk', x: 58.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 1.1 } },
  { id: 'tower_1f_lock', roomId: 'tower_1f_lobby', floor: '1F', kind: 'locker', x: 54.4, z: -14.8, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'tower_2f_breaker_box', roomId: 'tower_2f_breaker', floor: '2F', kind: 'breaker_panel', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.55, halfD: 0.85 } },
  { id: 'tower_2f_table', roomId: 'tower_2f_breaker', floor: '2F', kind: 'wood_table', x: 62.5, z: -8.5, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'tower_2f_crate', roomId: 'tower_2f_breaker', floor: '2F', kind: 'crate', x: 61.5, z: 4.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'tower_2f_corpse', roomId: 'tower_2f_breaker', floor: '2F', kind: 'corpse_guard', x: 57.5, z: -12.0, rotY: 1.2 },
  { id: 'tower_3f_shrine', roomId: 'tower_3f_archive', floor: '3F', kind: 'puzzle_shrine', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_3f_table', roomId: 'tower_3f_archive', floor: '3F', kind: 'wood_table', x: 61.8, z: -11.5, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'tower_3f_book', roomId: 'tower_3f_archive', floor: '3F', kind: 'bookcase', x: 61.8, z: -14.8, collider: { halfW: 1.3, halfD: 0.45 } },
  { id: 'tower_4f_console', roomId: 'tower_4f_reactor', floor: '4F', kind: 'terminal', x: 55.2, z: -5.0, rotY: Math.PI / 2, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_4f_table', roomId: 'tower_4f_reactor', floor: '4F', kind: 'wood_table', x: 62.8, z: -11.5, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'tower_4f_tube1', roomId: 'tower_4f_reactor', floor: '4F', kind: 'bio_tube', x: 59.5, z: -12.0, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_4f_tube2', roomId: 'tower_4f_reactor', floor: '4F', kind: 'bio_tube', x: 59.5, z: 2.0, collider: { halfW: 0.6, halfD: 0.6 } },
  { id: 'tower_5f_beacon', roomId: 'tower_5f_helipad', floor: '5F', kind: 'helipad_beacon', x: 58.5, z: -5.0 },
  { id: 'tower_5f_crate1', roomId: 'tower_5f_helipad', floor: '5F', kind: 'crate', x: 64.5, z: -13.5, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'tower_5f_crate2', roomId: 'tower_5f_helipad', floor: '5F', kind: 'crate', x: 55.0, z: 3.5, collider: { halfW: 0.55, halfD: 0.55 } },

  // ==================== POND, RUINED VILLAGE, CHIMNEY, TALL LADY VILLA, CITY, R.P.D., HOSPITAL, STATION, MIRANDA ====================
  { id: 'pond_basin', roomId: 'garden_pond', floor: '1F', kind: 'pond_water', x: -3.0, z: 16.0, collider: { halfW: 5.0, halfD: 5.0, height: 0.8 } },
  { id: 'pond_dock', roomId: 'garden_pond', floor: '1F', kind: 'wooden_dock', x: -1.5, z: 16.0 },
  { id: 'ruin1_roof', roomId: 'abandoned_house_1', floor: '1F', kind: 'collapsed_roof', x: 18.0, z: 72.5, collider: { halfW: 1.6, halfD: 1.1, height: 1.6 } },
  { id: 'ruin2_roof', roomId: 'abandoned_house_2', floor: '1F', kind: 'collapsed_roof', x: 33.5, z: 70.0 },
  { id: 'ruin2_chimney', roomId: 'abandoned_house_2', floor: '1F', kind: 'chimney_hearth', x: 32.0, z: 75.8, rotY: Math.PI, collider: { halfW: 1.2, halfD: 0.65, height: 3.4 } },
  { id: 'ruin2_table', roomId: 'abandoned_house_2', floor: '1F', kind: 'wood_table', x: 29.0, z: 70.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'secret_pedestal', roomId: 'secret_basement', floor: 'B1', kind: 'pedestal', x: 35.5, z: 69.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'secret_crate', roomId: 'secret_basement', floor: 'B1', kind: 'crate', x: 28.0, z: 69.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'villa_stair', roomId: 'tall_lady_cellar', floor: 'B1', kind: 'cottage_staircase', x: -21.5, z: 73.0 },
  { id: 'villa_pedestal', roomId: 'tall_lady_hall', floor: '1F', kind: 'pedestal', x: -12.0, z: 82.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'villa_table', roomId: 'tall_lady_hall', floor: '1F', kind: 'banquet_table', x: -6.0, z: 74.0, collider: { halfW: 2.0, halfD: 0.7 } },
  { id: 'city_car1', roomId: 'city_avenue', floor: '1F', kind: 'police_car', x: 74.0, z: 38.0, rotY: 0.4, collider: { halfW: 2.1, halfD: 1.1, height: 1.6 } },
  { id: 'city_car2', roomId: 'city_avenue', floor: '1F', kind: 'police_car', x: 98.0, z: 38.0, rotY: -0.5, collider: { halfW: 2.1, halfD: 1.1, height: 1.6 } },
  { id: 'city_crate', roomId: 'city_avenue', floor: '1F', kind: 'crate', x: 78.0, z: 42.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'city_lamp1', roomId: 'city_avenue', floor: '1F', kind: 'street_lamp', x: 64.0, z: 29.0, collider: { halfW: 0.3, halfD: 0.3, height: 4.2 } },
  { id: 'city_lamp2', roomId: 'city_avenue', floor: '1F', kind: 'street_lamp', x: 91.0, z: 45.0, rotY: Math.PI, collider: { halfW: 0.3, halfD: 0.3, height: 4.2 } },
  { id: 'rpd_statue', roomId: 'rpd_main_hall', floor: '1F', kind: 'rpd_statue', x: 91.0, z: 9.0, collider: { halfW: 1.8, halfD: 1.8, height: 3.8 } },
  { id: 'rpd_desk', roomId: 'rpd_main_hall', floor: '1F', kind: 'typewriter_desk', x: 94.0, z: 19.0, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: 'rpd_stair_2f', roomId: 'rpd_main_hall', floor: '1F', kind: 'staircase', x: 103.5, z: 10.3 },
  { id: 'rpd_stair_b1', roomId: 'rpd_basement', floor: 'B1', kind: 'cottage_staircase', x: 79.0, z: 0.0 },
  { id: 'hosp_desk', roomId: 'hospital_lobby', floor: '1F', kind: 'typewriter_desk', x: 118.0, z: 36.0, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: 'hosp_bed1', roomId: 'hospital_ward', floor: '1F', kind: 'hospital_bed', x: 112.0, z: 14.0, collider: { halfW: 0.6, halfD: 1.1 } },
  { id: 'hosp_bed2', roomId: 'hospital_ward', floor: '1F', kind: 'hospital_bed', x: 118.0, z: 14.0, collider: { halfW: 0.6, halfD: 1.1 } },
  { id: 'hosp_stair', roomId: 'hospital_ward', floor: '1F', kind: 'cottage_staircase', x: 127.5, z: 17.0, rotY: Math.PI },
  { id: 'hosp_icu_desk', roomId: 'hospital_icu', floor: '2F', kind: 'typewriter_desk', x: 116.0, z: 12.0, collider: { halfW: 1.1, halfD: 0.6 } },
  { id: 'train_engine', roomId: 'train_platform', floor: '1F', kind: 'train_car', x: 88.0, z: 72.5, collider: { halfW: 9.8, halfD: 1.35, height: 3.6 } },
  { id: 'train_table', roomId: 'train_platform', floor: '1F', kind: 'wood_table', x: 68.0, z: 68.0, collider: { halfW: 0.65, halfD: 0.45 } },
  { id: 'train_crate1', roomId: 'train_platform', floor: '1F', kind: 'crate', x: 74.0, z: 70.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'train_crate2', roomId: 'train_platform', floor: '1F', kind: 'crate', x: 98.0, z: 66.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'miranda_ped', roomId: 'miranda_sanctum', floor: '1F', kind: 'pedestal', x: 91.0, z: -33.0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'miranda_p1', roomId: 'miranda_sanctum', floor: '1F', kind: 'pillar', x: 83.0, z: -18.0, collider: { halfW: 0.45, halfD: 0.45, height: 6.5 } },
  { id: 'miranda_p2', roomId: 'miranda_sanctum', floor: '1F', kind: 'pillar', x: 99.0, z: -18.0, collider: { halfW: 0.45, halfD: 0.45, height: 6.5 } },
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
    isCastle?: boolean;
    isRpd?: boolean;
    isHospital?: boolean;
    isStation?: boolean;
    isVilla?: boolean;
    isRuined?: boolean;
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
  pushZWall(17, 5.5, 14, 0, 2.4, [[7.5, 12.5]], { isFence: true }); // open west path to Frozen Pond
  pushZWall(17, -6.5, -4.5, 0, 2.4, [], { isFence: true });
  pushXWall(-6.5, 16.8, 29.2, 0, 2.4, [], { isHedge: true });
  pushXWall(14, 16.8, 29.2, 0, 2.4, [], { isFence: true });
  pushZWall(23.5, -2.5, 4.0, 0, 2.2, [], { isHedge: true });
  pushXWall(6.5, 19.5, 26.5, 0, 2.2, [], { isHedge: true });

  pushZWall(29, -18, -6.5, 0, 2.4, [], { isHedge: true });
  pushXWall(14, 28.8, 43.2, 0, 2.4, [[30.4, 32.6], [39.4, 41.6]], { isFence: true });
  pushZWall(43, 6.0, 14.0, 0, 2.4, [], { isFence: true });
  pushZWall(43, -18, -16, 0, 2.4, [], { isHedge: true });
  pushXWall(-18, 29, 43, 0, 2.2, [[33.5, 38.5]], { isHedge: true });
  pushZWall(29, -6.5, 14, 0, 2.2, [[-3.5, 3.5]], { isHedge: true });
  pushZWall(43, -16, 6, 0, 2.2, [[-7.5, -2.5]], { isHedge: true });

  pushZWall(29, -30, -18, 0, 2.4, [], { isFence: true });
  pushZWall(43, -30, -18, 0, 2.4, [[-25.2, -22.8]], { isFence: true });
  pushXWall(-30, 28.8, 43.2, 0, 2.4, [[34.2, 37.8]], { isFence: true });

  // Frozen North Overlook (29..43, -44..-30) -> meets Castle south gate at z = -44
  pushZWall(29, -44, -30, 0, 2.4, [], { isFence: true });
  pushZWall(43, -44, -30, 0, 2.4, [], { isFence: true });

  // Tower Approach Gate
  pushXWall(-16, 42.8, 53.2, 0, 2.4, [], { isFence: true });
  pushXWall(6, 42.8, 58.2, 0, 2.4, [[49.8, 53.0]], { isFence: true });

  // Snowy Village Lane (50..58, z: 6..26)
  pushZWall(50, 6, 14, 0, 2.4, [], { isFence: true });
  pushZWall(58, 6, 26, 0, 2.4, [], { isFence: true });

  // Ashwood Snowy Village Square (16..58, z: 26..44) — opens south to Village South Lane & east to Raccoon City
  pushXWall(26, 15.8, 22.0, 0, 2.4, [], { isFence: true });
  pushXWall(26, 34.0, 38.0, 0, 2.4, [], { isFence: true });
  pushZWall(58, 26, 44, 0, 2.4, [[30.0, 38.0]], { isFence: true });
  pushXWall(44, 15.8, 58.2, 0, 2.4, [[24.0, 44.0]], { isFence: true });
  pushZWall(16, 26, 44, 0, 4.6, [[33.8, 36.2]], { isWoodHouse: true });

  // Building 7: Frozen Watermill Barn (2..16, z: 26..44)
  pushZWall(2, 26, 44, 0, 4.6, [], { isWoodHouse: true });
  pushXWall(26, 1.8, 16.2, 0, 4.6, [], { isWoodHouse: true });
  pushXWall(44, 1.8, 16.2, 0, 4.6, [], { isWoodHouse: true });

  // ==================== BUILDING 4: CARETAKER'S HOUSE ====================
  pushXWall(14, 21.8, 34.2, 0, 3.8, [[30.4, 32.6]], { isWoodHouse: true });
  pushXWall(14, 21.8, 34.2, 3.8, 7.4, [], { isWoodHouse: true });
  pushXWall(26, 21.8, 34.2, 0, 7.4, [], { isWoodHouse: true });
  pushZWall(22, 14, 26, 0, 7.4, [], { isWoodHouse: true });
  pushZWall(34, 14, 26, 0, 7.4, [], { isWoodHouse: true });
  pushZWall(24.6, 16.5, 22.5, 0, 4.9, [], { isRailing: true });

  // ==================== BUILDING 5: WATCHMAN'S ARMORY ====================
  pushXWall(14, 37.8, 50.2, 0, 4.0, [[39.4, 41.6]], { isLab: true });
  pushXWall(26, 37.8, 50.2, 0, 4.0, [], { isLab: true });
  pushZWall(38, 14, 26, 0, 4.0, [], { isLab: true });
  pushZWall(50, 14, 26, 0, 4.0, [], { isLab: true });

  // ==================== BUILDING 6: OLD ASHWOOD CHAPEL ====================
  pushZWall(43, -34, -18, 0, 6.4, [[-25.2, -22.8]], { isChapel: true });
  pushZWall(57, -34, -18, 0, 6.4, [], { isChapel: true });
  pushXWall(-34, 42.8, 57.2, 0, 6.4, [], { isChapel: true });
  pushXWall(-18, 42.8, 57.2, 0, 6.4, [], { isChapel: true });

  // ==================== BUILDING 8: ASHWOOD CASTLE (B2..4F) ====================
  // Outer Shell: x 22..50, z -74..-44, y -8.0..17.6
  pushZWall(22, -74, -44, -8.0, 17.6, [], { isCastle: true });
  pushZWall(50, -74, -44, -8.0, 17.6, [], { isCastle: true });
  pushXWall(-74, 21.8, 50.2, -8.0, 17.6, [], { isCastle: true });
  // South exterior wall (y = 0..4.2 has Castle Gate gap 34.8..37.2; underground & upper floors sealed)
  pushXWall(-44, 21.8, 50.2, -8.0, 0.0, [], { isCastle: true });
  pushXWall(-44, 21.8, 50.2, 0.0, 4.2, [[34.8, 37.2]], { isCastle: true });
  pushXWall(-44, 21.8, 50.2, 4.2, 17.6, [], { isCastle: true });

  // Interior wing dividers (1F Hall/Dining & 2F Study/Armory)
  pushXWall(-60, 22, 44, 0.0, 4.2, [[31.8, 34.2]], { isCastle: true });
  pushXWall(-60, 22, 44, 4.2, 8.4, [[31.8, 34.2]], { isCastle: true });

  // Castle Stairwell Partition x = 44 (-8.0..17.6 across all 6 levels)
  pushZWall(44, -74, -44, -8.0, -4.0, [[-48.2, -45.8]], { isCastle: true }); // B2 entry at South
  pushZWall(44, -74, -44, -4.0, 0.0, [[-70.2, -67.8]], { isCastle: true }); // B1 entry at North
  pushZWall(44, -74, -44, 0.0, 4.2, [[-48.2, -45.8]], { isCastle: true }); // 1F entry at South
  pushZWall(44, -74, -44, 4.2, 8.4, [[-70.2, -67.8]], { isCastle: true }); // 2F entry at North
  pushZWall(44, -74, -44, 8.4, 12.6, [[-48.2, -45.8]], { isCastle: true }); // 3F entry at South
  pushZWall(44, -74, -44, 12.6, 17.6, [[-70.2, -67.8]], { isCastle: true }); // 4F entry at North

  // Center spine wall separating West lane (x:44..47) and East lane (x:47..50)
  pushZWall(47.0, -64.0, -50.0, -8.0, 17.6, [], { isCastle: true });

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

  // ==================== POND, RUINED VILLAGE, CHIMNEY BASEMENT, TALL LADY VILLA ====================
  pushZWall(-22, 6, 64, 0, 2.4, [], { isFence: true });
  pushXWall(6, -22.2, 17.2, 0, 2.4, [], { isHedge: true });
  pushXWall(26, -22.2, 2.0, 0, 2.2, [[-17.0, -9.0]], { isFence: true });
  pushXWall(44, -22.2, 16.0, 0, 2.2, [[-16.0, -8.0]], { isFence: true });
  pushZWall(12, 44, 64, 0, 2.2, [[49.0, 56.0]], { isFence: true });

  pushZWall(58, 44, 66, 0, 2.4, [], { isFence: true });
  pushXWall(66, 12, 58, 0, 2.4, [[16.8, 19.2], [30.8, 33.2], [44.0, 52.0]], { isFence: true });

  // Abandoned Ruined Houses
  pushXWall(66, 11.8, 24.2, 0, 3.8, [[16.8, 19.2]], { isRuined: true });
  pushXWall(78, 11.8, 24.2, 0, 3.8, [], { isRuined: true });
  pushZWall(12, 66, 78, 0, 3.8, [], { isRuined: true });
  pushZWall(24, 66, 78, 0, 3.8, [], { isRuined: true });

  pushXWall(66, 25.8, 38.2, 0, 3.8, [[30.8, 33.2]], { isRuined: true });
  pushXWall(78, 25.8, 38.2, 0, 3.8, [], { isRuined: true });
  pushZWall(26, 66, 78, 0, 3.8, [], { isRuined: true });
  pushZWall(38, 66, 78, 0, 3.8, [], { isRuined: true });
  // Secret Chimney Basement (26..38, 66..78, y: -4.0..-0.2)
  pushXWall(66, 25.8, 38.2, -4.0, -0.2, [], { isCastle: true });
  pushXWall(78, 25.8, 38.2, -4.0, -0.2, [], { isCastle: true });
  pushZWall(26, 66, 78, -4.0, -0.2, [], { isCastle: true });
  pushZWall(38, 66, 78, -4.0, -0.2, [], { isCastle: true });

  // Tall Lady's Villa (1F & B1 Cellar)
  pushXWall(64, -24.2, 0.2, -4.0, 5.8, [], { isVilla: true });
  pushXWall(64, -24.2, 0.2, 0, 5.8, [[-13.3, -10.7]], { isVilla: true });
  pushXWall(86, -24.2, 0.2, -4.0, 5.8, [], { isVilla: true });
  pushZWall(-24, 64, 86, -4.0, 5.8, [], { isVilla: true });
  pushZWall(0, 64, 86, -4.0, 5.8, [], { isVilla: true });

  // ==================== RACCOON CITY, R.P.D., HOSPITAL, TRAIN STATION & MIRANDA SANCTUM ====================
  // City Avenue perimeter walls
  pushXWall(26, 58, 76, 0, 4.0, [], { isRpd: true });
  pushXWall(48, 58, 106, 0, 2.4, [[75.5, 78.5]], { isFence: true });

  // R.P.D. Main Hall & 2F S.T.A.R.S. Office & B1 Holding Cells
  pushXWall(26, 75.8, 106.2, -4.0, 6.4, [], { isRpd: true });
  pushXWall(26, 75.8, 106.2, 0, 6.4, [[89.6, 92.4]], { isRpd: true });
  pushZWall(106, -8, 26, -4.0, 8.2, [], { isRpd: true });
  pushZWall(76, 8, 26, -4.0, 6.4, [], { isRpd: true });
  pushZWall(76, 8, 26, 0, 6.4, [[15.8, 18.2]], { isRpd: true });
  pushZWall(76, -8, 8, -4.0, 8.2, [], { isRpd: true });
  pushXWall(-8, 75.8, 106.2, -4.0, 8.2, [], { isRpd: true });
  pushXWall(-8, 75.8, 106.2, 0, 6.4, [[89.6, 92.4]], { isRpd: true });
  pushXWall(8, 76, 101, 4.2, 8.2, [], { isRpd: true });
  // RPD West Office
  pushXWall(8, 58.8, 76.2, 0, 4.0, [], { isRpd: true });
  pushZWall(59, 8, 26, 0, 4.0, [], { isRpd: true });

  // St. Jude Hospital (1F Lobby/Ward + 2F ICU)
  pushZWall(106, 8, 44, 0, 8.0, [[33.7, 36.3]], { isHospital: true });
  pushZWall(130, 8, 44, 0, 8.0, [], { isHospital: true });
  pushXWall(44, 105.8, 130.2, 0, 4.0, [], { isHospital: true });
  pushXWall(8, 105.8, 130.2, 0, 8.0, [], { isHospital: true });
  pushXWall(26, 106, 130, 0, 8.0, [[116.7, 119.3]], { isHospital: true });

  // Train Station & Platform
  pushXWall(48, 59.8, 94.2, 0, 4.8, [[75.5, 78.5]], { isStation: true });
  pushXWall(62, 59.8, 94.2, 0, 4.8, [[75.5, 78.5]], { isStation: true });
  pushZWall(60, 48, 78, 0, 4.8, [], { isStation: true });
  pushZWall(94, 48, 62, 0, 4.8, [], { isStation: true });
  pushZWall(112, 62, 78, 0, 2.4, [], { isFence: true });
  pushXWall(78, 59.8, 112.2, 0, 2.4, [], { isFence: true });

  // Mother Miranda Sanctum
  pushZWall(76, -38, -8, 0, 7.0, [], { isCastle: true });
  pushZWall(106, -38, -8, 0, 7.0, [], { isCastle: true });
  pushXWall(-38, 75.8, 106.2, 0, 7.0, [], { isCastle: true });

  return walls;
}

export function groundHeightAt(x: number, y: number, z: number): number {
  // 0. Building 8: 6-Floor Ashwood Castle (x: 21.8..50.2, z <= -44.0)
  if (x >= 21.8 && x <= 50.2 && z < -44.0) {
    if (x >= 43.9) {
      if (z >= -50.0) {
        if (y < -4.0) return -8.0;
        if (y < 4.2) return 0.0;
        return 8.4;
      }
      if (z <= -64.0) {
        if (y < 0.1) return -4.0;
        if (y < 8.4) return 4.2;
        return 12.6;
      }
      if (x < 47.0) {
        const t = Math.max(0, Math.min(1, (-50.0 - z) / 14.0));
        const fB2 = -8.0 + 4.0 * t;
        const f1F = 4.2 * t;
        const f3F = 8.4 + 4.2 * t;
        const dB2 = Math.abs(y - fB2);
        const d1F = Math.abs(y - f1F);
        const d3F = Math.abs(y - f3F);
        if (dB2 <= d1F && dB2 <= d3F) return fB2;
        if (d1F <= d3F) return f1F;
        return f3F;
      } else {
        const u = Math.max(0, Math.min(1, (z + 64.0) / 14.0));
        const fB1 = -4.0 + 4.0 * u;
        const f2F = 4.2 + 4.2 * u;
        return Math.abs(y - fB1) <= Math.abs(y - f2F) ? fB1 : f2F;
      }
    }
    if (y < -6.0) return -8.0;
    if (y < -1.8) return -4.0;
    if (y < 2.1) return 0.0;
    if (y < 6.3) return 4.2;
    if (y < 10.5) return 8.4;
    return 12.6;
  }

  // 1. Building 2: 5-Floor Bio-Research Tower (STRICTly bounded to x: 52.8..73.3, z: -16.5..6.3)
  if (x >= 52.8 && x <= 73.3 && z >= -16.5 && z <= 6.3) {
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

  // 1b. Tall Lady's Villa (1F & B1 Cellar)
  if (x >= -24 && x <= 0 && z >= 64 && z <= 86) {
    if (x <= -19.5 && z >= 70.0 && z <= 76.0 && y <= 1.2) {
      const t = Math.max(0, Math.min(1, (z - 70.0) / 6.0));
      return -4.0 + 4.0 * t;
    }
    if (y < -1.8) return -4.0;
    return 0;
  }

  // 1c. Chimney Secret Basement (26..38, 66..78, B1 = -4.0)
  if (x >= 26 && x <= 38 && z >= 66 && z <= 78 && y < -1.6) {
    return -4.0;
  }

  // 1d. R.P.D. Main Hall (1F, 2F S.T.A.R.S., B1 Cells)
  if (x >= 76 && x <= 106 && z >= -8 && z <= 26) {
    // East staircase to 2F S.T.A.R.S. Office
    if (x >= 101.2 && z >= 8.0 && z <= 12.6 && y >= -0.8) {
      const t = Math.max(0, Math.min(1, (12.6 - z) / 4.6));
      return 4.2 * t;
    }
    // West stairs to B1 Holding Cells
    if (x <= 81.2 && z >= -3.0 && z <= 3.0 && y <= 1.4) {
      const t = Math.max(0, Math.min(1, (z + 3.0) / 6.0));
      return -4.0 + 4.0 * t;
    }
    if (y >= 2.2) return 4.2;
    if (y <= -1.8) return -4.0;
    return 0;
  }

  // 1e. St. Jude Hospital (1F & 2F ICU)
  if (x >= 106 && x <= 130 && z >= 8 && z <= 26) {
    if (x >= 125.5 && z >= 14.0 && z <= 20.0) {
      const t = Math.max(0, Math.min(1, (20.0 - z) / 6.0));
      return 4.2 * t;
    }
    if (y >= 2.2) return 4.2;
    return 0;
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

  // 3. Garden, Chapel, Armory, Greenhouse, Pond, Village, City, Station, Miranda Sanctum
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
  if (x >= 21.8 && x <= 50.2 && z < -44.0) {
    if (y >= 10.5) return '4F';
    if (y >= 6.3) return '3F';
    if (y >= 2.1) return '2F';
    if (y >= -1.8) return '1F';
    if (y >= -6.0) return 'B1';
    return 'B2';
  }
  if (x >= 52.8 && x <= 73.3 && z >= -16.5 && z <= 6.3) {
    if (y >= 14.2) return '5F';
    if (y >= 10.2) return '4F';
    if (y >= 6.2) return '3F';
    if (y >= 2.2) return '2F';
    return '1F';
  }
  if (x >= 76 && x <= 106 && z >= -8 && z <= 26) {
    if (y >= 2.2) return '2F';
    if (y <= -1.8) return 'B1';
    return '1F';
  }
  if (x >= 106 && x <= 130 && z >= 8 && z <= 26) {
    return y >= 2.2 ? '2F' : '1F';
  }
  if (x >= -24 && x <= 0 && z >= 64 && z <= 86) {
    return y <= -1.8 ? 'B1' : '1F';
  }
  if (x >= 26 && x <= 38 && z >= 66 && z <= 78 && y <= -1.6) {
    return 'B1';
  }
  if (x >= 22 && x <= 34 && z >= 14 && z <= 26) {
    return y >= 2.3 ? '2F' : '1F';
  }
  if (y >= 2.8) return '2F';
  if (y <= -1.2) return 'B1';
  return '1F';
}

export function getRoomAt(x: number, y: number, z: number): RoomDef {
  if (x >= 44 && x <= 50 && z >= -74 && z <= -44) {
    return ROOM_MAP['castle_stairwell'];
  }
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

