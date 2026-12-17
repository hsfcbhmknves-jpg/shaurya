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
  SurvivorDef,
} from './types';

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

type PushWallFn = (
  coord: number,
  minOther: number,
  maxOther: number,
  minY: number,
  maxY: number,
  gaps?: Array<[number, number]>,
  opts?: WallOpts
) => void;

export const EXPANSION_ROOMS: RoomDef[] = [
  // ==================== WEST EXPANSION: FROZEN ALPINE DAM, SAWMILL & CABLE-CAR OBSERVATORY ====================
  {
    id: 'dam_access_gorge',
    name: 'Frozen Gorge Trail',
    subtitle: 'West Alpine Road · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -94, maxX: -68, minZ: 24, maxZ: 44 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'garden',
    isOutdoor: true,
    description: 'Steep snow-choked canyon trail linking Ashwood West Outskirts to the Ranger Outpost and Timber Sawmill.',
  },
  {
    id: 'logging_sawmill_yard',
    name: 'Alpine Sawmill Yard',
    subtitle: 'West Dam Basin · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -94, maxX: -68, minZ: -12, maxZ: 24 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'garden',
    isOutdoor: true,
    description: 'Frozen log-stacking yard beside Timber Harbor with snow-covered carts leading north toward the Hydro Dam.',
  },
  {
    id: 'sawmill_interior',
    name: 'Abandoned Timber Mill',
    subtitle: 'Sawmill Floor · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -116, maxX: -94, minZ: 0, maxZ: 22 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'wood',
    description: 'Splintered timber millhousing with stopped circular saws and an energized switchgear panel.',
  },
  {
    id: 'ranger_post',
    name: 'Alpine Ranger Station',
    subtitle: 'Safe Room · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -116, maxX: -94, minZ: 22, maxZ: 44 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    isSafeRoom: true,
    description: 'Fortified forestry outpost warmed by an iron stove. Ranger Garrett runs a field supply bench inside.',
  },
  {
    id: 'hydro_dam_wall',
    name: 'Ashwood Hydro-Dam Crest',
    subtitle: 'Spillway Deck · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -102, maxX: -68, minZ: -38, maxZ: -12 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description: 'Ice-slicked concrete walkway spanning the valley spillway above frozen abyssal waters.',
  },
  {
    id: 'dam_control_room',
    name: 'Dam Turbine Control Room',
    subtitle: 'Hydro Station · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -102, maxX: -68, minZ: -60, maxZ: -38 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'tile',
    description: 'Buzzing turbine telemetry hall overlooking the reservoir, with steel stairs descending to B1.',
  },
  {
    id: 'dam_turbine_b1',
    name: 'Flooded Hydro-Turbine Vault',
    subtitle: 'Sub-Level · B1',
    floor: 'B1',
    building: 'dam',
    bounds: { minX: -102, maxX: -68, minZ: -60, maxZ: -38 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'grate',
    description: 'Cavernous underground generator vault where mutated bio-horrors prowl beside frozen intake pipes.',
  },
  {
    id: 'frozen_waterfall_cave',
    name: 'Icicle Spillway Cavern',
    subtitle: 'West Cliff Grotto · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -130, maxX: -102, minZ: -38, maxZ: -12 },
    floorY: 0,
    ceilY: 5.0,
    floorStyle: 'stone',
    description: 'Jagged ice cave carved behind the frozen dam cascade, hiding abandoned Umbrella expedition crates.',
  },
  {
    id: 'alpine_cable_base',
    name: 'Cable-Car Lower Terminal',
    subtitle: 'Mountain Gondola · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -142, maxX: -116, minZ: 22, maxZ: 44 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'stone',
    description: 'Stone alpine lift terminal housing the heavy steel boarding ramp up to the Cliffside Gondola Deck.',
  },
  {
    id: 'alpine_cable_upper',
    name: 'Cliffside Gondola Deck',
    subtitle: 'Summit Lift · 2F',
    floor: '2F',
    building: 'dam',
    bounds: { minX: -142, maxX: -116, minZ: 22, maxZ: 44 },
    floorY: 4.2,
    ceilY: 8.6,
    floorStyle: 'wood',
    description: 'Elevated wooden tram platform overlooking the frozen valley, sheltering stranded astronomer Dr. Vance.',
  },
  {
    id: 'summit_observatory',
    name: 'Ashwood Summit Observatory',
    subtitle: 'Ridge Dome · 2F',
    floor: '2F',
    building: 'dam',
    bounds: { minX: -142, maxX: -116, minZ: -10, maxZ: 22 },
    floorY: 4.2,
    ceilY: 9.0,
    floorStyle: 'castle',
    description: 'Brass telescope dome high above the Dam where the Frost Colossus guards the North Catacomb Key.',
  },
  {
    id: 'alpine_bunker_cache',
    name: 'Avalanche Supply Bunker',
    subtitle: 'South Ridge · 1F',
    floor: '1F',
    building: 'dam',
    bounds: { minX: -142, maxX: -116, minZ: 44, maxZ: 64 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'grate',
    description: 'Reinforced cold-weather munitions shelter tucked south of the Cable-Car station.',
  },

  // ==================== NORTH EXPANSION: MONASTERY, NORTH CONSERVATORY & CATACOMB OSSUARY ====================
  {
    id: 'castle_north_causeway',
    name: 'Castle North Gargoyle Bridge',
    subtitle: 'North Span · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: 16, maxX: 56, minZ: -98, maxZ: -74 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'castle',
    isOutdoor: true,
    description: 'Wind-whipped stone causeway linking Ashwood Castle north toward the Gothic Monastery and Botanical Wing.',
  },
  {
    id: 'spencer_greenhouse_north',
    name: 'North Botanical Conservatory',
    subtitle: 'Glass Pavilion · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: -20, maxX: 16, minZ: -98, maxZ: -74 },
    floorY: 0,
    ceilY: 4.8,
    floorStyle: 'garden',
    description: 'Shattered frost-covered conservatory cultivating mutated herbs and pressurized mist chambers.',
  },
  {
    id: 'herbal_apothecary_lab',
    name: 'Monastic Herbalist Atelier',
    subtitle: 'West Wing · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: -46, maxX: -20, minZ: -98, maxZ: -74 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    description: 'Stone apothecary cottage stocked with tincture shelves where Herbalist Agatha tends the wounded.',
  },
  {
    id: 'monastery_courtyard',
    name: 'Monastery Cloister Yard',
    subtitle: 'Outer Cloister · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: 16, maxX: 56, minZ: -120, maxZ: -98 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'stone',
    isOutdoor: true,
    description: 'Snow-drifted cloister surrounded by gothic arches and patrolled by heavily armored horrors.',
  },
  {
    id: 'monastery_gatehouse',
    name: 'Prior Gatehouse & Sanctuary',
    subtitle: 'Safe Room · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: -12, maxX: 16, minZ: -120, maxZ: -98 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'castle',
    isSafeRoom: true,
    description: 'Candlelit stone gatehouse sheltering Father Tomas and an ink-ribbon Typewriter save desk.',
  },
  {
    id: 'monastery_nave',
    name: 'Abyssal Monastery Nave',
    subtitle: 'Grand Basilica · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: 16, maxX: 56, minZ: -144, maxZ: -120 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'castle',
    description: 'Soaring stone nave lined with splintered oak pews, an iron pipe organ, and stairways both up and down.',
  },
  {
    id: 'monastery_bell_2f',
    name: 'Organ Loft & Choir Gallery',
    subtitle: 'Monastery Upper · 2F',
    floor: '2F',
    building: 'monastery',
    bounds: { minX: 16, maxX: 42, minZ: -144, maxZ: -120 },
    floorY: 4.4,
    ceilY: 8.8,
    floorStyle: 'wood',
    description: 'Upper timber gallery overlooking the basilica altar, holding choral hymnals and spare shells.',
  },
  {
    id: 'monastery_scriptorium_2f',
    name: 'Illuminated Scriptorium',
    subtitle: 'Archive Wing · 2F',
    floor: '2F',
    building: 'monastery',
    bounds: { minX: -12, maxX: 16, minZ: -144, maxZ: -120 },
    floorY: 4.4,
    ceilY: 8.8,
    floorStyle: 'wood',
    description: 'Ancient library of parchment scrolls detailing the Black-Wing cult and sub-city metro tunnels.',
  },
  {
    id: 'monastery_crypt_b1',
    name: 'Candlelit Reliquary Crypt',
    subtitle: 'Monastery Sub-Level · B1',
    floor: 'B1',
    building: 'monastery',
    bounds: { minX: 16, maxX: 56, minZ: -144, maxZ: -120 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'stone',
    description: 'Damp stone undercroft beneath the basilica connecting east to the deep Catacomb Galleries.',
  },
  {
    id: 'glacial_cemetery_north',
    name: 'Glacial Necropolis',
    subtitle: 'North Tombs · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: 56, maxX: 88, minZ: -108, maxZ: -74 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'garden',
    isOutdoor: true,
    description: 'Frost-cracked graveyard of ancient noble obelisks east of the Castle Causeway.',
  },
  {
    id: 'ice_mausoleum',
    name: 'Obsidian Ice Mausoleum',
    subtitle: 'Noble Tomb · 1F',
    floor: '1F',
    building: 'monastery',
    bounds: { minX: 56, maxX: 88, minZ: -144, maxZ: -108 },
    floorY: 0,
    ceilY: 4.8,
    floorStyle: 'castle',
    description: 'Vaulted marble sepulchre with three stone sarcophagi concealing a stair shaft down to the Catacombs.',
  },
  {
    id: 'catacomb_west_b1',
    name: 'Flooded Catacomb Galleries',
    subtitle: 'Sub-Level · B1',
    floor: 'B1',
    building: 'monastery',
    bounds: { minX: 56, maxX: 88, minZ: -144, maxZ: -108 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'stone',
    description: 'Echoing arched bone corridors patrolled by the Ashwood Inquisitor.',
  },
  {
    id: 'catacomb_ossuary_b2',
    name: 'Deep Ossuary Treasury',
    subtitle: 'Abyssal Vault · B2',
    floor: 'B2',
    building: 'monastery',
    bounds: { minX: 56, maxX: 88, minZ: -144, maxZ: -108 },
    floorY: -8.0,
    ceilY: -4.2,
    floorStyle: 'castle',
    description: 'Lowest burial vault of the Ashwood dynasty, housing a golden skull shrine and heavy munitions.',
  },

  // ==================== EAST EXPANSION: DOWNTOWN, CLOCKTOWER, METRO, FACTORY & DEEP NEST ====================
  {
    id: 'downtown_boulevard',
    name: 'Raccoon Downtown Boulevard',
    subtitle: 'Commercial Core · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 148, maxX: 184, minZ: 60, maxZ: 92 },
    floorY: 0,
    ceilY: 12.0,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description: 'Burned-out city boulevard east of Freight Yard where patrol wrecks block half the snowy lanes.',
  },
  {
    id: 'ubcs_depot',
    name: 'U.B.C.S. Command Depot',
    subtitle: 'Safe Room · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 150, maxX: 176, minZ: 32, maxZ: 60 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'grate',
    isSafeRoom: true,
    description: 'Sandbagged mercenary forward base staffed by Quartermaster Nikolai and wounded Corporal Mikhail.',
  },
  {
    id: 'raccoon_pharmacy_east',
    name: 'Stag-Bear Pharmacy',
    subtitle: 'East Commercial · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 176, maxX: 202, minZ: 32, maxZ: 60 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'tile',
    description: 'Looted neighborhood dispensary holding cold-storage antiviral vials and herbal compounds.',
  },
  {
    id: 'kendo_gunshop',
    name: 'Kendo Custom Firearms',
    subtitle: 'South Downtown · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 148, maxX: 178, minZ: 92, maxZ: 114 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'wood',
    description: 'Renowned gunsmith shop with emptied display racks, a gun locker safe, and back alley link to Boater Tavern.',
  },
  {
    id: 'clocktower_plaza',
    name: 'St. Michael Clocktower Plaza',
    subtitle: 'East Square · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 184, maxX: 216, minZ: 60, maxZ: 92 },
    floorY: 0,
    ceilY: 12.0,
    floorStyle: 'stone',
    isOutdoor: true,
    description: 'Broad cobblestone plaza fronting St. Michael Clocktower and the Metro Subway entrance.',
  },
  {
    id: 'clocktower_1f_foyer',
    name: 'St. Michael Clocktower Foyer',
    subtitle: 'Chapel Lobby · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 216, maxX: 238, minZ: 60, maxZ: 92 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'castle',
    description: 'Vaulted brick clocktower hall lined with mahogany wainscot and an incomplete brass gear plinth.',
  },
  {
    id: 'clocktower_2f_gearroom',
    name: 'Clocktower Pendulum Chamber',
    subtitle: 'Gear Mechanism · 2F',
    floor: '2F',
    building: 'downtown',
    bounds: { minX: 216, maxX: 238, minZ: 60, maxZ: 92 },
    floorY: 4.2,
    ceilY: 8.4,
    floorStyle: 'wood',
    description: 'Timber-trussed clockwork floor housing giant bronze escapement wheels and dusty chimes.',
  },
  {
    id: 'clocktower_3f_belfry',
    name: 'St. Michael Belfry Rooftop',
    subtitle: 'Tower Bell · 3F',
    floor: '3F',
    building: 'downtown',
    bounds: { minX: 216, maxX: 238, minZ: 60, maxZ: 92 },
    floorY: 8.4,
    ceilY: 13.0,
    floorStyle: 'castle',
    description: 'Wind-battered bell loft where Nemesis Stage 2 guards the NEST Level-1 Security Keycard.',
  },
  {
    id: 'subway_entrance',
    name: 'Raccoon Metro Concourse',
    subtitle: 'Ticket Hall · 1F',
    floor: '1F',
    building: 'downtown',
    bounds: { minX: 178, maxX: 214, minZ: 92, maxZ: 114 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'tile',
    description: 'Flickering subway concourse with turnstiles and a halted escalator ramp plunging underground to B1.',
  },
  {
    id: 'subway_concourse_b1',
    name: 'Raccoon Metro Platform B1',
    subtitle: 'Underground Rail · B1',
    floor: 'B1',
    building: 'downtown',
    bounds: { minX: 178, maxX: 216, minZ: 60, maxZ: 114 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'asphalt',
    description: 'Stranded commuter subway train parked along the dark B1 platform, with junction doors heading north.',
  },
  {
    id: 'subway_tunnel_east_b1',
    name: 'East Rail Service Tunnel',
    subtitle: 'Underground Link · B1',
    floor: 'B1',
    building: 'nest',
    bounds: { minX: 200, maxX: 244, minZ: 24, maxZ: 60 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'grate',
    description: 'Maintenance rail corridor running beneath East Downtown straight into Umbrella’s NEST Sector.',
  },
  {
    id: 'umbrella_factory_yard',
    name: 'Umbrella Dead-Factory Yard',
    subtitle: 'Industrial Sector · 1F',
    floor: '1F',
    building: 'nest',
    bounds: { minX: 136, maxX: 178, minZ: -10, maxZ: 26 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description: 'Rusting chemical refinery courtyard east of St. Jude Hospital leading into Umbrella’s Assembly Plant.',
  },
  {
    id: 'umbrella_assembly_hall',
    name: 'Umbrella Bio-Assembly Plant',
    subtitle: 'Refinery Core · 1F',
    floor: '1F',
    building: 'nest',
    bounds: { minX: 136, maxX: 184, minZ: -40, maxZ: -10 },
    floorY: 0,
    ceilY: 5.0,
    floorStyle: 'grate',
    description: 'Steel gantry warehouse linking the Cryo-Annex west to the NEST Freight Lift east.',
  },
  {
    id: 'nest_freight_lift',
    name: 'NEST Surface Freight Airlock',
    subtitle: 'Cargo Descent · 1F',
    floor: '1F',
    building: 'nest',
    bounds: { minX: 184, maxX: 214, minZ: -40, maxZ: 24 },
    floorY: 0,
    ceilY: 4.8,
    floorStyle: 'grate',
    description: 'Massive pressurized cargo bay with a heavy steel ramp descending directly into NEST Sub-Level B1.',
  },
  {
    id: 'nest_west_biolab_b1',
    name: 'NEST West Quarantine Lab',
    subtitle: 'Safe Room · B1',
    floor: 'B1',
    building: 'nest',
    bounds: { minX: 136, maxX: 184, minZ: -40, maxZ: -10 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'tile',
    isSafeRoom: true,
    description: 'Clean-room laboratory deep underground where rogue scientist Dr. Klein trades high-grade munitions.',
  },
  {
    id: 'nest_east_core_b1',
    name: 'NEST Cryo-Specimen Hall',
    subtitle: 'Sub-Level · B1',
    floor: 'B1',
    building: 'nest',
    bounds: { minX: 184, maxX: 216, minZ: -40, maxZ: 24 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'grate',
    description: 'Glass bio-containment gallery glowing cold blue, with an access ramp plunging to Sub-Level B2.',
  },
  {
    id: 'nest_subzero_b2',
    name: 'NEST Omega Reactor Abyss',
    subtitle: 'Deepest Core · B2',
    floor: 'B2',
    building: 'nest',
    bounds: { minX: 184, maxX: 244, minZ: -40, maxZ: 24 },
    floorY: -8.0,
    ceilY: -4.2,
    floorStyle: 'grate',
    description: 'Deepest Umbrella geothermal vault where Omega Birkin G-4 guards the Master Evacuation Cipher.',
  },

  // ==================== SOUTH EXPANSION: FROZEN MARSH, WINTER CARNIVAL, FISHING VILLAGE & LIGHTHOUSE ====================
  {
    id: 'marsh_north_boardwalk',
    name: 'Misty Marsh Boardwalk',
    subtitle: 'South Bog · 1F',
    floor: '1F',
    building: 'carnival',
    bounds: { minX: 66, maxX: 96, minZ: 108, maxZ: 136 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'wood',
    isOutdoor: true,
    description: 'Creaking plank walkways hovering over frozen reeds south of Village Parish Yard.',
  },
  {
    id: 'swamp_shack_safe',
    name: "Ferryman's Marsh Cabin",
    subtitle: 'Safe Room · 1F',
    floor: '1F',
    building: 'carnival',
    bounds: { minX: 44, maxX: 66, minZ: 114, maxZ: 136 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'wood',
    isSafeRoom: true,
    description: 'Lantern-lit stilt shack between the Marsh and Carnival where Ferryman Silas and Boatwright Mae rest.',
  },
  {
    id: 'carnival_midway',
    name: 'Abandoned Winter Carnival',
    subtitle: 'Fairgrounds · 1F',
    floor: '1F',
    building: 'carnival',
    bounds: { minX: 6, maxX: 44, minZ: 114, maxZ: 148 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'asphalt',
    isOutdoor: true,
    description: 'Shattered ticket booths and rusting lantern poles flickering across an eerie snowed-in midway.',
  },
  {
    id: 'carnival_funhouse',
    name: 'Hall of Pale Mirrors',
    subtitle: 'Funhouse · 1F',
    floor: '1F',
    building: 'carnival',
    bounds: { minX: -28, maxX: 6, minZ: 114, maxZ: 148 },
    floorY: 0,
    ceilY: 4.4,
    floorStyle: 'wood',
    description: 'Twisted timber attraction patrolled by the Carnival Puppeteer guarding heavy fairground caches.',
  },
  {
    id: 'carnival_bigtop',
    name: 'Collapsed Circus Big-Top',
    subtitle: 'South Tent · 1F',
    floor: '1F',
    building: 'carnival',
    bounds: { minX: -28, maxX: 14, minZ: 148, maxZ: 178 },
    floorY: 0,
    ceilY: 5.5,
    floorStyle: 'garden',
    description: 'Torn canvas ring drenched in frost and red emergency flares, swarming with mutated brutes.',
  },
  {
    id: 'frozen_marsh_causeway',
    name: 'South Fog Causeway',
    subtitle: 'Coastal Road · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 44, maxX: 96, minZ: 136, maxZ: 168 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'stone',
    isOutdoor: true,
    description: 'Frost-cracked stone causeway linking the Carnival, Fish Cannery, and Lighthouse Cape.',
  },
  {
    id: 'fishing_village_pier',
    name: 'Icebound Fishing Pier',
    subtitle: 'South Harbor · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 96, maxX: 136, minZ: 108, maxZ: 138 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'wood',
    isOutdoor: true,
    description: 'Abandoned trawler docks packed with iced fish crates linking the Marsh to the Coastal Cannery.',
  },
  {
    id: 'boater_tavern',
    name: 'Dead-Tide Saloon',
    subtitle: 'Harbor Connector · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 120, maxX: 148, minZ: 88, maxZ: 108 },
    floorY: 0,
    ceilY: 4.0,
    floorStyle: 'wood',
    description: 'Waterfront seamen tavern connecting East Fishing Pier directly north-east into Kendo Custom Firearms.',
  },
  {
    id: 'cannery_warehouse',
    name: 'Ashwood Fish Cannery',
    subtitle: 'Processing Plant · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 96, maxX: 136, minZ: 138, maxZ: 168 },
    floorY: 0,
    ceilY: 4.6,
    floorStyle: 'grate',
    description: 'Rusting coastal cannery housing a conveyor lock and smugglers’ stairs down into Smuggler Cove B1.',
  },
  {
    id: 'smuggler_cove_b1',
    name: 'Frozen Smuggler Cove',
    subtitle: 'Sea Cavern · B1',
    floor: 'B1',
    building: 'lighthouse',
    bounds: { minX: 96, maxX: 136, minZ: 138, maxZ: 168 },
    floorY: -4.0,
    ceilY: -0.2,
    floorStyle: 'stone',
    description: 'Sub-sea grotto beneath the cannery where Diver Elena hides from the Deep Lurker Matriarch.',
  },
  {
    id: 'lighthouse_cape',
    name: 'Ashwood Point Cape',
    subtitle: 'Sea Cliffs · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 44, maxX: 96, minZ: 168, maxZ: 204 },
    floorY: 0,
    ceilY: 9.0,
    floorStyle: 'garden',
    isOutdoor: true,
    description: 'Wind-lashed winter peninsula jutting over icy surf toward the Stone Lighthouse.',
  },
  {
    id: 'lighthouse_1f_base',
    name: 'Stone Lighthouse Rotunda',
    subtitle: 'Lighthouse Base · 1F',
    floor: '1F',
    building: 'lighthouse',
    bounds: { minX: 14, maxX: 38, minZ: 168, maxZ: 204 },
    floorY: 0,
    ceilY: 4.2,
    floorStyle: 'castle',
    description: 'Massive granite lighthouse base housing keeper lockers and an ascending stone stairwell.',
  },
  {
    id: 'lighthouse_2f_keepers',
    name: "Keeper's Quarters",
    subtitle: 'Lighthouse · 2F',
    floor: '2F',
    building: 'lighthouse',
    bounds: { minX: 14, maxX: 38, minZ: 168, maxZ: 204 },
    floorY: 4.2,
    ceilY: 8.4,
    floorStyle: 'wood',
    description: 'Curved maritime bunkroom warmed by rusted oil stoves overlooking the jagged cape.',
  },
  {
    id: 'lighthouse_3f_beacon',
    name: 'Lighthouse Fresnel Beacon',
    subtitle: 'Lantern Dome · 3F',
    floor: '3F',
    building: 'lighthouse',
    bounds: { minX: 14, maxX: 38, minZ: 168, maxZ: 204 },
    floorY: 8.4,
    ceilY: 13.0,
    floorStyle: 'grate',
    description: 'Top glass lantern platform where the Apex Warden guards the U.B.C.S. Override Code.',
  },
];

export const EXPANSION_DOORS: DoorDef[] = [
  // West Alpine Dam
  { id: 'door_gorge_ranger', label: 'Ranger Outpost Cabin Door', floor: '1F', x: -94, z: 34, y: 0, axis: 'z', width: 2.2, roomA: 'dam_access_gorge', roomB: 'ranger_post' },
  { id: 'door_ranger_sawmill', label: 'Timber Mill Side Door', floor: '1F', x: -105, z: 22, y: 0, axis: 'x', width: 2.2, roomA: 'ranger_post', roomB: 'sawmill_interior' },
  { id: 'door_yard_sawmill', label: 'Sawmill Loading Doors', floor: '1F', x: -94, z: 11, y: 0, axis: 'z', width: 2.4, roomA: 'logging_sawmill_yard', roomB: 'sawmill_interior' },
  { id: 'door_ranger_cable', label: 'Cable-Car Terminal Gate', floor: '1F', x: -116, z: 34, y: 0, axis: 'z', width: 2.4, roomA: 'ranger_post', roomB: 'alpine_cable_base' },
  { id: 'door_cable_bunker', label: 'Avalanche Bunker Hatch', floor: '1F', x: -129, z: 44, y: 0, axis: 'x', width: 2.2, roomA: 'alpine_cable_base', roomB: 'alpine_bunker_cache' },
  { id: 'door_cable_observatory', label: 'Observatory Gondola Airlock', floor: '2F', x: -129, z: 22, y: 4.2, axis: 'x', width: 2.4, roomA: 'alpine_cable_upper', roomB: 'summit_observatory', requiredKey: 'cable_car_token' },
  { id: 'door_dam_control', label: 'Hydro-Dam Control Blast Door', floor: '1F', x: -85, z: -38, y: 0, axis: 'x', width: 2.4, roomA: 'hydro_dam_wall', roomB: 'dam_control_room', requiredKey: 'dam_keycard' },
  { id: 'door_dam_cave', label: 'Spillway Ice Cavern Gate', floor: '1F', x: -102, z: -25, y: 0, axis: 'z', width: 2.4, roomA: 'hydro_dam_wall', roomB: 'frozen_waterfall_cave' },

  // North Monastery & Catacombs
  { id: 'door_castle_north_gate', label: 'Castle North Causeway Gate', floor: '1F', x: 36, z: -74, y: 0, axis: 'x', width: 2.4, roomA: 'castle_1f_dining', roomB: 'castle_north_causeway', requiredKey: 'catacomb_key' },
  { id: 'door_causeway_greenhouse', label: 'North Conservatory Glass Door', floor: '1F', x: 16, z: -90, y: 0, axis: 'z', width: 2.4, roomA: 'castle_north_causeway', roomB: 'spencer_greenhouse_north' },
  { id: 'door_greenhouse_apothecary', label: 'Herbalist Atelier Door', floor: '1F', x: -20, z: -92, y: 0, axis: 'z', width: 2.2, roomA: 'spencer_greenhouse_north', roomB: 'herbal_apothecary_lab' },
  { id: 'door_cloister_gatehouse', label: 'Prior Gatehouse Safe Door', floor: '1F', x: 16, z: -109, y: 0, axis: 'z', width: 2.2, roomA: 'monastery_courtyard', roomB: 'monastery_gatehouse' },
  { id: 'door_cloister_nave', label: 'Gothic Basilica Grand Doors', floor: '1F', x: 36, z: -120, y: 0, axis: 'x', width: 2.6, roomA: 'monastery_courtyard', roomB: 'monastery_nave' },
  { id: 'door_bell_scriptorium', label: 'Choir Scriptorium Oak Door', floor: '2F', x: 16, z: -132, y: 4.4, axis: 'z', width: 2.2, roomA: 'monastery_bell_2f', roomB: 'monastery_scriptorium_2f' },
  { id: 'door_crypt_catacomb', label: 'Crypt Iron Portcullis', floor: 'B1', x: 56, z: -132, y: -4.0, axis: 'z', width: 2.4, roomA: 'monastery_crypt_b1', roomB: 'catacomb_west_b1', requiredKey: 'monastery_crest' },
  { id: 'door_cemetery_mausoleum', label: 'Ice Mausoleum Brass Door', floor: '1F', x: 72, z: -108, y: 0, axis: 'x', width: 2.4, roomA: 'glacial_cemetery_north', roomB: 'ice_mausoleum', requiredKey: 'monastery_crest' },

  // East Downtown, Clocktower, Metro, Factory & Deep NEST
  { id: 'door_downtown_ubcs', label: 'U.B.C.S. Armory Blast Door', floor: '1F', x: 163, z: 60, y: 0, axis: 'x', width: 2.4, roomA: 'downtown_boulevard', roomB: 'ubcs_depot', requiredKey: 'ubcs_override' },
  { id: 'door_ubcs_pharmacy', label: 'Stag-Bear Pharmacy Door', floor: '1F', x: 176, z: 46, y: 0, axis: 'z', width: 2.2, roomA: 'ubcs_depot', roomB: 'raccoon_pharmacy_east' },
  { id: 'door_downtown_kendo', label: 'Kendo Gun Shop Entrance', floor: '1F', x: 163, z: 92, y: 0, axis: 'x', width: 2.4, roomA: 'downtown_boulevard', roomB: 'kendo_gunshop' },
  { id: 'door_kendo_boater', label: 'Back-Alley Tavern Door', floor: '1F', x: 148, z: 100, y: 0, axis: 'z', width: 2.2, roomA: 'kendo_gunshop', roomB: 'boater_tavern' },
  { id: 'door_plaza_clocktower', label: 'St. Michael Clocktower Doors', floor: '1F', x: 216, z: 76, y: 0, axis: 'z', width: 2.6, roomA: 'clocktower_plaza', roomB: 'clocktower_1f_foyer' },
  { id: 'door_clocktower_2f', label: 'Clocktower 2F Pendulum Door', floor: '2F', x: 238, z: 64, y: 4.2, axis: 'z', width: 2.2, roomA: 'clocktower_2f_gearroom', roomB: 'clocktower_1f_foyer', requiredKey: 'clocktower_gear' },
  { id: 'door_clocktower_3f', label: 'Clocktower 3F Belfry Door', floor: '3F', x: 238, z: 88, y: 8.4, axis: 'z', width: 2.2, roomA: 'clocktower_3f_belfry', roomB: 'clocktower_1f_foyer' },
  { id: 'door_plaza_subway', label: 'Raccoon Metro Entrance', floor: '1F', x: 196, z: 92, y: 0, axis: 'x', width: 2.6, roomA: 'clocktower_plaza', roomB: 'subway_entrance', requiredKey: 'metro_pass' },
  { id: 'door_subway_tunnel_b1', label: 'Metro East Maintenance Bulkhead', floor: 'B1', x: 208, z: 60, y: -4.0, axis: 'x', width: 2.4, roomA: 'subway_concourse_b1', roomB: 'subway_tunnel_east_b1' },
  { id: 'door_tunnel_nest_b1', label: 'NEST Sub-Tunnel Security Gate', floor: 'B1', x: 208, z: 24, y: -4.0, axis: 'x', width: 2.4, roomA: 'subway_tunnel_east_b1', roomB: 'nest_east_core_b1', requiredKey: 'nest_level1' },
  { id: 'door_annex_factory', label: 'Umbrella Factory Heavy Hatch', floor: '1F', x: 136, z: -21, y: 0, axis: 'z', width: 2.4, roomA: 'umbrella_bunker_annex', roomB: 'umbrella_assembly_hall', requiredKey: 'nest_level1' },
  { id: 'door_factory_yard_hall', label: 'Dead-Factory Loading Bay', floor: '1F', x: 158, z: -10, y: 0, axis: 'x', width: 2.6, roomA: 'umbrella_factory_yard', roomB: 'umbrella_assembly_hall', requiredKey: 'nest_level1' },
  { id: 'door_assembly_freight', label: 'NEST Freight Airlock', floor: '1F', x: 184, z: -25, y: 0, axis: 'z', width: 2.6, roomA: 'umbrella_assembly_hall', roomB: 'nest_freight_lift' },
  { id: 'door_nest_east_west_b1', label: 'NEST Quarantine Safe Door', floor: 'B1', x: 184, z: -25, y: -4.0, axis: 'z', width: 2.4, roomA: 'nest_east_core_b1', roomB: 'nest_west_biolab_b1' },
  { id: 'door_nest_b2_omega', label: 'NEST Omega Core Blast Lock', floor: 'B2', x: 216, z: -10, y: -8.0, axis: 'z', width: 2.6, roomA: 'nest_subzero_b2', roomB: 'nest_east_core_b1', requiredKey: 'nest_omega_key' },

  // South Marsh, Carnival, Fishing Village & Lighthouse
  { id: 'door_marsh_shack', label: "Ferryman's Cabin Door", floor: '1F', x: 66, z: 125, y: 0, axis: 'z', width: 2.2, roomA: 'marsh_north_boardwalk', roomB: 'swamp_shack_safe' },
  { id: 'door_carnival_funhouse', label: 'Hall of Mirrors Turnstile', floor: '1F', x: 6, z: 131, y: 0, axis: 'z', width: 2.4, roomA: 'carnival_midway', roomB: 'carnival_funhouse', requiredKey: 'carnival_ticket' },
  { id: 'door_funhouse_bigtop', label: 'Big-Top Canvas Exit', floor: '1F', x: -10, z: 148, y: 0, axis: 'x', width: 2.6, roomA: 'carnival_funhouse', roomB: 'carnival_bigtop' },
  { id: 'door_pier_tavern', label: 'Dead-Tide Saloon Door', floor: '1F', x: 128, z: 108, y: 0, axis: 'x', width: 2.2, roomA: 'fishing_village_pier', roomB: 'boater_tavern' },
  { id: 'door_pier_cannery', label: 'Fish Cannery Loading Gate', floor: '1F', x: 116, z: 138, y: 0, axis: 'x', width: 2.6, roomA: 'fishing_village_pier', roomB: 'cannery_warehouse' },
  { id: 'door_causeway_cannery', label: 'Cannery West Hatch', floor: '1F', x: 96, z: 152, y: 0, axis: 'z', width: 2.4, roomA: 'frozen_marsh_causeway', roomB: 'cannery_warehouse' },
  { id: 'door_cape_lighthouse', label: 'Lighthouse Brass Doors', floor: '1F', x: 44, z: 170.5, y: 0, axis: 'z', width: 2.4, roomA: 'lighthouse_cape', roomB: 'lighthouse_1f_base', requiredKey: 'lighthouse_key' },
  { id: 'door_lighthouse_2f', label: 'Lighthouse 2F Quarters Door', floor: '2F', x: 38, z: 200, y: 4.2, axis: 'z', width: 2.2, roomA: 'lighthouse_2f_keepers', roomB: 'lighthouse_1f_base' },
  { id: 'door_lighthouse_3f', label: 'Lighthouse 3F Beacon Door', floor: '3F', x: 38, z: 172, y: 8.4, axis: 'z', width: 2.2, roomA: 'lighthouse_3f_beacon', roomB: 'lighthouse_1f_base' },
];

export const EXPANSION_PUZZLES: PuzzleStationDef[] = [
  { id: 'sawmill_switch_puzzle', roomId: 'sawmill_interior', floor: '1F', name: 'Sawmill Breaker Bus', prompt: '[E] Align Timber Mill Circuit Bus', x: -112.5, z: 10.0, y: 0, rewardKey: 'dam_keycard' },
  { id: 'dam_turbine_puzzle', roomId: 'dam_control_room', floor: '1F', name: 'Hydro-Dam Spillway Dial', prompt: '[E] Calibrate Dam Turbine Valves', x: -85.0, z: -57.2, y: 0 },
  { id: 'observatory_star_puzzle', roomId: 'summit_observatory', floor: '2F', name: 'Astronomical Astrolabe', prompt: '[E] Align Observatory Star Chart', x: -138.0, z: 6.0, y: 4.2 },
  { id: 'greenhouse_mist_puzzle', roomId: 'spencer_greenhouse_north', floor: '1F', name: 'Botanical Antiviral Mixer', prompt: '[E] Mix Greenhouse Mist Valves', x: -2.0, z: -95.0, y: 0 },
  { id: 'monastery_organ_puzzle', roomId: 'monastery_nave', floor: '1F', name: 'Basilica Pipe Organ', prompt: '[E] Play Sacred Organ Stops', x: 36.0, z: -140.5, y: 0, rewardKey: 'monastery_crest' },
  { id: 'mausoleum_coffin_puzzle', roomId: 'ice_mausoleum', floor: '1F', name: 'Noble Coffin Cipher', prompt: '[E] Rotate Tomb Crest Seals', x: 72.0, z: -140.5, y: 0 },
  { id: 'ossuary_skull_puzzle', roomId: 'catacomb_ossuary_b2', floor: 'B2', name: 'Deep Ossuary Skull Altar', prompt: '[E] Set Bone Chalice Offerings', x: 64.0, z: -126.0, y: -8.0 },
  { id: 'carnival_ticket_puzzle', roomId: 'carnival_midway', floor: '1F', name: 'Carnival Token Machine', prompt: '[E] Decode Fairground Ticket Wheel', x: 25.0, z: 132.0, y: 0, rewardKey: 'carnival_ticket' },
  { id: 'funhouse_mirror_puzzle', roomId: 'carnival_funhouse', floor: '1F', name: 'Mirror Maze Kaleidoscope', prompt: '[E] Align Hall of Mirrors Prisms', x: -12.0, z: 122.0, y: 0 },
  { id: 'cannery_conveyor_puzzle', roomId: 'cannery_warehouse', floor: '1F', name: 'Cannery Conveyor Lock', prompt: '[E] Set Cannery Packing Gears', x: 108.0, z: 156.0, y: 0, rewardKey: 'lighthouse_key' },
  { id: 'lighthouse_prism_puzzle', roomId: 'lighthouse_2f_keepers', floor: '2F', name: "Keeper's Logbook Strongbox", prompt: '[E] Unlock Keeper Safe Lock', x: 24.0, z: 186.0, y: 4.2 },
  { id: 'kendo_safe_puzzle', roomId: 'kendo_gunshop', floor: '1F', name: "Kendo's Custom Gun Locker", prompt: '[E] Crack Kendo Gun Vault Dial', x: 163.0, z: 111.0, y: 0 },
  { id: 'clocktower_gear_puzzle', roomId: 'clocktower_1f_foyer', floor: '1F', name: 'St. Michael Gear Plinth', prompt: '[E] Socket Clocktower Cogwheels', x: 226.0, z: 76.0, y: 0, rewardKey: 'clocktower_gear' },
  { id: 'subway_breaker_puzzle', roomId: 'subway_concourse_b1', floor: 'B1', name: 'Metro Rail Power Box', prompt: '[E] Restore Subway Rail Switches', x: 186.0, z: 76.0, y: -4.0 },
  { id: 'nest_sequencer_puzzle', roomId: 'nest_west_biolab_b1', floor: 'B1', name: 'NEST Gene Decoder', prompt: '[E] Sequence G-Virus Sample', x: 158.0, z: -36.5, y: -4.0, rewardKey: 'nest_omega_key' },
  { id: 'nest_omega_cipher_puzzle', roomId: 'nest_subzero_b2', floor: 'B2', name: 'NEST Evac Master Terminal', prompt: '[E] Authorize Master Evacuation Cipher', x: 228.0, z: -24.0, y: -8.0, rewardKey: 'master_evac_cipher' },
];

export const EXPANSION_CONTAINERS: ContainerDef[] = [
  { id: 'cont_exp_ranger_1', roomId: 'ranger_post', floor: '1F', kind: 'cupboard', label: 'Ranger Oak Locker', x: -113.0, z: 24.0, rotY: 0 },
  { id: 'cont_exp_sawmill_1', roomId: 'sawmill_interior', floor: '1F', kind: 'drawer_chest', label: 'Foreman Tool Chest', x: -97.0, z: 3.0, rotY: -Math.PI / 2 },
  { id: 'cont_exp_dam_ctrl_1', roomId: 'dam_control_room', floor: '1F', kind: 'cupboard', label: 'Hydro Equipment Closet', x: -99.0, z: -41.0, rotY: Math.PI / 2 },
  { id: 'cont_exp_obs_1', roomId: 'summit_observatory', floor: '2F', kind: 'drawer_chest', label: 'Astronomer Cabinet', x: -120.0, z: -6.0, rotY: 0 },
  { id: 'cont_exp_mono_gate_1', roomId: 'monastery_gatehouse', floor: '1F', kind: 'cupboard', label: 'Prior Wardrobe', x: -8.5, z: -101.0, rotY: Math.PI },
  { id: 'cont_exp_script_1', roomId: 'monastery_scriptorium_2f', floor: '2F', kind: 'drawer_chest', label: 'Manuscript Chest', x: -8.0, z: -140.0, rotY: 0 },
  { id: 'cont_exp_ossuary_1', roomId: 'catacomb_ossuary_b2', floor: 'B2', kind: 'cupboard', label: 'Gilded Reliquary Case', x: 60.0, z: -140.0, rotY: 0 },
  { id: 'cont_exp_ubcs_1', roomId: 'ubcs_depot', floor: '1F', kind: 'cupboard', label: 'U.B.C.S. Kit Locker', x: 153.0, z: 35.0, rotY: 0 },
  { id: 'cont_exp_pharm_1', roomId: 'raccoon_pharmacy_east', floor: '1F', kind: 'drawer_chest', label: 'Dispensary Drawer', x: 198.0, z: 35.0, rotY: 0 },
  { id: 'cont_exp_clock2_1', roomId: 'clocktower_2f_gearroom', floor: '2F', kind: 'cupboard', label: 'Horologist Locker', x: 219.0, z: 88.0, rotY: Math.PI / 2 },
  { id: 'cont_exp_nest_lab_1', roomId: 'nest_west_biolab_b1', floor: 'B1', kind: 'cupboard', label: 'Cryo Reagent Locker', x: 140.0, z: -13.5, rotY: Math.PI },
  { id: 'cont_exp_marsh_1', roomId: 'swamp_shack_safe', floor: '1F', kind: 'drawer_chest', label: 'Smuggler Footlocker', x: 47.0, z: 117.0, rotY: 0 },
  { id: 'cont_exp_cannery_1', roomId: 'cannery_warehouse', floor: '1F', kind: 'cupboard', label: 'Cannery Supply Cabinet', x: 100.0, z: 141.0, rotY: 0 },
  { id: 'cont_exp_light2_1', roomId: 'lighthouse_2f_keepers', floor: '2F', kind: 'drawer_chest', label: 'Sea Chest', x: 17.5, z: 172.0, rotY: 0 },
];

export const EXPANSION_MERCHANTS: MerchantDef[] = [
  {
    id: 'merch_ranger',
    name: 'Ranger Garrett',
    subtitle: 'Alpine Supply Post',
    roomId: 'ranger_post',
    floor: '1F',
    x: -102.0,
    z: 36.0,
    rotY: -Math.PI / 2,
    greeting: '"Cold night up by the spillway, friend. Grab warm shells before heading down into Dam B1."',
  },
  {
    id: 'merch_ubcs',
    name: 'Quartermaster Nikolai',
    subtitle: 'U.B.C.S. Armory Depot',
    roomId: 'ubcs_depot',
    floor: '1F',
    x: 168.0,
    z: 40.0,
    rotY: 0,
    greeting: '"Raccoon Downtown is crawling with Nemesis scouts. Cash on the table, firepower in your hands."',
  },
  {
    id: 'merch_nest',
    name: 'Dr. Heinrich Klein',
    subtitle: 'NEST Bio-Exchange',
    roomId: 'nest_west_biolab_b1',
    floor: 'B1',
    x: 146.0,
    z: -24.0,
    rotY: Math.PI / 2,
    greeting: '"If you intend to step into Sub-Level B2 against Birkin G-4, you will want every Magnum round I carry."',
  },
  {
    id: 'merch_marsh',
    name: 'Ferryman Silas',
    subtitle: 'Marsh Safe Cabin',
    roomId: 'swamp_shack_safe',
    floor: '1F',
    x: 54.0,
    z: 124.0,
    rotY: Math.PI / 2,
    greeting: '"The Carnival and Lighthouse cape swallowed three boats already. Arm yourself proper."',
  },
];

export const EXPANSION_SURVIVORS: SurvivorDef[] = [
  {
    id: 'surv_henrik',
    name: 'Dr. Henrik Vance',
    role: 'Observatory Astronomer',
    appearance: 'engineer',
    roomId: 'alpine_cable_upper',
    floor: '2F',
    x: -124.0,
    z: 32.0,
    rotY: -Math.PI / 2,
    greeting: 'Dr. Vance clutches a brass telescope lens beneath the frozen tramway.',
    lines: [
      '"That Frost Colossus smashed half the observatory dome while I fled down the gondola stairs."',
      '"It swallowed or guarded the Ancient North Catacomb Key. Take my spare magnum rounds and med spray."',
    ],
    rewardLabel: '+45 Lei · 3x .357 Magnum · 1x First Aid Spray',
    reward: { lei: 45, magnum: 3, sprays: 1 },
    postGiftLine: '"Align the astrolabe inside the dome once the Colossus falls."',
  },
  {
    id: 'surv_agatha',
    name: 'Herbalist Agatha Reed',
    role: 'Botanical Apothecary',
    appearance: 'nurse',
    roomId: 'herbal_apothecary_lab',
    floor: '1F',
    x: -33.0,
    z: -92.0,
    rotY: Math.PI / 2,
    greeting: 'Agatha grinds green herbs beneath a frosted glass skylight.',
    lines: [
      '"Mother Miranda’s spores crept even into the Spencer Conservatory next door."',
      '"Take these cultivated Green Herbs and flame bottles—burn the crimson stalkers before they close in."',
    ],
    rewardLabel: '+35 Lei · 2x Green Herbs · 2x Molotovs',
    reward: { lei: 35, herbs: 2, molotovs: 2 },
    postGiftLine: '"Stay steady. Combine herbs whenever your vitality runs thin."',
  },
  {
    id: 'surv_prior_tomas',
    name: 'Father Tomas Varga',
    role: 'Monastery Archivist',
    appearance: 'priest',
    roomId: 'monastery_gatehouse',
    floor: '1F',
    x: 0.0,
    z: -109.0,
    rotY: Math.PI / 2,
    greeting: 'Father Tomas warms his hands by a wrought-iron brazier.',
    lines: [
      '"The Pipe Organ in the Basilica plays the hymn of the Crest—SOL, DO, RE opens the crypt below."',
      '"Take these shotgun shells and Lei. Beyond the Catacomb Inquisitor lies a pass to the Raccoon Metro."',
    ],
    rewardLabel: '+50 Lei · 5x 12G Shells · 1x Green Herb',
    reward: { lei: 50, shells: 5, herbs: 1 },
    postGiftLine: '"Do not linger in B2 Ossuary without light and heavy shot."',
  },
  {
    id: 'surv_mikhail',
    name: 'Cpl. Mikhail Kovacs',
    role: 'U.B.C.S. Platoon Bravo',
    appearance: 'soldier',
    roomId: 'ubcs_depot',
    floor: '1F',
    x: 158.0,
    z: 48.0,
    rotY: 0,
    greeting: 'Corporal Mikhail leans against sandbags bandaging his shoulder.',
    lines: [
      '"Nemesis ambushed our squad on Downtown Boulevard and chased half of us into St. Michael Clocktower."',
      '"Take our platoon’s spare 7.62mm sniper rounds and frag grenades—put that thing down for good."',
    ],
    rewardLabel: '+60 Lei · 4x 7.62mm Sniper · 1x Frag Grenade',
    reward: { lei: 60, sniper: 4, grenades: 1 },
    postGiftLine: '"Look for Kendo’s Gun Shop south of Downtown for extra firepower."',
  },
  {
    id: 'surv_mae',
    name: 'Boatwright Mae Holt',
    role: 'Marsh Skiff Mechanic',
    appearance: 'waitress',
    roomId: 'swamp_shack_safe',
    floor: '1F',
    x: 58.0,
    z: 129.0,
    rotY: -Math.PI / 2,
    greeting: 'Mae watches the foggy marsh windows through oiled binoculars.',
    lines: [
      '"The Carnival Puppeteer barricaded the Hall of Mirrors west of here, while something huge nests beneath the Cannery."',
      '"Take these 9mm rounds and medical spray before you brave the boardwalk."',
    ],
    rewardLabel: '+40 Lei · 10x 9mm Rounds · 1x First Aid Spray',
    reward: { lei: 40, ammo9mm: 10, sprays: 1 },
    postGiftLine: '"If you reach the Lighthouse Beacon, look for the U.B.C.S. Override Code."',
  },
  {
    id: 'surv_elena',
    name: 'Diver Elena Mercer',
    role: 'Salvage Specialist',
    appearance: 'smuggler',
    roomId: 'smuggler_cove_b1',
    floor: 'B1',
    x: 102.0,
    z: 162.0,
    rotY: Math.PI / 4,
    greeting: 'Elena crouches behind frozen smuggling crates at the edge of the dark cove.',
    lines: [
      '"My dive crew found Umbrella crates washed up from the quarry drainage pipe—right before that Matriarch surfaced."',
      '"Take these magnum and shotgun shells. Clear her out and search the Lighthouse Cape!"',
    ],
    rewardLabel: '+55 Lei · 4x .357 Magnum · 4x 12G Shells',
    reward: { lei: 55, magnum: 4, shells: 4 },
    postGiftLine: '"Keep your flashlight on down here—the shadows hide spitters."',
  },
];

export const EXPANSION_ITEMS: ItemDef[] = [
  // Progression Key Items & Notes
  {
    id: 'exp_item_cable_token',
    roomId: 'dam_turbine_b1',
    floor: 'B1',
    type: 'key',
    keyId: 'cable_car_token',
    name: 'Alpine Cable-Car Token',
    description: 'Heavy brass gondola token guarded by the Hydro-Mutant Gorgon. Opens the Cliffside Observatory Airlock.',
    x: -85.0,
    z: -52.0,
    tableHeight: 0.9,
    guardedByBossId: 'boss_dam_gorgon',
  },
  {
    id: 'exp_item_catacomb_key',
    roomId: 'summit_observatory',
    floor: '2F',
    type: 'key',
    keyId: 'catacomb_key',
    name: 'Ancient North Catacomb Key',
    description: 'Iron cross-bow key claimed from the Frost Colossus. Unlocks Castle North Causeway Gate.',
    x: -129.0,
    z: 4.0,
    tableHeight: 0.9,
    guardedByBossId: 'boss_frost_colossus',
  },
  {
    id: 'exp_item_metro_pass',
    roomId: 'catacomb_west_b1',
    floor: 'B1',
    type: 'key',
    keyId: 'metro_pass',
    name: 'Raccoon Metro Master Pass',
    description: 'Magnetic transit pass dropped by the Ashwood Inquisitor. Unlocks Raccoon Metro Concourse.',
    x: 72.0,
    z: -126.0,
    tableHeight: 0.9,
    guardedByBossId: 'boss_catacomb_inquisitor',
  },
  {
    id: 'exp_item_ubcs_override',
    roomId: 'lighthouse_3f_beacon',
    floor: '3F',
    type: 'key',
    keyId: 'ubcs_override',
    name: 'U.B.C.S. Depot Override Key',
    description: 'Encrypted military passcard guarded by the Lighthouse Warden Apex. Unlocks U.B.C.S. Command Depot.',
    x: 24.0,
    z: 186.0,
    tableHeight: 0.9,
    guardedByBossId: 'boss_lighthouse_warden',
  },
  {
    id: 'exp_item_nest_level1',
    roomId: 'clocktower_3f_belfry',
    floor: '3F',
    type: 'key',
    keyId: 'nest_level1',
    name: 'NEST Level-1 Security Card',
    description: 'Umbrella Level-1 keycard pried from Nemesis Stage 2 atop St. Michael Belfry.',
    x: 226.0,
    z: 76.0,
    tableHeight: 0.9,
    guardedByBossId: 'boss_nemesis_belfry',
  },

  // Lore & Puzzle Clue Notes
  {
    id: 'exp_note_sawmill',
    roomId: 'ranger_post',
    floor: '1F',
    type: 'note',
    name: 'Ranger Timber Log',
    description: 'Clipboard detailing sawmill bus voltages.',
    x: -108.0,
    z: 27.0,
    tableHeight: 0.85,
    noteTitle: 'RANGER STATION LOG · DAM PROTOCOL',
    noteBody: [
      'Hydro-Dam Keycard was left inside the Abandoned Timber Mill north of here.',
      'Sawmill Breaker Bus Sequence: 30A · ON · B4.',
      'Dam Control Room Spillway Valves: RED-4 · OPEN · 60 PSI.',
    ],
  },
  {
    id: 'exp_note_observatory',
    roomId: 'alpine_cable_upper',
    floor: '2F',
    type: 'note',
    name: 'Astrolabe Star Chart',
    description: 'Star alignment chart pinned above the gondola rail.',
    x: -131.0,
    z: 26.0,
    tableHeight: 0.85,
    noteTitle: 'DR. VANCE · OBSERVATORY ASTROLABE',
    noteBody: [
      'Should the main dome seal engage during emergency storms:',
      'Set Constellation Ring: ORION · VIII · NORTH.',
      'Supplies inside the dome cache include Magnum shells & First Aid Spray.',
    ],
  },
  {
    id: 'exp_note_monastery',
    roomId: 'monastery_courtyard',
    floor: '1F',
    type: 'note',
    name: 'Choir Master Parchment',
    description: 'Weathered liturgical sheet dropped near the basilica stairs.',
    x: 36.0,
    z: -108.0,
    tableHeight: 0.85,
    noteTitle: 'HYMN OF THE MONASTERY CREDO',
    noteBody: [
      'Pipe Organ Sequence inside the Basilica Nave: III · REQUIEM · G.',
      'North Greenhouse Antiviral Valve: 5 mL · GREEN · 3.',
      'Ice Mausoleum Noble Coffin Seals: CROWN · CHALICE · SWORD.',
      'B2 Deep Ossuary Bone Offerings: SKULL · GOLD · IX.',
    ],
  },
  {
    id: 'exp_note_carnival',
    roomId: 'swamp_shack_safe',
    floor: '1F',
    type: 'note',
    name: 'Fairground & Cannery Ledger',
    description: 'Water-stained notebook on Ferryman Silas’s table.',
    x: 50.0,
    z: 120.0,
    tableHeight: 0.85,
    noteTitle: 'SOUTH BOG & LIGHTHOUSE NOTES',
    noteBody: [
      'Carnival Ticket Machine Code: 07 · RED · C.',
      'Funhouse Mirror Kaleidoscope: STAR · III · SW.',
      'Cannery Conveyor Packing Lock: 4 · 2 · 6.',
      'Lighthouse Keeper Safe: SE · 14 · PEARL.',
    ],
  },
  {
    id: 'exp_note_downtown',
    roomId: 'ubcs_depot',
    floor: '1F',
    type: 'note',
    name: 'U.B.C.S. Downtown & NEST Brief',
    description: 'Encrypted Umbrella briefing folder.',
    x: 162.0,
    z: 36.0,
    tableHeight: 0.85,
    noteTitle: 'DOWNTOWN & NEST MASTER CODES',
    noteBody: [
      'Kendo Gunsmith Locker: 06 · 12 · 28.',
      'St. Michael Clocktower Gears: XI · AM · 30.',
      'Subway B1 Breaker Switches: B · 04 · GREEN.',
      'NEST B1 Gene Sequencer: G · T · C.',
      'NEST B2 Master Evac Terminal: 7 · EAGLE · IX.',
    ],
  },

  // Combat Supplies & Treasure across all 4 new regions
  { id: 'exp_ammo_saw_1', roomId: 'sawmill_interior', floor: '1F', type: 'shotgun_ammo', name: '12G Shells (×5)', description: '5x Buckshot shells.', x: -102.0, z: 6.0, amount: 5 },
  { id: 'exp_herb_gorge', roomId: 'dam_access_gorge', floor: '1F', type: 'green_herb', name: 'Green Herb', description: 'Restores +45 HP.', x: -81.0, z: 30.0 },
  { id: 'exp_ammo_dam_1', roomId: 'dam_control_room', floor: '1F', type: 'revolver_ammo', name: '.357 Magnum Rounds (×4)', description: '4x Magnum rounds.', x: -94.0, z: -50.0, amount: 4 },
  { id: 'exp_lei_cave', roomId: 'frozen_waterfall_cave', floor: '1F', type: 'lei', name: 'Frozen Expedition Pouch (120 Lei)', description: '120 Lei.', x: -120.0, z: -24.0, amount: 120 },
  { id: 'exp_sniper_bunker', roomId: 'alpine_bunker_cache', floor: '1F', type: 'sniper_ammo', name: '7.62mm Sniper Rounds (×5)', description: '5x Sniper rounds.', x: -129.0, z: 54.0, amount: 5 },
  { id: 'exp_grenade_bunker', roomId: 'alpine_bunker_cache', floor: '1F', type: 'grenade', name: 'M67 Frag Grenades (×2)', description: '2x Grenades.', x: -135.0, z: 54.0, amount: 2 },
  { id: 'exp_spray_greenhouse', roomId: 'spencer_greenhouse_north', floor: '1F', type: 'first_aid', name: 'First Aid Spray', description: 'Full heal.', x: -10.0, z: -92.0 },
  { id: 'exp_herb_apothecary', roomId: 'herbal_apothecary_lab', floor: '1F', type: 'green_herb', name: 'Green Herb', description: 'Restores +45 HP.', x: -28.0, z: -85.0 },
  { id: 'exp_molotov_bell', roomId: 'monastery_bell_2f', floor: '2F', type: 'molotov', name: 'Molotov Cocktails (×2)', description: '2x Molotovs.', x: 28.0, z: -132.0, amount: 2 },
  { id: 'exp_magnum_script', roomId: 'monastery_scriptorium_2f', floor: '2F', type: 'revolver_ammo', name: '.357 Magnum Rounds (×5)', description: '5x Magnum.', x: 2.0, z: -132.0, amount: 5 },
  { id: 'exp_lei_ossuary', roomId: 'catacomb_ossuary_b2', floor: 'B2', type: 'lei', name: 'Royal Ossuary Coffer (180 Lei)', description: '180 Lei.', x: 72.0, z: -126.0, amount: 180 },
  { id: 'exp_ammo_kendo_1', roomId: 'kendo_gunshop', floor: '1F', type: 'shotgun_ammo', name: '12G Shells (×6)', description: '6x Shells.', x: 155.0, z: 102.0, amount: 6 },
  { id: 'exp_ammo_kendo_2', roomId: 'kendo_gunshop', floor: '1F', type: 'sniper_ammo', name: '7.62mm Sniper Rounds (×5)', description: '5x Sniper.', x: 170.0, z: 102.0, amount: 5 },
  { id: 'exp_spray_pharm', roomId: 'raccoon_pharmacy_east', floor: '1F', type: 'first_aid', name: 'First Aid Spray', description: 'Full heal.', x: 188.0, z: 46.0 },
  { id: 'exp_ammo_subway', roomId: 'subway_concourse_b1', floor: 'B1', type: 'ammo', name: '9mm Tactical Rounds (×16)', description: '16x 9mm.', x: 196.0, z: 88.0, amount: 16 },
  { id: 'exp_lei_factory', roomId: 'umbrella_assembly_hall', floor: '1F', type: 'lei', name: 'Umbrella Payroll Lockbox (150 Lei)', description: '150 Lei.', x: 160.0, z: -25.0, amount: 150 },
  { id: 'exp_magnum_nest', roomId: 'nest_east_core_b1', floor: 'B1', type: 'revolver_ammo', name: '.357 Magnum Rounds (×6)', description: '6x Magnum.', x: 198.0, z: -10.0, amount: 6 },
  { id: 'exp_grenade_nest', roomId: 'nest_east_core_b1', floor: 'B1', type: 'grenade', name: 'M67 Frag Grenades (×2)', description: '2x Grenades.', x: 198.0, z: 10.0, amount: 2 },
  { id: 'exp_spray_nest', roomId: 'nest_subzero_b2', floor: 'B2', type: 'first_aid', name: 'First Aid Spray', description: 'Full heal.', x: 200.0, z: 10.0 },
  { id: 'exp_ammo_bigtop', roomId: 'carnival_bigtop', floor: '1F', type: 'shotgun_ammo', name: '12G Shells (×6)', description: '6x Shells.', x: -8.0, z: 162.0, amount: 6 },
  { id: 'exp_lei_tavern', roomId: 'boater_tavern', floor: '1F', type: 'lei', name: 'Smuggler Jar (110 Lei)', description: '110 Lei.', x: 134.0, z: 98.0, amount: 110 },
  { id: 'exp_sniper_light', roomId: 'lighthouse_3f_beacon', floor: '3F', type: 'sniper_ammo', name: '7.62mm Sniper Rounds (×5)', description: '5x Sniper.', x: 19.0, z: 196.0, amount: 5 },

  // Container Loot
  { id: 'exp_citem_ranger', roomId: 'ranger_post', floor: '1F', containerId: 'cont_exp_ranger_1', type: 'ammo', name: '9mm Rounds (×12)', description: '12x 9mm.', x: -113.0, z: 24.0, amount: 12 },
  { id: 'exp_citem_saw', roomId: 'sawmill_interior', floor: '1F', containerId: 'cont_exp_sawmill_1', type: 'lei', name: 'Sawmill Payroll (85 Lei)', description: '85 Lei.', x: -97.0, z: 3.0, amount: 85 },
  { id: 'exp_citem_dam', roomId: 'dam_control_room', floor: '1F', containerId: 'cont_exp_dam_ctrl_1', type: 'first_aid', name: 'First Aid Spray', description: 'Full heal.', x: -99.0, z: -41.0 },
  { id: 'exp_citem_obs', roomId: 'summit_observatory', floor: '2F', containerId: 'cont_exp_obs_1', type: 'sniper_ammo', name: '7.62mm Rounds (×4)', description: '4x Sniper.', x: -120.0, z: -6.0, amount: 4 },
  { id: 'exp_citem_mono', roomId: 'monastery_gatehouse', floor: '1F', containerId: 'cont_exp_mono_gate_1', type: 'green_herb', name: 'Green Herb', description: 'Restores +45 HP.', x: -8.5, z: -101.0 },
  { id: 'exp_citem_script', roomId: 'monastery_scriptorium_2f', floor: '2F', containerId: 'cont_exp_script_1', type: 'lei', name: 'Ancient Ducats (120 Lei)', description: '120 Lei.', x: -8.0, z: -140.0, amount: 120 },
  { id: 'exp_citem_oss', roomId: 'catacomb_ossuary_b2', floor: 'B2', containerId: 'cont_exp_ossuary_1', type: 'revolver_ammo', name: '.357 Magnum Rounds (×5)', description: '5x Magnum.', x: 60.0, z: -140.0, amount: 5 },
  { id: 'exp_citem_ubcs', roomId: 'ubcs_depot', floor: '1F', containerId: 'cont_exp_ubcs_1', type: 'grenade', name: 'M67 Frag Grenade', description: '1x Grenade.', x: 153.0, z: 35.0, amount: 1 },
  { id: 'exp_citem_pharm', roomId: 'raccoon_pharmacy_east', floor: '1F', containerId: 'cont_exp_pharm_1', type: 'green_herb', name: 'Green Herb', description: 'Restores +45 HP.', x: 198.0, z: 35.0 },
  { id: 'exp_citem_clock', roomId: 'clocktower_2f_gearroom', floor: '2F', containerId: 'cont_exp_clock2_1', type: 'shotgun_ammo', name: '12G Shells (×5)', description: '5x Shells.', x: 219.0, z: 88.0, amount: 5 },
  { id: 'exp_citem_nest', roomId: 'nest_west_biolab_b1', floor: 'B1', containerId: 'cont_exp_nest_lab_1', type: 'first_aid', name: 'First Aid Spray', description: 'Full heal.', x: 140.0, z: -13.5 },
  { id: 'exp_citem_marsh', roomId: 'swamp_shack_safe', floor: '1F', containerId: 'cont_exp_marsh_1', type: 'ammo', name: '9mm Rounds (×12)', description: '12x 9mm.', x: 47.0, z: 117.0, amount: 12 },
  { id: 'exp_citem_can', roomId: 'cannery_warehouse', floor: '1F', containerId: 'cont_exp_cannery_1', type: 'molotov', name: 'Molotov Cocktail', description: '1x Molotov.', x: 100.0, z: 141.0, amount: 1 },
  { id: 'exp_citem_lgt', roomId: 'lighthouse_2f_keepers', floor: '2F', containerId: 'cont_exp_light2_1', type: 'lei', name: 'Keeper Silver (95 Lei)', description: '95 Lei.', x: 17.5, z: 172.0, amount: 95 },
];

export const EXPANSION_ENEMIES: EnemyDef[] = [
  // 8 Major New Region Bosses
  { id: 'boss_dam_gorgon', roomId: 'dam_turbine_b1', floor: 'B1', kind: 'leviathan', bossName: 'HYDRO-MUTANT GORGON', x: -85.0, z: -50.0, hp: 1350, speed: 2.3, damage: 24 },
  { id: 'boss_frost_colossus', roomId: 'summit_observatory', floor: '2F', kind: 'brute', bossName: 'FROST COLOSSUS', x: -129.0, z: 8.0, hp: 1450, speed: 2.15, damage: 26 },
  { id: 'boss_cloister_exec', roomId: 'monastery_courtyard', floor: '1F', kind: 'executioner', bossName: 'CLOISTER EXECUTIONER', x: 36.0, z: -109.0, hp: 1300, speed: 2.1, damage: 24 },
  { id: 'boss_catacomb_inquisitor', roomId: 'catacomb_west_b1', floor: 'B1', kind: 'ossuary_lord', bossName: 'ASHWOOD INQUISITOR', x: 72.0, z: -124.0, hp: 1500, speed: 2.3, damage: 26 },
  { id: 'boss_carnival_puppeteer', roomId: 'carnival_funhouse', floor: '1F', kind: 'tall_lady', bossName: 'CARNIVAL PUPPETEER', x: -12.0, z: 131.0, hp: 1550, speed: 2.35, damage: 26 },
  { id: 'boss_cove_matriarch', roomId: 'smuggler_cove_b1', floor: 'B1', kind: 'matriarch', bossName: 'DEEP LURKER MATRIARCH', x: 116.0, z: 153.0, hp: 1750, speed: 2.25, damage: 28 },
  { id: 'boss_lighthouse_warden', roomId: 'lighthouse_3f_beacon', floor: '3F', kind: 'warden', bossName: 'LIGHTHOUSE WARDEN APEX', x: 26.0, z: 186.0, hp: 2100, speed: 2.25, damage: 30 },
  { id: 'boss_nemesis_belfry', roomId: 'clocktower_3f_belfry', floor: '3F', kind: 'tyrant', bossName: 'ST. MICHAEL NEMESIS', x: 226.0, z: 76.0, hp: 1950, speed: 2.45, damage: 30 },
  { id: 'boss_factory_proto', roomId: 'umbrella_assembly_hall', floor: '1F', kind: 'executioner', bossName: 'PROTOTYPE-G ARMOR', x: 162.0, z: -25.0, hp: 1800, speed: 2.2, damage: 28 },
  { id: 'boss_nest_birkin', roomId: 'nest_subzero_b2', floor: 'B2', kind: 'tyrant', bossName: 'OMEGA BIRKIN G-4', x: 214.0, z: -8.0, hp: 2400, speed: 2.5, damage: 34 },

  // Regional Infected Horde & Patrols across all 4 Regions
  { id: 'exp_e_gorge1', roomId: 'dam_access_gorge', floor: '1F', kind: 'zombie', x: -80.0, z: 35.0, hp: 145, speed: 1.85, damage: 15 },
  { id: 'exp_e_gorge2', roomId: 'dam_access_gorge', floor: '1F', kind: 'crawler', x: -88.0, z: 29.0, hp: 110, speed: 2.55, damage: 13 },
  { id: 'exp_e_saw_yard1', roomId: 'logging_sawmill_yard', floor: '1F', kind: 'crimson', x: -82.0, z: 8.0, hp: 210, speed: 2.45, damage: 18 },
  { id: 'exp_e_saw_yard2', roomId: 'logging_sawmill_yard', floor: '1F', kind: 'zombie', x: -75.0, z: -5.0, hp: 150, speed: 1.9, damage: 15 },
  { id: 'exp_e_saw1', roomId: 'sawmill_interior', floor: '1F', kind: 'brute', x: -104.0, z: 12.0, hp: 310, speed: 1.75, damage: 22 },
  { id: 'exp_e_dam1', roomId: 'hydro_dam_wall', floor: '1F', kind: 'spitter', x: -85.0, z: -25.0, hp: 165, speed: 1.95, damage: 16 },
  { id: 'exp_e_dam2', roomId: 'hydro_dam_wall', floor: '1F', kind: 'crimson', x: -74.0, z: -20.0, hp: 220, speed: 2.5, damage: 18 },
  { id: 'exp_e_damctrl', roomId: 'dam_control_room', floor: '1F', kind: 'zombie', x: -88.0, z: -48.0, hp: 160, speed: 1.95, damage: 15 },
  { id: 'exp_e_cave1', roomId: 'frozen_waterfall_cave', floor: '1F', kind: 'crimson', x: -115.0, z: -24.0, hp: 230, speed: 2.5, damage: 18 },
  { id: 'exp_e_cave2', roomId: 'frozen_waterfall_cave', floor: '1F', kind: 'crawler', x: -122.0, z: -18.0, hp: 120, speed: 2.6, damage: 14 },
  { id: 'exp_e_cable1', roomId: 'alpine_cable_base', floor: '1F', kind: 'zombie', x: -128.0, z: 33.0, hp: 165, speed: 1.9, damage: 15 },
  { id: 'exp_e_bunk1', roomId: 'alpine_bunker_cache', floor: '1F', kind: 'brute', x: -129.0, z: 50.0, hp: 330, speed: 1.8, damage: 22 },

  { id: 'exp_e_cause1', roomId: 'castle_north_causeway', floor: '1F', kind: 'crimson', x: 36.0, z: -85.0, hp: 230, speed: 2.5, damage: 18 },
  { id: 'exp_e_green1', roomId: 'spencer_greenhouse_north', floor: '1F', kind: 'spitter', x: 0.0, z: -90.0, hp: 180, speed: 2.0, damage: 17 },
  { id: 'exp_e_green2', roomId: 'spencer_greenhouse_north', floor: '1F', kind: 'crimson', x: -10.0, z: -96.0, hp: 225, speed: 2.5, damage: 19 },
  { id: 'exp_e_nave1', roomId: 'monastery_nave', floor: '1F', kind: 'crimson', x: 30.0, z: -130.0, hp: 240, speed: 2.5, damage: 19 },
  { id: 'exp_e_nave2', roomId: 'monastery_nave', floor: '1F', kind: 'spitter', x: 44.0, z: -132.0, hp: 185, speed: 2.0, damage: 17 },
  { id: 'exp_e_bell2', roomId: 'monastery_bell_2f', floor: '2F', kind: 'zombie', x: 30.0, z: -132.0, hp: 175, speed: 1.95, damage: 16 },
  { id: 'exp_e_crypt1', roomId: 'monastery_crypt_b1', floor: 'B1', kind: 'crawler', x: 34.0, z: -132.0, hp: 130, speed: 2.6, damage: 15 },
  { id: 'exp_e_cem1', roomId: 'glacial_cemetery_north', floor: '1F', kind: 'zombie', x: 70.0, z: -92.0, hp: 175, speed: 1.9, damage: 16 },
  { id: 'exp_e_cem2', roomId: 'glacial_cemetery_north', floor: '1F', kind: 'crimson', x: 78.0, z: -84.0, hp: 235, speed: 2.5, damage: 19 },
  { id: 'exp_e_maus1', roomId: 'ice_mausoleum', floor: '1F', kind: 'brute', x: 72.0, z: -124.0, hp: 340, speed: 1.85, damage: 23 },
  { id: 'exp_e_oss1', roomId: 'catacomb_ossuary_b2', floor: 'B2', kind: 'crimson', x: 70.0, z: -134.0, hp: 260, speed: 2.55, damage: 20 },

  { id: 'exp_e_down1', roomId: 'downtown_boulevard', floor: '1F', kind: 'crimson', x: 166.0, z: 76.0, hp: 250, speed: 2.55, damage: 20 },
  { id: 'exp_e_down2', roomId: 'downtown_boulevard', floor: '1F', kind: 'brute', x: 172.0, z: 68.0, hp: 360, speed: 1.85, damage: 24 },
  { id: 'exp_e_down3', roomId: 'downtown_boulevard', floor: '1F', kind: 'spitter', x: 156.0, z: 82.0, hp: 195, speed: 2.05, damage: 18 },
  { id: 'exp_e_pharm1', roomId: 'raccoon_pharmacy_east', floor: '1F', kind: 'zombie', x: 190.0, z: 46.0, hp: 180, speed: 1.95, damage: 16 },
  { id: 'exp_e_kendo1', roomId: 'kendo_gunshop', floor: '1F', kind: 'crimson', x: 164.0, z: 102.0, hp: 245, speed: 2.55, damage: 20 },
  { id: 'exp_e_cplaza1', roomId: 'clocktower_plaza', floor: '1F', kind: 'brute', x: 200.0, z: 76.0, hp: 370, speed: 1.85, damage: 24 },
  { id: 'exp_e_clk1', roomId: 'clocktower_1f_foyer', floor: '1F', kind: 'spitter', x: 226.0, z: 82.0, hp: 195, speed: 2.05, damage: 18 },
  { id: 'exp_e_clk2', roomId: 'clocktower_2f_gearroom', floor: '2F', kind: 'crimson', x: 226.0, z: 72.0, hp: 260, speed: 2.55, damage: 20 },
  { id: 'exp_e_sub1', roomId: 'subway_concourse_b1', floor: 'B1', kind: 'crimson', x: 196.0, z: 72.0, hp: 260, speed: 2.55, damage: 20 },
  { id: 'exp_e_sub2', roomId: 'subway_concourse_b1', floor: 'B1', kind: 'crawler', x: 188.0, z: 98.0, hp: 135, speed: 2.65, damage: 16 },
  { id: 'exp_e_tun1', roomId: 'subway_tunnel_east_b1', floor: 'B1', kind: 'brute', x: 230.0, z: 42.0, hp: 380, speed: 1.9, damage: 24 },
  { id: 'exp_e_fyard1', roomId: 'umbrella_factory_yard', floor: '1F', kind: 'spitter', x: 158.0, z: 8.0, hp: 200, speed: 2.05, damage: 18 },
  { id: 'exp_e_nest1', roomId: 'nest_east_core_b1', floor: 'B1', kind: 'crimson', x: 198.0, z: -22.0, hp: 280, speed: 2.6, damage: 22 },
  { id: 'exp_e_nest2', roomId: 'nest_east_core_b1', floor: 'B1', kind: 'brute', x: 196.0, z: 6.0, hp: 390, speed: 1.95, damage: 25 },

  { id: 'exp_e_marsh1', roomId: 'marsh_north_boardwalk', floor: '1F', kind: 'zombie', x: 80.0, z: 122.0, hp: 170, speed: 1.9, damage: 16 },
  { id: 'exp_e_carn1', roomId: 'carnival_midway', floor: '1F', kind: 'crimson', x: 22.0, z: 128.0, hp: 240, speed: 2.5, damage: 19 },
  { id: 'exp_e_carn2', roomId: 'carnival_midway', floor: '1F', kind: 'crawler', x: 32.0, z: 140.0, hp: 125, speed: 2.6, damage: 15 },
  { id: 'exp_e_big1', roomId: 'carnival_bigtop', floor: '1F', kind: 'brute', x: -6.0, z: 164.0, hp: 360, speed: 1.85, damage: 23 },
  { id: 'exp_e_cause_s1', roomId: 'frozen_marsh_causeway', floor: '1F', kind: 'spitter', x: 70.0, z: 152.0, hp: 190, speed: 2.0, damage: 18 },
  { id: 'exp_e_pier1', roomId: 'fishing_village_pier', floor: '1F', kind: 'zombie', x: 114.0, z: 124.0, hp: 175, speed: 1.95, damage: 16 },
  { id: 'exp_e_tav1', roomId: 'boater_tavern', floor: '1F', kind: 'crimson', x: 132.0, z: 98.0, hp: 235, speed: 2.5, damage: 19 },
  { id: 'exp_e_can1', roomId: 'cannery_warehouse', floor: '1F', kind: 'brute', x: 116.0, z: 152.0, hp: 360, speed: 1.85, damage: 23 },
  { id: 'exp_e_cape1', roomId: 'lighthouse_cape', floor: '1F', kind: 'crimson', x: 70.0, z: 186.0, hp: 255, speed: 2.55, damage: 20 },
  { id: 'exp_e_lgt1', roomId: 'lighthouse_1f_base', floor: '1F', kind: 'spitter', x: 26.0, z: 186.0, hp: 200, speed: 2.05, damage: 18 },
  { id: 'exp_e_lgt2', roomId: 'lighthouse_2f_keepers', floor: '2F', kind: 'crimson', x: 26.0, z: 192.0, hp: 265, speed: 2.55, damage: 21 },
];

export const EXPANSION_BASE_PROPS: PropDef[] = [
  // Safe Room Typewriters & Core Landmark Props
  { id: 'exp_typewriter_ranger', roomId: 'ranger_post', floor: '1F', kind: 'typewriter_desk', x: -110.0, z: 38.0, rotY: 0, collider: { halfW: 1.0, halfD: 0.6 } },
  { id: 'exp_typewriter_mono', roomId: 'monastery_gatehouse', floor: '1F', kind: 'typewriter_desk', x: -8.0, z: -115.0, rotY: 0, collider: { halfW: 1.0, halfD: 0.6 } },
  { id: 'exp_typewriter_ubcs', roomId: 'ubcs_depot', floor: '1F', kind: 'typewriter_desk', x: 155.0, z: 54.0, rotY: 0, collider: { halfW: 1.0, halfD: 0.6 } },
  { id: 'exp_typewriter_nest', roomId: 'nest_west_biolab_b1', floor: 'B1', kind: 'typewriter_desk', x: 142.0, z: -35.0, rotY: 0, collider: { halfW: 1.0, halfD: 0.6 } },
  { id: 'exp_typewriter_marsh', roomId: 'swamp_shack_safe', floor: '1F', kind: 'typewriter_desk', x: 48.0, z: 132.0, rotY: 0, collider: { halfW: 1.0, halfD: 0.6 } },

  // Regional Station Props & Landmark Vehicles/Tubes/Shrines
  { id: 'exp_puz_prop_sawmill', roomId: 'sawmill_interior', floor: '1F', kind: 'breaker_panel', x: -112.5, z: 10.0, rotY: Math.PI / 2, collider: { halfW: 0.4, halfD: 0.75 } },
  { id: 'exp_puz_prop_dam', roomId: 'dam_control_room', floor: '1F', kind: 'terminal', x: -85.0, z: -57.2, rotY: 0, collider: { halfW: 0.65, halfD: 0.55 } },
  { id: 'exp_puz_prop_obs', roomId: 'summit_observatory', floor: '2F', kind: 'pedestal', x: -138.0, z: 6.0, rotY: 0, collider: { halfW: 0.55, halfD: 0.55 } },
  { id: 'exp_puz_prop_green', roomId: 'spencer_greenhouse_north', floor: '1F', kind: 'sewer_valve_wheel', x: -2.0, z: -95.0, rotY: 0, collider: { halfW: 0.75, halfD: 0.45 } },
  { id: 'exp_puz_prop_organ', roomId: 'monastery_nave', floor: '1F', kind: 'grand_piano', x: 36.0, z: -140.5, rotY: 0, collider: { halfW: 1.05, halfD: 0.92 } },
  { id: 'exp_puz_prop_maus', roomId: 'ice_mausoleum', floor: '1F', kind: 'puzzle_shrine', x: 72.0, z: -140.5, rotY: 0, collider: { halfW: 0.75, halfD: 0.65 } },
  { id: 'exp_puz_prop_oss', roomId: 'catacomb_ossuary_b2', floor: 'B2', kind: 'altar', x: 64.0, z: -126.0, rotY: Math.PI / 2, collider: { halfW: 0.75, halfD: 1.4 } },
  { id: 'exp_puz_prop_carn', roomId: 'carnival_midway', floor: '1F', kind: 'ticket_counter', x: 25.0, z: 132.0, rotY: 0, collider: { halfW: 1.8, halfD: 0.6 } },
  { id: 'exp_puz_prop_fun', roomId: 'carnival_funhouse', floor: '1F', kind: 'puzzle_shrine', x: -12.0, z: 122.0, rotY: 0, collider: { halfW: 0.75, halfD: 0.65 } },
  { id: 'exp_puz_prop_can', roomId: 'cannery_warehouse', floor: '1F', kind: 'breaker_panel', x: 108.0, z: 156.0, rotY: 0, collider: { halfW: 0.75, halfD: 0.4 } },
  { id: 'exp_puz_prop_lgt', roomId: 'lighthouse_2f_keepers', floor: '2F', kind: 'curio_cabinet', x: 24.0, z: 186.0, rotY: 0, collider: { halfW: 0.65, halfD: 0.3 } },
  { id: 'exp_puz_prop_kendo', roomId: 'kendo_gunshop', floor: '1F', kind: 'locker', x: 163.0, z: 111.0, rotY: Math.PI, collider: { halfW: 0.85, halfD: 0.45 } },
  { id: 'exp_puz_prop_clk', roomId: 'clocktower_1f_foyer', floor: '1F', kind: 'grandfather_clock', x: 226.0, z: 76.0, rotY: Math.PI / 2, collider: { halfW: 0.45, halfD: 0.45 } },
  { id: 'exp_puz_prop_sub', roomId: 'subway_concourse_b1', floor: 'B1', kind: 'breaker_panel', x: 186.0, z: 76.0, rotY: 0, collider: { halfW: 0.75, halfD: 0.4 } },
  { id: 'exp_puz_prop_nest1', roomId: 'nest_west_biolab_b1', floor: 'B1', kind: 'terminal', x: 158.0, z: -36.5, rotY: 0, collider: { halfW: 0.65, halfD: 0.55 } },
  { id: 'exp_puz_prop_nest2', roomId: 'nest_subzero_b2', floor: 'B2', kind: 'radio_terminal', x: 228.0, z: -24.0, rotY: 0, collider: { halfW: 0.65, halfD: 0.55 } },

  // Signature Vehicles & Bio-Pods
  { id: 'exp_subway_car', roomId: 'subway_concourse_b1', floor: 'B1', kind: 'train_car', x: 198.0, z: 102.0, rotY: Math.PI / 2, collider: { halfW: 1.7, halfD: 8.5, height: 3.4 } },
  { id: 'exp_down_cop1', roomId: 'downtown_boulevard', floor: '1F', kind: 'police_car', x: 156.0, z: 72.0, rotY: 0.35, collider: { halfW: 2.1, halfD: 0.98, height: 1.55 } },
  { id: 'exp_down_truck', roomId: 'downtown_boulevard', floor: '1F', kind: 'rescue_truck', x: 174.0, z: 84.0, rotY: -0.25, collider: { halfW: 2.6, halfD: 1.35, height: 2.2 } },
  { id: 'exp_fyard_fork', roomId: 'umbrella_factory_yard', floor: '1F', kind: 'forklift', x: 146.0, z: 14.0, rotY: 0.5, collider: { halfW: 1.05, halfD: 1.45, height: 2.0 } },
  { id: 'exp_pier_boat1', roomId: 'fishing_village_pier', floor: '1F', kind: 'boat_wreck', x: 104.0, z: 118.0, rotY: 0.3, collider: { halfW: 2.3, halfD: 1.0, height: 1.5 } },
  { id: 'exp_nest_tube1', roomId: 'nest_east_core_b1', floor: 'B1', kind: 'bio_tube', x: 192.0, z: -18.0, collider: { halfW: 0.65, halfD: 0.65, height: 2.8 } },
  { id: 'exp_nest_tube2', roomId: 'nest_east_core_b1', floor: 'B1', kind: 'bio_tube', x: 192.0, z: -6.0, collider: { halfW: 0.65, halfD: 0.65, height: 2.8 } },
  { id: 'exp_nest_tube3', roomId: 'nest_subzero_b2', floor: 'B2', kind: 'bio_tube', x: 200.0, z: -24.0, collider: { halfW: 0.65, halfD: 0.65, height: 2.8 } },
  { id: 'exp_nest_tube4', roomId: 'nest_subzero_b2', floor: 'B2', kind: 'bio_tube', x: 226.0, z: 10.0, collider: { halfW: 0.65, halfD: 0.65, height: 2.8 } },
  { id: 'exp_lgt_beacon', roomId: 'lighthouse_3f_beacon', floor: '3F', kind: 'helipad_beacon', x: 26.0, z: 196.0 },
];

export function buildExpansionWalls(pushXWall: PushWallFn, pushZWall: PushWallFn) {
  // ==================== WEST: ALPINE DAM, SAWMILL & CABLE-CAR OBSERVATORY ====================
  // Gorge (-94..-68, 24..44) & Logging Yard (-94..-68, -12..24)
  pushXWall(44, -94.2, -67.8, 0, 2.4, [], { isFence: true });
  pushXWall(24, -94.2, -67.8, 0, 2.4, [[-83.0, -79.0]], { isFence: true });
  pushXWall(-12, -94.2, -67.8, 0, 2.4, [[-84.0, -78.0]], { isFence: true });
  // Ranger Post (-116..-94, 22..44) & Sawmill Interior (-116..-94, 0..22)
  pushZWall(-94, 22.2, 43.8, 0, 4.2, [[32.8, 35.2]], { isWoodHouse: true });
  pushZWall(-94, 0.2, 21.8, 0, 4.4, [[9.7, 12.3]], { isWoodHouse: true });
  pushXWall(44, -116.2, -93.8, 0, 4.2, [], { isWoodHouse: true });
  pushXWall(22, -116.2, -93.8, 0, 4.2, [[-106.2, -103.8]], { isWoodHouse: true });
  pushXWall(0, -116.2, -93.8, 0, 4.4, [], { isWoodHouse: true });
  pushZWall(-116, 0.2, 21.8, 0, 4.4, [], { isWoodHouse: true });
  pushZWall(-116, 22.2, 43.8, 0, 4.2, [[32.7, 35.3]], { isStation: true });
  // Hydro Dam Wall (-102..-68, -38..-12) & Cave (-130..-102, -38..-12)
  pushZWall(-68, -37.8, -12.2, 0, 2.4, [], { isFence: true });
  pushZWall(-102, -37.8, -12.2, 0, 4.6, [[-26.3, -23.7]], { isCastle: true });
  pushXWall(-12, -130.2, -94.2, 0, 2.4, [], { isFence: true });
  pushXWall(-38, -130.2, -102.2, 0, 4.8, [], { isCastle: true });
  pushZWall(-130, -37.8, -12.2, 0, 4.8, [], { isCastle: true });
  // Dam Control 1F + Turbine Vault B1 (-102..-68, -60..-38) + Ramp railing (x: -73..-69, z: -54..-42)
  pushXWall(-38, -102.2, -67.8, 0, 4.4, [[-86.3, -83.7]], { isTower: true });
  pushXWall(-38, -102.2, -67.8, -4.0, 0, [], { isTower: true });
  pushXWall(-60, -102.2, -67.8, -4.0, 4.4, [], { isTower: true });
  pushZWall(-102, -59.8, -38.2, -4.0, 4.4, [], { isTower: true });
  pushZWall(-68, -59.8, -38.2, -4.0, 4.4, [], { isTower: true });
  pushZWall(-73.2, -54.0, -42.0, 0, 1.3, [], { isRailing: true });
  pushXWall(-54.0, -73.2, -68.2, 0, 1.3, [], { isRailing: true });
  // Cable-Car Base (1F) + Upper Deck (2F) (-142..-116, 22..44) & Bunker (-142..-116, 44..64) & Observatory 2F (-142..-116, -10..22)
  pushXWall(22, -142.2, -115.8, 0, 4.2, [], { isStation: true });
  pushXWall(22, -142.2, -115.8, 4.2, 9.0, [[-130.3, -127.7]], { isCastle: true });
  pushXWall(44, -142.2, -115.8, 0, 4.2, [[-130.2, -127.8]], { isLab: true });
  pushXWall(44, -142.2, -115.8, 4.2, 8.6, [], { isStation: true });
  pushZWall(-142, 22.2, 43.8, 0, 8.6, [], { isStation: true });
  pushZWall(-116, 22.2, 43.8, 4.2, 8.6, [], { isStation: true });
  pushZWall(-136.8, 25.0, 39.0, 4.2, 5.5, [], { isRailing: true });
  pushXWall(39.0, -142.0, -136.8, 4.2, 5.5, [], { isRailing: true });
  pushXWall(64, -142.2, -115.8, 0, 4.2, [], { isLab: true });
  pushZWall(-142, 44.2, 63.8, 0, 4.2, [], { isLab: true });
  pushZWall(-116, 44.2, 63.8, 0, 4.2, [], { isLab: true });
  pushXWall(-10, -142.2, -115.8, 4.2, 9.0, [], { isCastle: true });
  pushZWall(-142, -9.8, 21.8, 4.2, 9.0, [], { isCastle: true });
  pushZWall(-116, -9.8, 21.8, 4.2, 9.0, [], { isCastle: true });

  // ==================== NORTH: CAUSEWAY, CONSERVATORY, MONASTERY & CATACOMBS ====================
  // Causeway (16..56, -98..-74) & North Cemetery (56..88, -108..-74)
  pushXWall(-74, 15.8, 21.8, 0, 2.4, [], { isFence: true });
  pushXWall(-74, 50.2, 88.2, 0, 2.4, [], { isFence: true });
  pushZWall(56, -97.8, -74.2, 0, 2.4, [[-89.0, -83.0]], { isFence: true });
  pushZWall(88, -107.8, -74.2, 0, 2.4, [], { isFence: true });
  pushZWall(16, -97.8, -74.2, 0, 4.8, [[-91.3, -88.7]], { isGlass: true });
  // Spencer North Conservatory (-20..16, -98..-74) & Apothecary (-46..-20, -98..-74)
  pushXWall(-74, -20.2, 16.2, 0, 4.8, [], { isGlass: true });
  pushXWall(-98, -20.2, 16.2, 0, 4.8, [], { isGlass: true });
  pushZWall(-20, -97.8, -74.2, 0, 4.2, [[-93.2, -90.8]], { isWoodHouse: true });
  pushXWall(-74, -46.2, -19.8, 0, 4.2, [], { isWoodHouse: true });
  pushXWall(-98, -46.2, -19.8, 0, 4.2, [], { isWoodHouse: true });
  pushZWall(-46, -97.8, -74.2, 0, 4.2, [], { isWoodHouse: true });
  // Monastery Cloister Yard (16..56, -120..-98) & Gatehouse (-12..16, -120..-98)
  pushXWall(-98, 16.2, 55.8, 0, 2.4, [[33.0, 39.0]], { isFence: true });
  pushZWall(56, -119.8, -98.2, 0, 2.4, [], { isFence: true });
  pushZWall(16, -119.8, -98.2, 0, 4.2, [[-110.2, -107.8]], { isCastle: true });
  pushXWall(-98, -12.2, 16.2, 0, 4.2, [], { isCastle: true });
  pushXWall(-120, -12.2, 16.2, 0, 4.2, [], { isCastle: true });
  pushZWall(-12, -119.8, -98.2, 0, 4.2, [], { isCastle: true });
  // Monastery Nave 1F + Bell 2F + Crypt B1 (16..56, -144..-120) & Scriptorium 2F (-12..16, -144..-120)
  pushXWall(-120, 16.2, 55.8, -4.0, 0.0, [], { isChapel: true });
  pushXWall(-120, 16.2, 55.8, 0.0, 4.4, [[34.6, 37.4]], { isChapel: true });
  pushXWall(-120, 16.2, 42.2, 4.4, 8.8, [], { isChapel: true });
  pushXWall(-144, 16.2, 55.8, -4.0, 4.4, [], { isChapel: true });
  pushXWall(-144, 16.2, 42.2, 4.4, 8.8, [], { isChapel: true });
  pushZWall(16, -143.8, -120.2, -4.0, 4.4, [], { isChapel: true });
  pushZWall(16, -143.8, -120.2, 4.4, 8.8, [[-133.2, -130.8]], { isChapel: true });
  pushZWall(42, -143.8, -120.2, 4.4, 8.8, [], { isChapel: true });
  pushZWall(56, -143.8, -120.2, 0.0, 4.4, [], { isChapel: true });
  pushZWall(56, -143.8, -120.2, -4.0, 0.0, [[-133.3, -130.7]], { isCastle: true });
  pushXWall(-120, -12.2, 16.2, 4.4, 8.8, [], { isCastle: true });
  pushXWall(-144, -12.2, 16.2, 4.4, 8.8, [], { isCastle: true });
  pushZWall(-12, -143.8, -120.2, 4.4, 8.8, [], { isCastle: true });
  pushZWall(22.2, -139.0, -125.0, 4.4, 5.7, [], { isRailing: true });
  pushZWall(18.0, -139.0, -125.0, 4.4, 5.7, [], { isRailing: true });
  pushXWall(-125.0, 18.0, 22.2, 4.4, 5.7, [], { isRailing: true });
  pushZWall(49.8, -139.0, -125.0, 0.0, 1.3, [], { isRailing: true });
  pushZWall(54.0, -139.0, -125.0, 0.0, 1.3, [], { isRailing: true });
  pushXWall(-139.0, 49.8, 54.0, 0.0, 1.3, [], { isRailing: true });
  // Ice Mausoleum 1F + Catacomb B1 + Ossuary B2 (56..88, -144..-108)
  pushXWall(-108, 56.2, 88.2, -8.0, 0.0, [], { isCastle: true });
  pushXWall(-108, 56.2, 88.2, 0.0, 4.8, [[70.7, 73.3]], { isCastle: true });
  pushXWall(-144, 56.2, 88.2, -8.0, 4.8, [], { isCastle: true });
  pushZWall(56, -143.8, -108.2, -8.0, -4.0, [], { isCastle: true });
  pushZWall(56, -143.8, -108.2, 0.0, 4.8, [], { isCastle: true });
  pushZWall(88, -143.8, -108.2, -8.0, 4.8, [], { isCastle: true });
  pushZWall(62.2, -136.0, -120.0, 0.0, 1.3, [], { isRailing: true });
  pushZWall(58.0, -136.0, -120.0, 0.0, 1.3, [], { isRailing: true });
  pushXWall(-136.0, 58.0, 62.2, 0.0, 1.3, [], { isRailing: true });
  pushZWall(81.8, -136.0, -120.0, -4.0, -2.7, [], { isRailing: true });
  pushZWall(86.0, -136.0, -120.0, -4.0, -2.7, [], { isRailing: true });
  pushXWall(-136.0, 81.8, 86.0, -4.0, -2.7, [], { isRailing: true });

  // ==================== EAST: DOWNTOWN, CLOCKTOWER, SUBWAY, FACTORY & DEEP NEST ====================
  // Downtown Boulevard (148..184, 60..92) & Clocktower Plaza (184..216, 60..92)
  pushXWall(60, 148.2, 184.2, 0, 4.4, [[161.7, 164.3]], { isTower: true });
  pushXWall(60, 184.2, 216.2, 0, 2.4, [], { isFence: true });
  pushXWall(92, 148.2, 216.2, 0, 4.2, [[161.7, 164.3], [194.6, 197.4]], { isStation: true });
  // UBCS Depot (150..176, 32..60) & Pharmacy (176..202, 32..60)
  pushXWall(32, 150.2, 202.2, 0, 4.4, [], { isTower: true });
  pushXWall(60, 176.2, 202.2, 0, 4.2, [], { isHospital: true });
  pushZWall(150, 32.2, 59.8, 0, 4.4, [], { isTower: true });
  pushZWall(176, 32.2, 59.8, 0, 4.4, [[44.8, 47.2]], { isHospital: true });
  pushZWall(202, 32.2, 59.8, 0, 4.2, [], { isHospital: true });
  // Kendo Gunshop (148..178, 92..114) & Subway Entrance 1F (178..214, 92..114)
  pushXWall(114, 148.2, 214.2, 0, 4.2, [], { isStation: true });
  pushZWall(148, 92.2, 113.8, 0, 4.2, [[98.8, 101.2]], { isWoodHouse: true });
  pushZWall(178, 92.2, 113.8, 0, 4.2, [], { isStation: true });
  pushZWall(214, 92.2, 113.8, 0, 4.2, [], { isStation: true });
  pushZWall(204.0, 95.0, 109.0, 0.0, 1.3, [], { isRailing: true });
  pushZWall(210.0, 95.0, 109.0, 0.0, 1.3, [], { isRailing: true });
  pushXWall(109.0, 204.0, 210.0, 0.0, 1.3, [], { isRailing: true });
  // St. Michael Clocktower 1F..3F + Stairwell Shaft (216..244, 60..92; stair partition x=238)
  pushXWall(60, 216.2, 244.2, 0, 13.0, [], { isCastle: true });
  pushXWall(92, 216.2, 244.2, 0, 13.0, [], { isCastle: true });
  pushZWall(216, 60.2, 91.8, 0, 4.2, [[74.6, 77.4]], { isCastle: true });
  pushZWall(216, 60.2, 91.8, 4.2, 13.0, [], { isCastle: true });
  pushZWall(244, 60.2, 91.8, 0, 13.0, [], { isCastle: true });
  pushZWall(238, 60.2, 91.8, 0.0, 4.2, [[87.3, 89.7]], { isCastle: true });
  pushZWall(238, 60.2, 91.8, 4.2, 8.4, [[62.8, 65.2]], { isCastle: true });
  pushZWall(238, 60.2, 91.8, 8.4, 13.0, [[86.8, 89.2]], { isCastle: true });
  pushZWall(241.0, 66.0, 86.0, 0.0, 13.0, [], { isCastle: true });
  // Subway B1 Platform (178..216, 60..114) & Service Tunnel B1 (200..244, 24..60)
  pushZWall(178, 60.2, 113.8, -4.0, 0, [], { isStation: true });
  pushXWall(114, 178.2, 216.2, -4.0, 0, [], { isStation: true });
  pushXWall(60, 178.2, 216.2, -4.0, 0, [[206.7, 209.3]], { isStation: true });
  pushZWall(216, 60.2, 113.8, -4.0, 0, [], { isStation: true });
  pushZWall(200, 24.2, 59.8, -4.0, 0, [], { isLab: true });
  pushZWall(244, 24.2, 59.8, -4.0, 0, [], { isLab: true });
  pushXWall(60, 216.2, 244.2, -4.0, 0, [], { isLab: true });
  pushXWall(24, 216.2, 244.2, -4.0, 0, [], { isLab: true });
  // Umbrella Factory Yard (136..178, -10..26), Assembly Hall (136..184, -40..-10) & NEST Freight Lift (184..214, -40..24)
  pushXWall(26, 136.2, 178.2, 0, 2.4, [], { isFence: true });
  pushZWall(136, -7.8, 25.8, 0, 2.4, [], { isFence: true });
  pushZWall(178, -9.8, 25.8, 0, 2.4, [], { isFence: true });
  pushXWall(-10, 136.2, 184.2, 0, 5.0, [[156.6, 159.4]], { isTower: true });
  pushXWall(-40, 136.2, 214.2, 0, 5.0, [], { isTower: true });
  pushZWall(184, -39.8, -10.2, 0, 5.0, [[-26.4, -23.6]], { isLab: true });
  pushXWall(24, 184.2, 214.2, 0, 4.8, [], { isLab: true });
  pushZWall(184, -9.8, 23.8, 0, 4.8, [], { isLab: true });
  pushZWall(214, -39.8, 23.8, 0, 4.8, [], { isLab: true });
  pushZWall(206.0, -18.0, -2.0, 0.0, 1.3, [], { isRailing: true });
  pushZWall(212.0, -18.0, -2.0, 0.0, 1.3, [], { isRailing: true });
  pushXWall(-18.0, 206.0, 212.0, 0.0, 1.3, [], { isRailing: true });
  // NEST B1 West Lab (136..184, -40..-10) & East Core B1 (184..216, -40..24)
  pushZWall(136, -39.8, -10.2, -4.0, 0, [], { isLab: true });
  pushXWall(-40, 136.2, 216.2, -4.0, 0, [], { isLab: true });
  pushXWall(-10, 136.2, 184.2, -4.0, 0, [], { isLab: true });
  pushZWall(184, -39.8, -10.2, -4.0, 0, [[-26.3, -23.7]], { isLab: true });
  pushZWall(184, -9.8, 23.8, -4.0, 0, [], { isLab: true });
  pushZWall(216, -39.8, 23.8, -4.0, 0, [], { isLab: true });
  pushXWall(24, 184.2, 215.8, -4.0, 0, [[206.7, 209.3]], { isLab: true });
  pushZWall(210.0, 4.0, 20.0, -4.0, -2.7, [], { isRailing: true });
  pushZWall(215.0, 4.0, 20.0, -4.0, -2.7, [], { isRailing: true });
  pushXWall(20.0, 210.0, 215.0, -4.0, -2.7, [], { isRailing: true });
  // NEST Subzero B2 (184..244, -40..24)
  pushXWall(-40, 184.2, 244.2, -8.0, -4.0, [], { isLab: true });
  pushXWall(24, 184.2, 244.2, -8.0, -4.0, [], { isLab: true });
  pushZWall(184, -39.8, 23.8, -8.0, -4.0, [], { isLab: true });
  pushZWall(244, -39.8, 23.8, -8.0, -4.0, [], { isLab: true });
  pushZWall(216, -39.8, 23.8, -8.0, -4.0, [[-11.4, -8.6]], { isLab: true });

  // ==================== SOUTH: MARSH, CARNIVAL, FISHING VILLAGE, CANNERY & LIGHTHOUSE ====================
  // Marsh North Boardwalk (66..96, 108..136) & Ferryman Shack (44..66, 114..136)
  pushZWall(66, 108.2, 135.8, 0, 4.0, [[123.8, 126.2]], { isWoodHouse: true });
  pushZWall(96, 108.2, 135.8, 0, 2.4, [[119.0, 125.0]], { isFence: true });
  pushXWall(108, 66.2, 72.2, 0, 2.4, [], { isFence: true });
  pushXWall(108, 88.2, 95.8, 0, 2.4, [], { isFence: true });
  pushXWall(136, 44.2, 95.8, 0, 2.4, [[77.0, 85.0]], { isFence: true });
  pushXWall(114, 44.2, 65.8, 0, 4.0, [], { isWoodHouse: true });
  pushZWall(44, 114.2, 135.8, 0, 4.0, [[122.0, 128.0]], { isWoodHouse: true });
  // Carnival Midway (6..44, 114..148), Funhouse (-28..6, 114..148) & Big-Top (-28..14, 148..178)
  pushXWall(114, -28.2, 43.8, 0, 2.4, [], { isFence: true });
  pushXWall(148, 6.2, 43.8, 0, 2.4, [[36.0, 42.0]], { isFence: true });
  pushZWall(6, 114.2, 147.8, 0, 4.4, [[129.7, 132.3]], { isWoodHouse: true });
  pushZWall(-28, 114.2, 177.8, 0, 4.4, [], { isChapel: true });
  pushXWall(148, -28.2, 6.2, 0, 4.4, [[-11.4, -8.6]], { isChapel: true });
  pushXWall(178, -28.2, 14.2, 0, 5.2, [], { isChapel: true });
  pushZWall(14, 148.2, 177.8, 0, 5.2, [], { isChapel: true });
  // Causeway (44..96, 136..168) & Fishing Pier (96..136, 108..138) & Boater Tavern (120..148, 88..108)
  pushZWall(44, 136.2, 167.8, 0, 2.4, [], { isFence: true });
  pushXWall(168, 44.2, 96.2, 0, 2.4, [[66.0, 74.0]], { isFence: true });
  pushXWall(108, 96.2, 135.8, 0, 4.0, [[126.8, 129.2]], { isWoodHouse: true });
  pushZWall(136, 108.2, 137.8, 0, 2.4, [], { isFence: true });
  pushXWall(88, 120.2, 148.2, 0, 4.0, [], { isWoodHouse: true });
  pushZWall(120, 88.2, 107.8, 0, 4.0, [], { isWoodHouse: true });
  pushXWall(108, 136.2, 148.2, 0, 4.0, [], { isWoodHouse: true });
  // Cannery 1F + Smuggler Cove B1 (96..136, 138..168)
  pushXWall(138, 96.2, 135.8, 0, 4.6, [[114.6, 117.4]], { isStation: true });
  pushXWall(138, 96.2, 135.8, -4.0, 0, [], { isCastle: true });
  pushXWall(168, 96.2, 135.8, -4.0, 4.6, [], { isCastle: true });
  pushZWall(96, 138.2, 167.8, 0, 4.6, [[150.7, 153.3]], { isStation: true });
  pushZWall(96, 138.2, 167.8, -4.0, 0, [], { isCastle: true });
  pushZWall(136, 138.2, 167.8, -4.0, 4.6, [], { isCastle: true });
  pushZWall(129.8, 144.0, 160.0, 0, 1.3, [], { isRailing: true });
  pushZWall(134.2, 144.0, 160.0, 0, 1.3, [], { isRailing: true });
  pushXWall(160.0, 129.8, 134.2, 0, 1.3, [], { isRailing: true });
  // Lighthouse Cape (44..96, 168..204) & Stone Lighthouse 1F..3F (14..44, 168..204; stair partition x=38)
  pushZWall(96, 168.2, 203.8, 0, 2.4, [], { isFence: true });
  pushXWall(204, 14.2, 96.2, 0, 13.0, [], { isCastle: true });
  pushXWall(168, 14.2, 44.2, 0, 13.0, [], { isCastle: true });
  pushZWall(14, 168.2, 203.8, 0, 13.0, [], { isCastle: true });
  pushZWall(44, 168.2, 203.8, 0, 4.2, [[169.3, 171.7]], { isCastle: true });
  pushZWall(44, 168.2, 203.8, 4.2, 13.0, [], { isCastle: true });
  pushZWall(38, 168.2, 203.8, 0.0, 4.2, [[169.3, 171.7]], { isCastle: true });
  pushZWall(38, 168.2, 203.8, 4.2, 8.4, [[198.8, 201.2]], { isCastle: true });
  pushZWall(38, 168.2, 203.8, 8.4, 13.0, [[170.8, 173.2]], { isCastle: true });
  pushZWall(41.0, 174.5, 197.5, 0.0, 13.0, [], { isCastle: true });
}

type ShaftHelperFn = (
  x: number,
  y: number,
  z: number,
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  landSize: number,
  floors: number[],
  firstFloorAnchor: 'north' | 'south'
) => number;

const THREE_FLOOR_YS = [0, 4.2, 8.4];

export function expansionGroundHeightAt(
  x: number,
  y: number,
  z: number,
  shaftFn: ShaftHelperFn
): number | null {
  // Dam Control Room <-> Turbine B1 ramp (x: -73..-69, z: -54..-42)
  if (x >= -102 && x <= -68 && z >= -60 && z <= -38) {
    if (x >= -73.2 && x <= -68.8 && z >= -54 && z <= -42 && y <= 1.2 && (y < -0.3 || z >= -43.5)) {
      const t = Math.max(0, Math.min(1, (-42 - z) / 12.0));
      return -4.0 * t;
    }
    return y <= -1.6 ? -4.0 : 0;
  }

  // Cable-Car Terminal 1F <-> Upper Deck 2F (-142..-116, 22..44) & Observatory 2F (-142..-116, -10..22)
  if (x >= -142 && x <= -116 && z >= 22 && z <= 44) {
    if (x >= -141.2 && x <= -136.8 && z >= 25 && z <= 39) {
      const t = Math.max(0, Math.min(1, (39 - z) / 14.0));
      return 4.2 * t;
    }
    return y >= 2.2 ? 4.2 : 0;
  }
  if (x >= -142 && x <= -116 && z >= -10 && z <= 22 && y >= 2.0) {
    return 4.2;
  }

  // Monastery Nave 1F / Bell 2F / Crypt B1 (16..56, -144..-120) & Scriptorium 2F (-12..16, -144..-120)
  if (x >= 16 && x <= 56 && z >= -144 && z <= -120) {
    if (x >= 18 && x <= 22.2 && z >= -139 && z <= -125 && y >= -0.8) {
      const t = Math.max(0, Math.min(1, (-125 - z) / 14.0));
      return 4.4 * t;
    }
    if (x >= 49.8 && x <= 54 && z >= -139 && z <= -125 && y <= 1.4 && (y < -0.3 || z >= -126.5)) {
      const t = Math.max(0, Math.min(1, (-125 - z) / 14.0));
      return -4.0 * t;
    }
    if (y >= 2.4 && x <= 42.2) return 4.4;
    if (y <= -1.6) return -4.0;
    return 0;
  }
  if (x >= -12 && x <= 16 && z >= -144 && z <= -120 && y >= 2.2) {
    return 4.4;
  }

  // Ice Mausoleum 1F / Catacomb B1 / Ossuary B2 (56..88, -144..-108)
  if (x >= 56 && x <= 88 && z >= -144 && z <= -108) {
    if (x >= 58 && x <= 62.2 && z >= -136 && z <= -120 && y >= -4.8 && y <= 1.2 && (y < -0.3 || z >= -121.5)) {
      const t = Math.max(0, Math.min(1, (-120 - z) / 16.0));
      return -4.0 * t;
    }
    if (x >= 81.8 && x <= 86 && z >= -136 && z <= -120 && y <= -2.2 && (y < -4.3 || z >= -121.5)) {
      const t = Math.max(0, Math.min(1, (-120 - z) / 16.0));
      return -4.0 - 4.0 * t;
    }
    if (y <= -5.8) return -8.0;
    if (y <= -1.6) return -4.0;
    return 0;
  }

  // St. Michael Clocktower 1F..3F (216..244, 60..92; shaft x: 238..244)
  if (x >= 216 && x <= 244 && z >= 60 && z <= 92) {
    if (x >= 237.9) {
      return shaftFn(x, y, z, 238, 244, 60, 92, 4.5, THREE_FLOOR_YS, 'south');
    }
    if (y >= 6.4) return 8.4;
    if (y >= 2.2) return 4.2;
    return 0;
  }

  // Subway Entrance 1F & Subway Concourse B1 (178..216, 60..114)
  if (x >= 178 && x <= 216 && z >= 60 && z <= 114) {
    if (x >= 204 && x <= 210 && z >= 95 && z <= 109 && y <= 1.4 && (y < -0.3 || z <= 96.5)) {
      const t = Math.max(0, Math.min(1, (z - 95) / 14.0));
      return -4.0 * t;
    }
    return y <= -1.6 ? -4.0 : 0;
  }

  // Subway East Tunnel B1 (200..244, 24..60)
  if (x >= 200 && x <= 244 && z >= 24 && z <= 60 && y <= -1.6) {
    return -4.0;
  }

  // NEST West Biolab B1 (136..184, -40..-10)
  if (x > 136.05 && x <= 184 && z >= -40 && z <= -10 && y <= -1.6) {
    return -4.0;
  }

  // NEST Freight Lift 1F, East Core B1 & Subzero B2 (184..244, -40..24)
  if (x >= 184 && x <= 244 && z >= -40 && z <= 24) {
    if (x >= 206 && x <= 212 && z >= -18 && z <= -2 && y >= -4.8 && y <= 1.4 && (y < -0.3 || z >= -3.5)) {
      const t = Math.max(0, Math.min(1, (-2 - z) / 16.0));
      return -4.0 * t;
    }
    if (x >= 210 && x <= 215 && z >= 4 && z <= 20 && y <= -2.2 && (y < -4.3 || z <= 5.5)) {
      const t = Math.max(0, Math.min(1, (z - 4) / 16.0));
      return -4.0 - 4.0 * t;
    }
    if (y <= -5.8) return -8.0;
    if (y <= -1.6) return -4.0;
    return 0;
  }

  // Cannery Warehouse 1F & Smuggler Cove B1 (96..136, 138..168)
  if (x >= 96 && x <= 136 && z >= 138 && z <= 168) {
    if (x >= 129.8 && x <= 134.2 && z >= 144 && z <= 160 && y <= 1.4 && (y < -0.3 || z <= 145.5)) {
      const t = Math.max(0, Math.min(1, (z - 144) / 16.0));
      return -4.0 * t;
    }
    return y <= -1.6 ? -4.0 : 0;
  }

  // Stone Lighthouse 1F..3F (14..44, 168..204; shaft x: 38..44)
  if (x >= 14 && x <= 44 && z >= 168 && z <= 204) {
    if (x >= 37.9) {
      return shaftFn(x, y, z, 38, 44, 168, 204, 4.5, THREE_FLOOR_YS, 'north');
    }
    if (y >= 6.4) return 8.4;
    if (y >= 2.2) return 4.2;
    return 0;
  }

  return null;
}

export function expansionFloorAtY(y: number, x: number, z: number): FloorId | null {
  if (x >= -102 && x < -68.05 && z >= -60 && z <= -38) {
    return y <= -1.6 ? 'B1' : '1F';
  }
  if (x >= -142 && x <= -116 && z >= -10 && z <= 44) {
    return y >= 2.2 ? '2F' : '1F';
  }
  if (x >= -12 && x <= 56 && z >= -144 && z <= -120) {
    if (y >= 2.4 && x <= 42.2) return '2F';
    if (y <= -1.6 && x >= 16) return 'B1';
    return '1F';
  }
  if (x >= 56 && x <= 88 && z >= -144 && z <= -108) {
    if (y <= -5.8) return 'B2';
    if (y <= -1.6) return 'B1';
    return '1F';
  }
  if (x >= 216 && x <= 244 && z >= 60 && z <= 92) {
    if (y >= 6.4) return '3F';
    if (y >= 2.2) return '2F';
    return '1F';
  }
  if (x >= 178 && x <= 216 && z >= 60 && z <= 114 && y <= -1.6) {
    return 'B1';
  }
  if (x >= 200 && x <= 244 && z >= 24 && z <= 60 && y <= -1.6) {
    return 'B1';
  }
  if (x > 136.05 && x <= 244 && z >= -40 && z <= 24) {
    if (y <= -5.8) return 'B2';
    if (y <= -1.6) return 'B1';
    return '1F';
  }
  if (x >= 96 && x <= 136 && z >= 138 && z <= 168 && y <= -1.6) {
    return 'B1';
  }
  if (x >= 14 && x <= 44 && z >= 168 && z <= 204) {
    if (y >= 6.4) return '3F';
    if (y >= 2.2) return '2F';
    return '1F';
  }
  return null;
}

export function expansionRoomAt(x: number, y: number, z: number): RoomDef['id'] | null {
  if (x >= 238 && x <= 244 && z >= 60 && z <= 92) return 'clocktower_1f_foyer';
  if (x >= 38 && x <= 44 && z >= 168 && z <= 204) return 'lighthouse_1f_base';
  void y;
  return null;
}
