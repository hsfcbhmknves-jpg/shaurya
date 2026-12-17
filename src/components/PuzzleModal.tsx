import React, { useState } from 'react';
import {
  Clock,
  Compass,
  Disc3,
  Flame,
  FlaskConical,
  Gauge,
  KeyRound,
  LockOpen,
  Music,
  Radio,
  Shield,
  TrainFront,
  Waves,
  X,
} from 'lucide-react';
import { PuzzleId } from '../game/types';

interface PuzzleModalProps {
  puzzleId: PuzzleId;
  onSolve: (puzzleId: PuzzleId) => void;
  onClose: () => void;
}

interface DialPuzzleSpec {
  subtitle: string;
  title: string;
  description: string;
  errorHint: string;
  icon: 'clock' | 'compass' | 'radio' | 'key' | 'flask' | 'shield' | 'flame' | 'waves' | 'music' | 'disc' | 'train' | 'gauge';
  dials: [
    { label: string; options: readonly string[]; initial?: number },
    { label: string; options: readonly string[]; initial?: number },
    { label: string; options: readonly string[]; initial?: number },
  ];
  solution: [string, string, string];
}

const ROMAN_HOURS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'] as const;
const CRESTS = ['SUN', 'MOON', 'STAR'] as const;
const MINUTES = ['00', '15', '30', '45'] as const;
const BEASTS = ['EAGLE', 'WOLF', 'SERPENT', 'SKULL'] as const;
const RADIO_CHANNELS = ['01', '02', '03', '04', '05', '06'] as const;
const RADIO_BANDS = ['A', 'B', 'C', 'D'] as const;
const RADIO_SQUELCH = ['60', '66', '72', '78'] as const;
const MEDALLIONS = ['LION', 'MAIDEN', 'UNICORN', 'RAVEN'] as const;
const HERALDRY = ['CROWN', 'ROSE', 'DAGGER', 'CHALICE'] as const;
const MUSIC_NOTES = ['NOCTURNE', 'REQUIEM', 'CRIMSON', 'ELEGY', 'WALTZ'] as const;
const JUKEBOX_BANKS = ['A', 'B', 'C', 'D'] as const;
const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const SIGNAL_COLORS = ['RED', 'GREEN', 'AMBER'] as const;
const REAGENTS_ML = ['1 mL', '2 mL', '3 mL', '4 mL', '5 mL', '6 mL', '7 mL', '8 mL'] as const;
const VALVE_1_5 = ['1', '2', '3', '4', '5'] as const;
const SLUICE_1_6 = ['1', '2', '3', '4', '5', '6'] as const;
const CHARGE_1_8 = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;
const PIANO_KEYS = ['C', 'C#', 'D', 'E', 'F#', 'G', 'A', 'B'] as const;
const DNA_BASES = ['A', 'C', 'G', 'T'] as const;
const BELL_CHIMES = ['TOLL', 'CHIME', 'KNELL', 'PEAL'] as const;
const RELIQUARY_ITEMS = ['CHALICE', 'CROWN', 'SWORD', 'RING'] as const;
const RPD_DESK_LETTERS = ['A', 'D', 'E', 'L', 'M', 'N', 'R', 'S'] as const;
const STARS_TOKENS = ['B', 'C', 'J', 'R', 'S', 'U', 'W'] as const;
const SAFE_NUMS = ['04', '06', '12', '14', '21', '28', '35'] as const;
const CLOCK_HOURS_AM = ['IX', 'X', 'XI', 'XII'] as const;
const MERIDIEM = ['AM', 'PM'] as const;
const VANITY_GEMS = ['ROSE', 'PEARL', 'VEIL', 'GOLD', 'RUBY'] as const;
const COMPASS_DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
const MIRANDA_VESSELS = ['WING', 'ROSE', 'CHALICE', 'CROWN', 'SKULL'] as const;
const AMPS = ['15A', '20A', '30A', '40A'] as const;
const SWITCH_STATES = ['OFF', 'ON', 'BYPASS'] as const;
const LINES = ['A1', 'B2', 'B4', 'C3'] as const;
const TURBINE_BANKS = ['RED-2', 'RED-4', 'BLUE-1', 'BLUE-3'] as const;
const GATE_STATES = ['SHUT', 'OPEN', 'PURGE'] as const;
const RPM_TARGETS = ['30', '45', '60', '75'] as const;
const STAR_CONSTELLATIONS = ['ORION', 'CYGNUS', 'DRACO', 'LYRA'] as const;
const BOTANIC_VALVES = ['GREEN', 'AMBER', 'BLUE', 'RED'] as const;
const OSSUARY_MODS = ['GOLD', 'SILVER', 'IRON', 'BONE'] as const;
const COLOR_TAGS = ['RED', 'BLUE', 'GOLD', 'BLACK'] as const;
const TICKET_TIERS = ['A', 'B', 'C', 'D'] as const;
const CARNIVAL_TOKENS = ['MOON', 'STAR', 'CROWN', 'CLOWN'] as const;
const PRISM_LENSES = ['PEARL', 'RUBY', 'COBALT', 'AMBER'] as const;
const SUBWAY_ROUTES = ['A', 'B', 'C', 'D'] as const;
const SUBWAY_LIGHTS = ['RED', 'GREEN', 'AMBER'] as const;

