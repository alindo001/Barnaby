import { LevelTheme } from '../types/game';

export const THEMES: Record<string, LevelTheme> = {
  meadow: {
    id: 'meadow',
    name: 'Green Meadows',
    skyColorTop: '#38BDF8',
    skyColorBottom: '#BAE6FD',
    cloudColor: '#FFFFFF',
    mountainColor: '#6EE7B7',
    platformFill: '#4ADE80',
    platformTop: '#22C55E',
    platformBorder: '#16A34A',
    accentColor: '#F59E0B'
  },
  cavern: {
    id: 'cavern',
    name: 'Crystal Cavern',
    skyColorTop: '#1E1B4B',
    skyColorBottom: '#312E81',
    cloudColor: '#4338CA',
    mountainColor: '#3730A3',
    platformFill: '#6366F1',
    platformTop: '#818CF8',
    platformBorder: '#4F46E5',
    accentColor: '#A855F7'
  },
  lava: {
    id: 'lava_core',
    name: 'Molten Core',
    skyColorTop: '#450A0A',
    skyColorBottom: '#7F1D1D',
    cloudColor: '#991B1B',
    mountainColor: '#B91C1C',
    platformFill: '#78350F',
    platformTop: '#D97706',
    platformBorder: '#92400E',
    accentColor: '#EF4444',
    magmaGlow: 'rgba(239, 68, 68, 0.45)',
    emberColor: '#FDE047'
  },
  sky: {
    id: 'celestial_sky',
    name: 'Celestial Skyway',
    skyColorTop: '#3B0764',
    skyColorBottom: '#F472B6',
    cloudColor: '#FDE68A',
    mountainColor: '#BE185D',
    platformFill: '#38BDF8',
    platformTop: '#E0F2FE',
    platformBorder: '#0284C7',
    accentColor: '#FBBF24'
  },
  castle: {
    id: 'medieval_castle',
    name: 'Midnight Citadel',
    skyColorTop: '#0F172A',
    skyColorBottom: '#1E293B',
    cloudColor: '#334155',
    mountainColor: '#1E293B',
    platformFill: '#475569',
    platformTop: '#94A3B8',
    platformBorder: '#334155',
    accentColor: '#FBBF24'
  },
  cyber: {
    id: 'cyber_station',
    name: 'Neon Cyber-Station',
    skyColorTop: '#050D1A',
    skyColorBottom: '#0F172A',
    cloudColor: '#1E293B',
    mountainColor: '#0E7490',
    platformFill: '#1E293B',
    platformTop: '#06B6D4',
    platformBorder: '#0891B2',
    accentColor: '#38BDF8',
    neonCyan: '#38BDF8',
    neonMagenta: '#EC4899',
    neonPurple: '#818CF8',
    gridLineColor: 'rgba(56, 189, 248, 0.3)'
  },
  reef: {
    id: 'coral_reef',
    name: 'Aquamarine Reef',
    skyColorTop: '#082F49',
    skyColorBottom: '#0284C7',
    cloudColor: '#BAE6FD',
    mountainColor: '#0369A1',
    platformFill: '#0D9488',
    platformTop: '#2DD4BF',
    platformBorder: '#0F766E',
    accentColor: '#38BDF8',
    bioluminescence: '#5EEAD4',
    bubbleColor: 'rgba(224, 242, 254, 0.72)',
    coralGlow: 'rgba(244, 114, 182, 0.4)'
  },
  desert: {
    id: 'twilight_dunes',
    name: 'Twilight Dunes',
    skyColorTop: '#140508',
    skyColorBottom: '#5B220B',
    cloudColor: 'rgba(251, 191, 36, 0.22)',
    mountainColor: '#2E1005',
    platformFill: '#23120B',
    platformTop: '#F59E0B',
    platformBorder: '#9A3412',
    accentColor: '#06B6D4'
  },
  tundra: {
    id: 'frostbite_tundra',
    name: 'Frostbite Tundra',
    skyColorTop: '#0C4A6E',
    skyColorBottom: '#38BDF8',
    cloudColor: '#F0F9FF',
    mountainColor: '#0369A1',
    platformFill: '#0EA5E9',
    platformTop: '#E0F2FE',
    platformBorder: '#0284C7',
    accentColor: '#7DD3FC',
    auroraGreen: 'rgba(52, 211, 153, 0.38)',
    auroraCyan: 'rgba(56, 189, 248, 0.45)',
    iceShimmer: '#F0F9FF'
  },
  toxic: {
    id: 'toxic_bayou',
    name: 'Toxic Bayou',
    skyColorTop: '#052E16',
    skyColorBottom: '#166534',
    cloudColor: '#86EFAC',
    mountainColor: '#14532D',
    platformFill: '#3F6212',
    platformTop: '#84CC16',
    platformBorder: '#365314',
    accentColor: '#A3E635'
  },
  twilight: {
    id: 'twilight_eclipse',
    name: 'Twilight Eclipse',
    skyColorTop: '#0B071E',
    skyColorBottom: '#4C1D95',
    cloudColor: '#C084FC',
    mountainColor: '#2E1065',
    platformFill: '#3B0764',
    platformTop: '#A855F7',
    platformBorder: '#6B21A8',
    accentColor: '#F472B6'
  },
  neonNight: {
    id: 'neon_night',
    name: 'Neon Night',
    skyColorTop: '#060312',
    skyColorBottom: '#240647',
    cloudColor: '#FF007F',
    mountainColor: '#0E0728',
    platformFill: '#0D1117',
    platformTop: '#00F0FF',
    platformBorder: '#FF007F',
    accentColor: '#00F0FF',
    neonCyan: '#00F0FF',
    neonMagenta: '#FF007F',
    neonPurple: '#A855F7',
    neonYellow: '#FFE600',
    gridLineColor: 'rgba(0, 240, 255, 0.35)',
    sunColor: '#FF007F'
  },
  space: {
    id: 'space_station',
    name: 'Cosmic Deep Space',
    skyColorTop: '#02000A',
    skyColorBottom: '#0A051E',
    cloudColor: '#7C3AED',
    mountainColor: '#120A2A',
    platformFill: '#0B0F19',
    platformTop: '#38BDF8',
    platformBorder: '#818CF8',
    accentColor: '#38BDF8',
    spaceVoid: '#010008',
    spaceNebula1: 'rgba(124, 58, 237, 0.28)',
    spaceNebula2: 'rgba(56, 189, 248, 0.22)',
    spaceStarColor: '#F8FAFC'
  },
  volcano: {
    id: 'volcano_inferno',
    name: 'Infernal Volcano',
    skyColorTop: '#0F0303',
    skyColorBottom: '#3D0707',
    cloudColor: '#7F1D1D',
    mountainColor: '#260606',
    platformFill: '#1C1917',   // Basalt obsidian rock
    platformTop: '#EA580C',    // Scorched magma crust
    platformBorder: '#DC2626', // Crimson molten edge
    accentColor: '#F97316',    // Blazing orange
    magmaGlow: 'rgba(239, 68, 68, 0.45)',
    emberColor: '#FDE047'
  },
  glacier: {
    id: 'glacial_aurora',
    name: 'Borealis Glacier',
    skyColorTop: '#020617',
    skyColorBottom: '#0A2540',
    cloudColor: '#38BDF8',
    mountainColor: '#0F172A',
    platformFill: '#0F2038',   // Deep permafrost bedrock
    platformTop: '#7DD3FC',    // Frosted crystalline ice cap
    platformBorder: '#0284C7', // Vivid cryo-blue border
    accentColor: '#38BDF8',    // Electric aurora cyan
    auroraGreen: 'rgba(16, 185, 129, 0.4)',
    auroraCyan: 'rgba(6, 182, 212, 0.45)',
    auroraPurple: 'rgba(168, 85, 247, 0.35)',
    frostGlow: 'rgba(56, 189, 248, 0.45)',
    iceShimmer: '#E0F2FE'
  },
  deepSea: {
    id: 'deep_sea',
    name: 'Abyssal Deep Sea',
    skyColorTop: '#020B14',      // Deep midnight abyss
    skyColorBottom: '#042A42',   // Sunken ocean trench
    cloudColor: 'rgba(34, 211, 238, 0.25)', // Ambient bioluminescent mist
    mountainColor: '#031E30',   // Sunken trench silhouettes / coral ridges
    platformFill: '#062033',    // Sunken coral bedrock
    platformTop: '#06B6D4',     // Phosphorescent turquoise sea bed
    platformBorder: '#0284C7',  // Oceanic cerulean border
    accentColor: '#22D3EE',     // Bioluminescent cyan
    waterColor: 'rgba(6, 78, 119, 0.35)', // Ambient water overlay
    bioluminescence: '#38BDF8',
    bubbleColor: 'rgba(186, 230, 253, 0.7)',
    coralGlow: 'rgba(45, 212, 191, 0.45)'
  },
  medievalCastle: {
    id: 'medieval_castle',
    name: 'Gothic Castle Keep',
    skyColorTop: '#080612',      // Deep midnight gothic void
    skyColorBottom: '#1E1532',   // Ominous twilight plum/violet horizon
    cloudColor: '#2C2244',       // Heavy rolling thunderhead clouds
    mountainColor: '#120D22',    // Distant mountain crags & gothic spires
    platformFill: '#24222E',     // Weathered fortress ashlar stone masonry
    platformTop: '#78350F',      // Carved timber & stone battlement flagstones
    platformBorder: '#1A1824',   // Iron-reinforced mortar seams
    accentColor: '#F59E0B',      // Royal heraldic amber gold
    torchGlow: 'rgba(245, 158, 11, 0.45)', // Warm flickering brazier light
    bannerRed: '#991B1B',        // Royal crimson heraldry banner
    bannerGold: '#FBBF24',       // Gilded gold tassels and embroidery
    ironTrim: '#475569',         // Cast iron portcullis bars & brackets
    stainedGlass: '#818CF8'      // Cathedral rosette window glow
  },
  clockworkCore: {
    id: 'clockwork_core',
    name: 'Clockwork Cogworks',
    skyColorTop: '#0C0806',      // Soot & boiler-smoke shadowed ceiling
    skyColorBottom: '#26160C',   // Ambient warm copper and lantern glow
    cloudColor: 'rgba(217, 119, 6, 0.18)', // Swirling steam vents & copper fumes
    mountainColor: '#160E08',    // Distant colossal clockwork spires and gear silhouettes
    platformFill: '#1A120D',     // Heavy cast-iron chassis and boiler plating
    platformTop: '#B45309',      // Burnished antique brass track with cog teeth
    platformBorder: '#652B09',   // Riveted dark copper casing
    accentColor: '#F59E0B',      // Glowing amber dial & pressure indicator
    brassGear: '#D97706',        // Precision-machined clockwork brass
    copperPipe: '#EA580C',       // High-pressure steam pipework
    steamGlow: 'rgba(254, 240, 199, 0.45)', // Pressurized steam plume glow
    amberDial: '#FBBF24'         // Illuminated manometer meter
  },
  prismaticSanctum: {
    id: 'prismatic_sanctum',
    name: 'Prismatic Geode Sanctum',
    skyColorTop: '#070312',      // Deep midnight amethyst void
    skyColorBottom: '#22083A',   // Ambient glowing purple cavern horizon
    cloudColor: 'rgba(168, 85, 247, 0.22)', // Shimmering luminous crystal dust mist
    mountainColor: '#120526',    // Distant subterranean crystal stalactites & cavern silhouettes
    platformFill: '#130C22',     // Dark polished obsidian & amethyst bedrock
    platformTop: '#A855F7',      // Radiant glowing amethyst crystal cap
    platformBorder: '#6B21A8',   // Deep royal violet faceted border
    accentColor: '#00F0FF',      // Electric cyan refraction glint
    crystalCyan: '#06B6D4',      // Vibrant turquoise crystal refraction
    crystalPurple: '#C084FC',    // Luminous amethyst crystal facet
    crystalPink: '#F43F5E',      // Rose quartz crystal accent
    crystalGold: '#FBBF24',      // Golden citrine core
    geodeGlow: 'rgba(168, 85, 247, 0.45)', // Pulsating geode interior light
    sparkleColor: '#E0F2FE'      // Prismatic sparkle reflection
  },
  twilightDunes: {
    id: 'twilight_dunes',
    name: 'Twilight Dunes',
    skyColorTop: '#140508',      // Deep twilight indigo & plum dusk
    skyColorBottom: '#5B220B',   // Warm desert horizon glowing with sunset amber
    cloudColor: 'rgba(251, 191, 36, 0.22)', // Shimmering golden desert dust & heat haze
    mountainColor: '#2E1005',    // Distant shifting sand dunes & sandstone mesas
    platformFill: '#23120B',     // Ancient chiseled sandstone bedrock
    platformTop: '#F59E0B',      // Warm sun-baked golden sand crest
    platformBorder: '#9A3412',   // Carved terracotta & sandstone rim
    accentColor: '#06B6D4',      // Desert oasis turquoise & lapis lazuli
    sandGold: '#FBBF24',         // Sparkling golden silica
    ruinTerracotta: '#C2410C',   // Sun-baked terracotta & clay bricks
    hieroglyphGold: '#FDE68A',   // Gilded hieroglyphic inscriptions
    oasisTurquoise: '#22D3EE',   // Pure oasis spring turquoise
    sunColor: '#EA580C',         // Giant glowing twilight desert sun
    duneShadow: '#1A0C06'        // Deep shadow
  },
  sunsetOasis: {
    id: 'sunset_oasis',
    name: 'Golden Sunset Oasis',
    skyColorTop: '#2E1065',
    skyColorBottom: '#EA580C',
    cloudColor: 'rgba(253, 224, 71, 0.28)',
    mountainColor: '#7C2D12',
    platformFill: '#451A03',
    platformTop: '#FBBF24',
    platformBorder: '#D97706',
    accentColor: '#14B8A6',
    sandGold: '#FDE047',
    ruinTerracotta: '#EA580C',
    hieroglyphGold: '#FEF08A',
    oasisTurquoise: '#2DD4BF',
    sunColor: '#FDE047',
    duneShadow: '#290D04'
  },
  permafrost: {
    id: 'permafrost_cavern',
    name: 'Permafrost Crystal Vault',
    skyColorTop: '#020B1F',
    skyColorBottom: '#0E3A5E',
    cloudColor: '#67E8F9',
    mountainColor: '#0C2D48',
    platformFill: '#082032',
    platformTop: '#A5F3FC',
    platformBorder: '#06B6D4',
    accentColor: '#22D3EE',
    auroraGreen: 'rgba(45, 212, 191, 0.42)',
    auroraCyan: 'rgba(34, 211, 238, 0.48)',
    auroraPurple: 'rgba(129, 140, 248, 0.35)',
    frostGlow: 'rgba(103, 232, 249, 0.5)',
    iceShimmer: '#ECFEFF'
  },
  kelpGrove: {
    id: 'kelp_grove',
    name: 'Emerald Kelp Trench',
    skyColorTop: '#022C22',
    skyColorBottom: '#0F766E',
    cloudColor: 'rgba(94, 234, 212, 0.25)',
    mountainColor: '#115E59',
    platformFill: '#064E3B',
    platformTop: '#2DD4BF',
    platformBorder: '#0D9488',
    accentColor: '#5EEAD4',
    bioluminescence: '#34D399',
    bubbleColor: 'rgba(204, 251, 241, 0.72)',
    coralGlow: 'rgba(52, 211, 153, 0.42)'
  },
  fungalGrove: {
    id: 'fungal_grove',
    name: 'Bioluminescent Sporewood',
    skyColorTop: '#13072E',
    skyColorBottom: '#1E3A2F',
    cloudColor: '#A3E635',
    mountainColor: '#1A1138',
    platformFill: '#1E1B4B',
    platformTop: '#A3E635',
    platformBorder: '#65A30D',
    accentColor: '#E879F9',
    geodeGlow: 'rgba(163, 230, 53, 0.38)',
    sparkleColor: '#D9F99D'
  },
  stormPeaks: {
    id: 'storm_peaks',
    name: 'Thunderhead Skyway',
    skyColorTop: '#0F172A',
    skyColorBottom: '#312E81',
    cloudColor: '#94A3B8',
    mountainColor: '#1E1B4B',
    platformFill: '#1E293B',
    platformTop: '#FACC15',
    platformBorder: '#475569',
    accentColor: '#FDE047'
  },
  solarForge: {
    id: 'solar_forge',
    name: 'Solar Ember Foundry',
    skyColorTop: '#1C0A00',
    skyColorBottom: '#7C2D12',
    cloudColor: '#FB923C',
    mountainColor: '#431407',
    platformFill: '#29150A',
    platformTop: '#FBBF24',
    platformBorder: '#EA580C',
    accentColor: '#FDE047',
    magmaGlow: 'rgba(251, 146, 60, 0.5)',
    emberColor: '#FEF08A',
    brassGear: '#F59E0B'
  },
  quantumGrid: {
    id: 'quantum_grid',
    name: 'Quantum Hypergrid',
    skyColorTop: '#030712',
    skyColorBottom: '#064E3B',
    cloudColor: '#10B981',
    mountainColor: '#022C22',
    platformFill: '#0B1320',
    platformTop: '#34D399',
    platformBorder: '#06B6D4',
    accentColor: '#34D399',
    neonCyan: '#22D3EE',
    neonMagenta: '#34D399',
    neonPurple: '#818CF8',
    gridLineColor: 'rgba(52, 211, 153, 0.32)'
  },
  astralVoid: {
    id: 'astral_void',
    name: 'Astral Singularity',
    skyColorTop: '#03010A',
    skyColorBottom: '#2E1065',
    cloudColor: '#F472B6',
    mountainColor: '#170733',
    platformFill: '#0F0824',
    platformTop: '#FDE047',
    platformBorder: '#A855F7',
    accentColor: '#FDE047',
    spaceVoid: '#020008',
    spaceNebula1: 'rgba(236, 72, 153, 0.28)',
    spaceNebula2: 'rgba(250, 204, 21, 0.2)',
    spaceStarColor: '#FEF9C3'
  }
};