const PUZZLE_SPECS: Record<PuzzleId, DialPuzzleSpec> = {
  clock_puzzle: {
    subtitle: 'Mechanical Lock · Horology Mechanism',
    title: 'Ashwood Grandfather Clock',
    description:
      'Align the Hour hand, Celestial Crest, and Minute dial to release the hidden Garden Key compartment. (Clue: 1F Horology Ledger — IV, MOON, 45)',
    errorHint: 'The brass gears click hollowly. Check the 1F Horology Ledger.',
    icon: 'clock',
    dials: [
      { label: 'HOUR', options: ROMAN_HOURS, initial: 11 },
      { label: 'CREST', options: CRESTS, initial: 0 },
      { label: 'MINUTE', options: MINUTES, initial: 0 },
    ],
    solution: ['IV', 'MOON', '45'],
  },
  crest_dial_puzzle: {
    subtitle: 'Mechanical Lock · Three Beasts Shrine',
    title: 'Three Beasts Crest Shrine',
    description:
      'Rotate the three obsidian beast medallions into their carved epitaph order (First Moss, Second Moon, Third Storm) to release the 4F Vault Keycard.',
    errorHint: 'The stone crests refuse to lock. Check the Cemetery Mausoleum rubbing (SERPENT · WOLF · EAGLE).',
    icon: 'compass',
    dials: [
      { label: 'FIRST (MOSS)', options: BEASTS, initial: 0 },
      { label: 'SECOND (MOON)', options: BEASTS, initial: 0 },
      { label: 'THIRD (STORM)', options: BEASTS, initial: 0 },
    ],
    solution: ['SERPENT', 'WOLF', 'EAGLE'],
  },
  radio_relay_puzzle: {
    subtitle: 'Rescue Convoy · Encrypted Frequency',
    title: 'Convoy Emergency Field Radio',
    description:
      'Dial in the emergency rescue channel, band, and squelch (04 · B · 72) to broadcast the override and unseal the Frozen Mill Barn.',
    errorHint: 'Dead static. Check the Convoy Radio Cipher Sheet by the crashed truck.',
    icon: 'radio',
    dials: [
      { label: 'CHANNEL', options: RADIO_CHANNELS, initial: 0 },
      { label: 'BAND', options: RADIO_BANDS, initial: 0 },
      { label: 'SQUELCH', options: RADIO_SQUELCH, initial: 0 },
    ],
    solution: ['04', 'B', '72'],
  },
  rpd_goddess_puzzle: {
    subtitle: 'R.P.D. Precinct · Secret Munitions Vault',
    title: 'R.P.D. Goddess Statue Plinth',
    description:
      'Socket the three bronze medallions in strict sequence (Maiden, Unicorn, Lion) into the marble Goddess plinth to unseal the hidden S.T.A.R.S. cache.',
    errorHint: 'The marble plinth locks tight. Check the memo in R.P.D. West Office.',
    icon: 'key',
    dials: [
      { label: 'LEFT SLOT', options: MEDALLIONS, initial: 0 },
      { label: 'CENTER SLOT', options: MEDALLIONS, initial: 0 },
      { label: 'RIGHT SLOT', options: MEDALLIONS, initial: 0 },
    ],
    solution: ['MAIDEN', 'UNICORN', 'LION'],
  },
  hospital_centrifuge_puzzle: {
    subtitle: 'St. Jude Hospital · Bio-Reagent Synthesis',
    title: 'St. Jude Bio-Sample Centrifuge',
    description:
      'Measure exact Alpha (4 mL), Beta (2 mL), and Gamma (6 mL) reagent doses to unlock the Quarantine trauma cache.',
    errorHint: 'Centrifuge imbalance detected! Check the Hospital Lobby reception formula.',
    icon: 'flask',
    dials: [
      { label: 'ALPHA (mL)', options: REAGENTS_ML, initial: 0 },
      { label: 'BETA (mL)', options: REAGENTS_ML, initial: 0 },
      { label: 'GAMMA (mL)', options: REAGENTS_ML, initial: 0 },
    ],
    solution: ['4 mL', '2 mL', '6 mL'],
  },
  castle_portrait_puzzle: {
    subtitle: 'Castle 2F Study · Bloodline Heraldry',
    title: 'Ashwood Bloodline Heraldry Lock',
    description:
      'Order the three House Ashwood ancestral relics from founder to heiress (Crown, Rose, Dagger) to unbar the 2F Royal Armory.',
    errorHint: 'The iron latch stays barred. Read Countess Vera’s Archive Transcript in this study.',
    icon: 'shield',
    dials: [
      { label: 'FOUNDER', options: HERALDRY, initial: 3 },
      { label: 'MATRON', options: HERALDRY, initial: 2 },
      { label: 'HEIRESS', options: HERALDRY, initial: 0 },
    ],
    solution: ['CROWN', 'ROSE', 'DAGGER'],
  },
  quarry_detonator_puzzle: {
    subtitle: 'Flooded Quarry Mine · Blasting Plunger',
    title: 'Quarry Blasting Detonator Box',
    description:
      'Arm Charge A (3), B (6), and C (2) fuses in exact blasting order to breach the blocked Quarry munitions alcove.',
    errorHint: 'Detonator misfire. Ask Smuggler Tomas in the Boathouse for the blasting sequence (3 - 6 - 2).',
    icon: 'flame',
    dials: [
      { label: 'CHARGE A', options: CHARGE_1_8, initial: 0 },
      { label: 'CHARGE B', options: CHARGE_1_8, initial: 0 },
      { label: 'CHARGE C', options: CHARGE_1_8, initial: 0 },
    ],
    solution: ['3', '6', '2'],
  },
  sewer_sluice_puzzle: {
    subtitle: 'Sub-City Sewers · Hydraulic Spillway',
    title: 'Drainage Sluice Pressure Console',
    description:
      'Equalize the West (4), Center (2), and East (5) drainage sluices to drain and unseal the flooded Sub-City Conduit gate.',
    errorHint: 'Sluice pressure jammed. Talk to Engineer Owen inside the Sewer Pump Station (4 - 2 - 5).',
    icon: 'waves',
    dials: [
      { label: 'WEST SLUICE', options: SLUICE_1_6, initial: 0 },
      { label: 'CENTER SLUICE', options: SLUICE_1_6, initial: 0 },
      { label: 'EAST SLUICE', options: SLUICE_1_6, initial: 0 },
    ],
    solution: ['4', '2', '5'],
  },
  villa_musicbox_puzzle: {
    subtitle: 'Seraphina Villa 4F · Grand Piano Box',
    title: 'Seraphina Sonata Music Box',
    description:
      'Align the three brass music cylinders with Seraphina’s parlor sonata (NOCTURNE · CRIMSON · WALTZ) to pop open the magnum & gemstone drawer.',
    errorHint: 'The brass pins snag out of tune. Check the sheet music in 3F Tea Parlor.',
    icon: 'music',
    dials: [
      { label: 'CYLINDER I', options: MUSIC_NOTES, initial: 1 },
      { label: 'CYLINDER II', options: MUSIC_NOTES, initial: 0 },
      { label: 'CYLINDER III', options: MUSIC_NOTES, initial: 3 },
    ],
    solution: ['NOCTURNE', 'CRIMSON', 'WALTZ'],
  },
  diner_jukebox_puzzle: {
    subtitle: 'Stag’s Head Diner · Relay Switchboard',
    title: 'Stag’s Head Jukebox Relay',
    description:
      'Enter the Diner Jukebox track code (B - 0 - 7) to trip the manager stash latch hidden behind the Wurlitzer panel.',
    errorHint: "Jukebox rejects the code. Check the Chef's coaster or ask Waitress Clara (B-07).",
    icon: 'disc',
    dials: [
      { label: 'BANK', options: JUKEBOX_BANKS, initial: 0 },
      { label: 'TENS', options: DIGITS, initial: 0 },
      { label: 'ONES', options: DIGITS, initial: 0 },
    ],
    solution: ['B', '0', '7'],
  },
  station_signal_puzzle: {
    subtitle: 'East Freight Yard · Track Interlock',
    title: 'Rail Dispatch Signal Interlock',
    description:
      'Set North (RED), Main (GREEN), and Siding (AMBER) signal lamps to unseal the East Freight Yard emergency locker.',
    errorHint: 'Relay fault! Speak to Dispatcher Nadia in the East Freight Yard (RED · GREEN · AMBER).',
    icon: 'train',
    dials: [
      { label: 'NORTH', options: SIGNAL_COLORS, initial: 2 },
      { label: 'MAIN', options: SIGNAL_COLORS, initial: 0 },
      { label: 'SIDING', options: SIGNAL_COLORS, initial: 1 },
    ],
    solution: ['RED', 'GREEN', 'AMBER'],
  },
  reactor_valve_puzzle: {
    subtitle: 'Bio-Research Tower 4F · Containment Core',
    title: 'Bio-Reactor Pressure Console',
    description:
      'Calibrate Primary (3), Coolant (1), and Purge (4) containment valves to unseal the 5F Rooftop Helipad Airlock.',
    errorHint: 'Pressure mismatch! Check the 3F Reactor Calibration Sheet (3 - 1 - 4).',
    icon: 'gauge',
    dials: [
      { label: 'PRIMARY', options: VALVE_1_5, initial: 0 },
      { label: 'COOLANT', options: VALVE_1_5, initial: 0 },
      { label: 'PURGE', options: VALVE_1_5, initial: 0 },
    ],
    solution: ['3', '1', '4'],
  },

  // ==================== 17 NEW RESIDENT EVIL PUZZLES ====================
  manor_piano_puzzle: {
    subtitle: 'Banquet Hall · Moonlight Sonata',
    title: 'Manor Grand Piano Sonata',
    description:
      'Strike the three opening bass-to-treble notes of Moonlight Sonata scratched inside the music desk: C#, D, then A.',
    errorHint: 'Disharmonious clunk. Etched sheet ink reads: C# · D · A.',
    icon: 'music',
    dials: [
      { label: 'KEY I', options: PIANO_KEYS, initial: 0 },
      { label: 'KEY II', options: PIANO_KEYS, initial: 0 },
      { label: 'KEY III', options: PIANO_KEYS, initial: 0 },
    ],
    solution: ['C#', 'D', 'A'],
  },
  b1_gene_sequencer_puzzle: {
    subtitle: 'Manor B1 Bio-Lab · Viral Strain Sequencer',
    title: 'Sub-Level Bio-Gene Sequencer',
    description:
      'Input the classic viral start-codon initiation triplet (Adenine · Thymine · Guanine) to open the refrigerated bio-cache.',
    errorHint: 'Sequencer rejected strand. Lab slate note states: Start Codon A - T - G.',
    icon: 'flask',
    dials: [
      { label: 'STRAND 1', options: DNA_BASES, initial: 1 },
      { label: 'STRAND 2', options: DNA_BASES, initial: 2 },
      { label: 'STRAND 3', options: DNA_BASES, initial: 0 },
    ],
    solution: ['A', 'T', 'G'],
  },
  greenhouse_herb_puzzle: {
    subtitle: 'Conservatory · Botanical Irrigation Manifold',
    title: 'Conservatory Irrigation Manifold',
    description:
      'Set the Greenhouse Spray (3 bar), Drain (1 bar), and Mist (2 bar) valves to flush the rusted herb & munitions drawer.',
    errorHint: 'Pipe pressure drops! Botanist tag reads: Spray 3 · Drain 1 · Mist 2.',
    icon: 'waves',
    dials: [
      { label: 'SPRAY', options: VALVE_1_5, initial: 0 },
      { label: 'DRAIN', options: VALVE_1_5, initial: 2 },
      { label: 'MIST', options: VALVE_1_5, initial: 4 },
    ],
    solution: ['3', '1', '2'],
  },
  cottage_lockbox_puzzle: {
    subtitle: 'Caretaker House 2F · Brass Padlock',
    title: "Caretaker's Brass Lockbox",
    description:
      'Set the three brass wheels to the Arklay Estate founding code carved under the floorboards: 1 - 9 - 8.',
    errorHint: 'The shackle refuses to pop. Check the scratched timber digits: 1 - 9 - 8.',
    icon: 'key',
    dials: [
      { label: 'WHEEL I', options: DIGITS, initial: 0 },
      { label: 'WHEEL II', options: DIGITS, initial: 0 },
      { label: 'WHEEL III', options: DIGITS, initial: 0 },
    ],
    solution: ['1', '9', '8'],
  },
  chapel_bell_puzzle: {
    subtitle: 'Old Ashwood Chapel · Requiem Belfry',
    title: 'Old Chapel Belfry Rope Shrine',
    description:
      'Pull the sanctuary ropes in evening liturgy order — deep TOLL, mid CHIME, and final KNELL — to unlatch the altar relic box.',
    errorHint: 'Muted iron rattle. Prayer card inscription reads: TOLL · CHIME · KNELL.',
    icon: 'music',
    dials: [
      { label: 'FIRST ROPE', options: BELL_CHIMES, initial: 3 },
      { label: 'SECOND ROPE', options: BELL_CHIMES, initial: 2 },
      { label: 'THIRD ROPE', options: BELL_CHIMES, initial: 0 },
    ],
    solution: ['TOLL', 'CHIME', 'KNELL'],
  },
  castle_wine_puzzle: {
    subtitle: 'Castle B1 Cellar · Sanguis Vintage',
    title: 'Sanguis Vintage Cellar Rack',
    description:
      'Match the cellar ledger tally for remaining crimson vintages — 4 Port, 7 Claret, 2 Maiden Reserve — to release the hidden wall cache.',
    errorHint: 'Rack latch locked tight. Cellar tally slate reads: 4 - 7 - 2.',
    icon: 'flask',
    dials: [
      { label: 'PORT', options: CHARGE_1_8, initial: 0 },
      { label: 'CLARET', options: CHARGE_1_8, initial: 0 },
      { label: 'RESERVE', options: CHARGE_1_8, initial: 0 },
    ],
    solution: ['4', '7', '2'],
  },
  castle_reliquary_puzzle: {
    subtitle: 'Castle 3F Reliquary · Sacred Triad',
    title: 'Three Saints Cathedral Reliquary',
    description:
      'Place the Sacred Relics into the cathedral niches from left to right: CHALICE of blood, CROWN of bone, SWORD of judgment.',
    errorHint: 'Niches remain sealed. Reliquary plaque: CHALICE · CROWN · SWORD.',
    icon: 'shield',
    dials: [
      { label: 'WEST NICHE', options: RELIQUARY_ITEMS, initial: 3 },
      { label: 'ALTAR', options: RELIQUARY_ITEMS, initial: 0 },
      { label: 'EAST NICHE', options: RELIQUARY_ITEMS, initial: 1 },
    ],
    solution: ['CHALICE', 'CROWN', 'SWORD'],
  },
  rpd_evidence_puzzle: {
    subtitle: 'R.P.D. West Office · Welcome Desk',
    title: 'R.P.D. Leon Rookie Desk Lock',
    description:
      'Crack the three-letter prank padlock left on Leon’s new desk by spelling fellow officers’ initials: N - E - D.',
    errorHint: 'The steel padlock holds fast. Remember the R.P.D. rookie prank initials: N · E · D.',
    icon: 'key',
    dials: [
      { label: 'LEFT DIAL', options: RPD_DESK_LETTERS, initial: 0 },
      { label: 'MID DIAL', options: RPD_DESK_LETTERS, initial: 0 },
      { label: 'RIGHT DIAL', options: RPD_DESK_LETTERS, initial: 0 },
    ],
    solution: ['N', 'E', 'D'],
  },
  rpd_stars_terminal_puzzle: {
    subtitle: 'R.P.D. 2F S.T.A.R.S. · Encrypted Workstation',
    title: 'S.T.A.R.S. Armory Terminal',
    description:
      'Select the three hardware dongle authentication characters stamped on the S.T.A.R.S. badge key (U - S - B) to unlock the weapon drawer.',
    errorHint: 'ACCESS DENIED. Check the three-letter port dongle ID: U - S - B.',
    icon: 'shield',
    dials: [
      { label: 'PORT 1', options: STARS_TOKENS, initial: 0 },
      { label: 'PORT 2', options: STARS_TOKENS, initial: 1 },
      { label: 'PORT 3', options: STARS_TOKENS, initial: 2 },
    ],
    solution: ['U', 'S', 'B'],
  },
  hospital_pharmacy_puzzle: {
    subtitle: 'St. Jude 3F Pharmacy · Narcotics Safe',
    title: 'Hospital 3F Cold-Storage Vault',
    description:
      'Key in the three-digit pharmaceutical vault PIN written on the nurse clipboard: 9 - 3 - 7.',
    errorHint: 'Invalid PIN beep! Sticky note on fridge door says: 9 - 3 - 7.',
    icon: 'flask',
    dials: [
      { label: 'DIGIT I', options: DIGITS, initial: 0 },
      { label: 'DIGIT II', options: DIGITS, initial: 0 },
      { label: 'DIGIT III', options: DIGITS, initial: 0 },
    ],
    solution: ['9', '3', '7'],
  },
  hospital_director_safe_puzzle: {
    subtitle: 'St. Jude 8F Director · Wall Safe',
    title: 'Hospital 8F Director Wall Safe',
    description:
      'Rotate the dial through the confidential quarantine headcount numbers: 28 left, 14 right, 06 left.',
    errorHint: 'Tumblers slip cleanly past the notch. Director logbook reads: 28 - 14 - 06.',
    icon: 'key',
    dials: [
      { label: 'TURN LEFT', options: SAFE_NUMS, initial: 0 },
      { label: 'TURN RIGHT', options: SAFE_NUMS, initial: 2 },
      { label: 'TURN LEFT', options: SAFE_NUMS, initial: 4 },
    ],
    solution: ['28', '14', '06'],
  },
  station_clockwork_puzzle: {
    subtitle: 'Central Station 7F · Belfry Gear Console',
    title: 'Station 7F Belfry Gear Console',
    description:
      'Synchronize the frozen tower clockwork to the final evacuation train departure: XI : 45 AM.',
    errorHint: 'Escapement ratchet jams. Brass timetable plaque reads: XI : 45 AM.',
    icon: 'clock',
    dials: [
      { label: 'HOUR', options: CLOCK_HOURS_AM, initial: 0 },
      { label: 'MINUTE', options: MINUTES, initial: 0 },
      { label: 'MERIDIEM', options: MERIDIEM, initial: 1 },
    ],
    solution: ['XI', '45', 'AM'],
  },
  villa_boudoir_puzzle: {
    subtitle: 'Seraphina Villa 8F · Aristocrat Keepsake',
    title: 'Lady Seraphina Vanity Keepsake',
    description:
      'Set the three velvet clasps in order of Lady Seraphina’s portrait attire: Crimson ROSE, pale PEARL, and black VEIL.',
    errorHint: 'Gilded clasp stays shut. Portrait inscription reads: ROSE · PEARL · VEIL.',
    icon: 'shield',
    dials: [
      { label: 'CLASP I', options: VANITY_GEMS, initial: 3 },
      { label: 'CLASP II', options: VANITY_GEMS, initial: 4 },
      { label: 'CLASP III', options: VANITY_GEMS, initial: 0 },
    ],
    solution: ['ROSE', 'PEARL', 'VEIL'],
  },
  boathouse_compass_puzzle: {
    subtitle: 'Old Timber Boathouse · Smuggler Navigation',
    title: 'Smuggler Brass Pelorus Compass',
    description:
      'Plot the smuggler skiff bearings around the frozen ice reef: North-West (NW), South-East (SE), then North-East (NE).',
    errorHint: 'Brass needle locks! Chart pencil line traces: NW -> SE -> NE.',
    icon: 'compass',
    dials: [
      { label: 'LEG 1', options: COMPASS_DIRS, initial: 0 },
      { label: 'LEG 2', options: COMPASS_DIRS, initial: 2 },
      { label: 'LEG 3', options: COMPASS_DIRS, initial: 4 },
    ],
    solution: ['NW', 'SE', 'NE'],
  },
  gas_station_pump_puzzle: {
    subtitle: 'Ember Service Garage · Fuel Cutoff',
    title: 'Ember Service Fuel Cutoff Panel',
    description:
      'Match the emergency shutoff breaker code painted on the oil-bay pillar (1 - 4 - 8) to unlatch the garage supply chest.',
    errorHint: 'Breaker trips! Stenciled digits on fuel pillar read: 1 - 4 - 8.',
    icon: 'flame',
    dials: [
      { label: 'BAY 1', options: DIGITS, initial: 0 },
      { label: 'BAY 2', options: DIGITS, initial: 0 },
      { label: 'RESERVE', options: DIGITS, initial: 0 },
    ],
    solution: ['1', '4', '8'],
  },
  annex_cryo_puzzle: {
    subtitle: 'Umbrella Cryo-Annex · Stasis Override',
    title: 'Cryo-Annex Containment Airlock',
    description:
      'Enter the 3-digit cryogenic stasis temperature target (-196°C) as 1 - 9 - 6 to unseal the Umbrella research supply pod.',
    errorHint: 'Containment fault. Cryo-tube warning label states: Liquid Nitrogen 1 - 9 - 6.',
    icon: 'gauge',
    dials: [
      { label: 'SECTOR', options: DIGITS, initial: 0 },
      { label: 'CHAMBER', options: DIGITS, initial: 0 },
      { label: 'CYCLE', options: DIGITS, initial: 0 },
    ],
    solution: ['1', '9', '6'],
  },
  miranda_altar_puzzle: {
    subtitle: 'Miranda Sanctum · Megamycete Triad',
    title: 'Megamycete Four-Vessel Offering',
    description:
      'Set the three ritual pedestals from left to right: WING of Miranda, ROSE of Seraphina, CHALICE of Ashwood.',
    errorHint: 'Fungal tendrils hiss shut. Sanctum altar relief reads: WING · ROSE · CHALICE.',
    icon: 'flame',
    dials: [
      { label: 'NORTH', options: MIRANDA_VESSELS, initial: 4 },
      { label: 'WEST', options: MIRANDA_VESSELS, initial: 3 },
      { label: 'EAST', options: MIRANDA_VESSELS, initial: 0 },
    ],
    solution: ['WING', 'ROSE', 'CHALICE'],
  },

  // ==================== 16 NEW REGIONAL EXPANSION PUZZLES ====================
  sawmill_switch_puzzle: {
    subtitle: 'Abandoned Timber Mill · Saw Switchgear',
    title: 'Sawmill Breaker Load Box',
    description:
      'Set the heavy timber saw breaker to 30A, toggle ON, and select Line B4 to drop the magnetic gate clamp to the Hydro-Dam.',
    errorHint: 'Breaker trips back! Check Ranger Garrett’s log in Ranger Outpost (30A · ON · B4).',
    icon: 'gauge',
    dials: [
      { label: 'AMP RATING', options: AMPS, initial: 0 },
      { label: 'RELAY', options: SWITCH_STATES, initial: 0 },
      { label: 'FEED LINE', options: LINES, initial: 0 },
    ],
    solution: ['30A', 'ON', 'B4'],
  },
  dam_turbine_puzzle: {
    subtitle: 'Dam Control Room · Hydro Intake Console',
    title: 'Hydro-Turbine Spillway Gate',
    description:
      'Prime Intake Bank RED-4, set Valve OPEN, and lock Turbine Head at 60 to restore the Alpine Cable-Car lift.',
    errorHint: 'Hydraulic fault! Inspect the Flooded Hydro-Turbine Vault telemetry or set RED-4 · OPEN · 60.',
    icon: 'waves',
    dials: [
      { label: 'INTAKE BANK', options: TURBINE_BANKS, initial: 0 },
      { label: 'SPILLWAY', options: GATE_STATES, initial: 0 },
      { label: 'TURBINE RPM', options: RPM_TARGETS, initial: 0 },
    ],
    solution: ['RED-4', 'OPEN', '60'],
  },
  observatory_star_puzzle: {
    subtitle: 'Summit Observatory 2F · Orrery Dome',
    title: 'Alpine Brass Astrolabe',
    description:
      'Align the dome eyepiece onto constellation ORION, Magnitude VIII, facing True North (N) to release the Relic Case.',
    errorHint: 'Brass gears bind! Check Dr. Harlan’s Almanac in the Conservatory (ORION · VIII · N).',
    icon: 'compass',
    dials: [
      { label: 'CONSTELLATION', options: STAR_CONSTELLATIONS, initial: 1 },
      { label: 'MAGNITUDE', options: ROMAN_HOURS, initial: 0 },
      { label: 'AZIMUTH', options: COMPASS_DIRS, initial: 3 },
    ],
    solution: ['ORION', 'VIII', 'N'],
  },
  greenhouse_mist_puzzle: {
    subtitle: 'Spencer Conservatory · Hydro-Fume Panel',
    title: 'Botanical Spore Antidote Mixer',
    description:
      'Blend 5 mL solvent through GREEN reagent line with 3 purge pulses to neutralize the Herbarium vault seal.',
    errorHint: 'Bio-fume pressure uneven! Mix 5 mL · GREEN · 3.',
    icon: 'flask',
    dials: [
      { label: 'SOLVENT DOSE', options: REAGENTS_ML, initial: 0 },
      { label: 'REAGENT LINE', options: BOTANIC_VALVES, initial: 1 },
      { label: 'PURGE PULSE', options: VALVE_1_5, initial: 0 },
    ],
    solution: ['5 mL', 'GREEN', '3'],
  },
  monastery_organ_puzzle: {
    subtitle: 'St. Jude Monastery · Pipe Organ Console',
    title: 'Monastery Choir Pipe Organ',
    description:
      'Pull Stop III, depress the REQUIEM pedal, and sound Bass Note G to roll back the Sanctuary Crypt grille.',
    errorHint: 'Discordant wheeze from the pipes. Match hymn folio: III · REQUIEM · G.',
    icon: 'music',
    dials: [
      { label: 'CHOIR STOP', options: ROMAN_HOURS, initial: 0 },
      { label: 'LITURGY', options: MUSIC_NOTES, initial: 0 },
      { label: 'BASS PIPE', options: PIANO_KEYS, initial: 0 },
    ],
    solution: ['III', 'REQUIEM', 'G'],
  },
  mausoleum_coffin_puzzle: {
    subtitle: 'Glacial Ice Mausoleum · Sarcophagus Lock',
    title: 'Abbot Sepulcher Relic Lock',
    description:
      'Press the carved burial sigils in rank order — CROWN, CHALICE, SWORD — to slide open the icy sarcophagus cache.',
    errorHint: 'Frost-welded stone will not budge. Engraved epitaph reads: CROWN · CHALICE · SWORD.',
    icon: 'shield',
    dials: [
      { label: 'HEAD SEAL', options: HERALDRY, initial: 1 },
      { label: 'HEART SEAL', options: HERALDRY, initial: 0 },
      { label: 'FOOT SEAL', options: RELIQUARY_ITEMS, initial: 3 },
    ],
    solution: ['CROWN', 'CHALICE', 'SWORD'],
  },
  ossuary_skull_puzzle: {
    subtitle: 'Deep Catacomb B2 · Bone Reliquary',
    title: 'B2 Catacomb Ossuary Pedestal',
    description:
      'Socket the SKULL idol cast in GOLD into Alcove IX to claim the Monastery Crest & heavy munitions.',
    errorHint: 'Bone jaws snap shut! Check the inscription etched behind the ossuary pillar: SKULL · GOLD · IX.',
    icon: 'key',
    dials: [
      { label: 'IDOL', options: BEASTS, initial: 0 },
      { label: 'FINISH', options: OSSUARY_MODS, initial: 2 },
      { label: 'ALCOVE', options: ROMAN_HOURS, initial: 0 },
    ],
    solution: ['SKULL', 'GOLD', 'IX'],
  },
  carnival_ticket_puzzle: {
    subtitle: 'Abandoned Winter Carnival · Booth',
    title: 'Midway Prize Booth Turnstile',
    description:
      'Punch Stub 07, RED stripe, Tier C into the jammed brass ticket dispenser to pop open the Circus Strongbox.',
    errorHint: 'Gears jam! Read the carnival barker’s torn ledger in the Ferryman Cabin: 07 · RED · C.',
    icon: 'disc',
    dials: [
      { label: 'BOOTH NO.', options: ['04', '07', '11', '19'], initial: 0 },
      { label: 'BAND', options: COLOR_TAGS, initial: 1 },
      { label: 'TIER', options: TICKET_TIERS, initial: 0 },
    ],
    solution: ['07', 'RED', 'C'],
  },
  funhouse_mirror_puzzle: {
    subtitle: 'Hall of Pale Mirrors · Illusion Dial',
    title: 'Mirror Maze Kaleidoscope Lock',
    description:
      'Rotate the gilded glass to STAR emblem, Pillar III, angled SW to open the backstage Big-Top service door.',
    errorHint: 'Reflections fracture wrong! Align STAR · III · SW.',
    icon: 'compass',
    dials: [
      { label: 'MOTIF', options: CARNIVAL_TOKENS, initial: 0 },
      { label: 'PILLAR', options: ROMAN_HOURS, initial: 0 },
      { label: 'BEARING', options: COMPASS_DIRS, initial: 0 },
    ],
    solution: ['STAR', 'III', 'SW'],
  },
  cannery_conveyor_puzzle: {
    subtitle: 'Saltwater Cannery · Packing Sluice',
    title: 'Cannery Conveyor Gate Panel',
    description:
      'Balance Press 4, Cold Brine 2, and Hoist 6 to unbolt the iron smugglers’ cellar bulkhead.',
    errorHint: 'Conveyor stalls! Stenciled tallies on the cannery crate read: 4 - 2 - 6.',
    icon: 'waves',
    dials: [
      { label: 'PRESS', options: CHARGE_1_8, initial: 0 },
      { label: 'BRINE', options: CHARGE_1_8, initial: 0 },
      { label: 'HOIST', options: CHARGE_1_8, initial: 0 },
    ],
    solution: ['4', '2', '6'],
  },
  lighthouse_prism_puzzle: {
    subtitle: 'Stone Lighthouse 3F · Fresnel Beacon',
    title: 'Fresnel Reef Beacon Apparatus',
    description:
      'Set Fog Azimuth SE, Flash Interval 14, through PEARL lens to unlock the Keeper’s Master Vault.',
    errorHint: 'Mirror drum clicks out of arc! Keeper logbook lists: SE · 14 · PEARL.',
    icon: 'flame',
    dials: [
      { label: 'BEARING', options: COMPASS_DIRS, initial: 0 },
      { label: 'INTERVAL', options: SAFE_NUMS, initial: 0 },
      { label: 'LENS', options: PRISM_LENSES, initial: 2 },
    ],
    solution: ['SE', '14', 'PEARL'],
  },
  kendo_safe_puzzle: {
    subtitle: 'Kendo Gun Shop · Armory Safe',
    title: "Robert Kendo's Custom Gun Safe",
    description:
      'Dial Robert Kendo’s S.T.A.R.S. proofing combo — 06 left, 12 right, 28 left — to unlatch his magnum cache.',
    errorHint: 'Heavy steel bolts hold fast! Check Kendo’s counter receipt: 06 · 12 · 28.',
    icon: 'key',
    dials: [
      { label: 'LEFT', options: SAFE_NUMS, initial: 4 },
      { label: 'RIGHT', options: SAFE_NUMS, initial: 0 },
      { label: 'LEFT', options: SAFE_NUMS, initial: 1 },
    ],
    solution: ['06', '12', '28'],
  },
  clocktower_gear_puzzle: {
    subtitle: 'St. Michael Clocktower 3F · Belfry',
    title: 'St. Michael Grand Carillon Drive',
    description:
      'Set the towering city chime mechanism to XI : 30 AM to release the Clocktower Rooftop keybox.',
    errorHint: 'Bronze gears snag! Bellkeeper slate notes the quarantine curfew: XI · AM · 30.',
    icon: 'clock',
    dials: [
      { label: 'HOUR', options: CLOCK_HOURS_AM, initial: 0 },
      { label: 'MERIDIEM', options: MERIDIEM, initial: 1 },
      { label: 'MINUTE', options: MINUTES, initial: 0 },
    ],
    solution: ['XI', 'AM', '30'],
  },
  subway_breaker_puzzle: {
    subtitle: 'Raccoon Metro B1 · Traction Substation',
    title: 'Subway Third-Rail Switchboard',
    description:
      'Route Line B, Track 04, Signal GREEN to clear the electrified bulkhead into Umbrella Service Tunnel.',
    errorHint: 'Third-rail arc! Check the Metro Station platform notice: B · 04 · GREEN.',
    icon: 'train',
    dials: [
      { label: 'LINE', options: SUBWAY_ROUTES, initial: 0 },
      { label: 'TRACK', options: ['01', '02', '04', '06'], initial: 0 },
      { label: 'SIGNAL', options: SUBWAY_LIGHTS, initial: 0 },
    ],
    solution: ['B', '04', 'GREEN'],
  },
  nest_sequencer_puzzle: {
    subtitle: 'NEST B1 West Biolab · Vaccine Synthesis',
    title: 'NEST Cryo-Synthesis Antigen Mixer',
    description:
      'Sequence Antigen Base G · T · C to synthesize the cryo-stabilizer and release the NEST Omega Key.',
    errorHint: 'Synthesis failed! Check Dr. Vance’s Lab Terminal (G · T · C).',
    icon: 'flask',
    dials: [
      { label: 'BASE 1', options: DNA_BASES, initial: 0 },
      { label: 'BASE 2', options: DNA_BASES, initial: 0 },
      { label: 'BASE 3', options: DNA_BASES, initial: 0 },
    ],
    solution: ['G', 'T', 'C'],
  },
  nest_omega_cipher_puzzle: {
    subtitle: 'NEST Subzero B2 · Evac Override Core',
    title: 'NEST Master Evacuation Cipher',
    description:
      'Enter Sector 7, Project EAGLE, Clearance IX to compile the Master Evacuation Cipher for the 5F Bio-Tower Finale.',
    errorHint: 'Cipher rejected! Check the B2 Subzero Blackbox file: 7 · EAGLE · IX.',
    icon: 'shield',
    dials: [
      { label: 'SECTOR', options: CHARGE_1_8, initial: 0 },
      { label: 'PROJECT', options: BEASTS, initial: 2 },
      { label: 'CLEARANCE', options: ROMAN_HOURS, initial: 0 },
    ],
    solution: ['7', 'EAGLE', 'IX'],
  },
};

function renderPuzzleIcon(icon: DialPuzzleSpec['icon']) {
  switch (icon) {
    case 'clock':
      return <Clock className="h-5 w-5 text-amber-400" />;
    case 'compass':
      return <Compass className="h-5 w-5 text-amber-400" />;
    case 'radio':
      return <Radio className="h-5 w-5 text-amber-400" />;
    case 'key':
      return <KeyRound className="h-5 w-5 text-amber-400" />;
    case 'flask':
      return <FlaskConical className="h-5 w-5 text-emerald-400" />;
    case 'shield':
      return <Shield className="h-5 w-5 text-red-400" />;
    case 'flame':
      return <Flame className="h-5 w-5 text-orange-400" />;
    case 'waves':
      return <Waves className="h-5 w-5 text-emerald-400" />;
    case 'music':
      return <Music className="h-5 w-5 text-amber-300" />;
    case 'disc':
      return <Disc3 className="h-5 w-5 text-amber-400" />;
    case 'train':
      return <TrainFront className="h-5 w-5 text-sky-400" />;
    default:
      return <Gauge className="h-5 w-5 text-emerald-400" />;
  }
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({ puzzleId, onSolve, onClose }) => {
  const spec = PUZZLE_SPECS[puzzleId];
  const [indices, setIndices] = useState<[number, number, number]>(() => [
    spec.dials[0].initial ?? 0,
    spec.dials[1].initial ?? 0,
    spec.dials[2].initial ?? 0,
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cycle = (dialIdx: 0 | 1 | 2, delta: number) => {
    const len = spec.dials[dialIdx].options.length;
    setErrorMsg(null);
    setIndices((prev) => {
      const next = [...prev] as [number, number, number];
      next[dialIdx] = (next[dialIdx] + delta + len) % len;
      return next;
    });
  };

  const handleAttempt = () => {
    const val0 = spec.dials[0].options[indices[0]];
    const val1 = spec.dials[1].options[indices[1]];
    const val2 = spec.dials[2].options[indices[2]];
    if (val0 === spec.solution[0] && val1 === spec.solution[1] && val2 === spec.solution[2]) {
      onSolve(puzzleId);
    } else {
      setErrorMsg(spec.errorHint);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-4">
      <div className="w-full max-w-lg border border-amber-500/45 bg-[#080c11] p-6 text-zinc-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            {renderPuzzleIcon(spec.icon)}
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-amber-400 uppercase">
                {spec.subtitle}
              </div>
              <h2 className="text-lg font-bold tracking-wide text-white">{spec.title}</h2>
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

        <p className="mt-3 text-xs leading-relaxed text-zinc-400">{spec.description}</p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {([0, 1, 2] as const).map((dialIdx) => {
            const dial = spec.dials[dialIdx];
            return (
              <DialCard
                key={dial.label}
                label={dial.label}
                value={dial.options[indices[dialIdx]]}
                onPrev={() => cycle(dialIdx, -1)}
                onNext={() => cycle(dialIdx, 1)}
              />
            );
          })}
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
