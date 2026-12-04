import type { AutoPetterUpgrades, OtherUpgrades } from './types';

export type AutoPetterData = { name: string; basePrice: number; petsPerSecond: number };
export type OtherUpgradeData = { name: string; basePrice: number; priceRise: number };

/** Each purchase makes the next one of that tier 15% more expensive. */
export const AUTO_PETTER_PRICE_RISE = 1.15;

export const AUTO_PETTERS: Record<AutoPetterUpgrades, AutoPetterData> = {
    'auto-petter-1': { name: 'Cat-petting Child', basePrice: 15, petsPerSecond: 0.1 },
    'auto-petter-2': { name: 'Cat-petting Adult', basePrice: 100, petsPerSecond: 1 },
    'auto-petter-3': { name: 'Professional Cat Petter', basePrice: 1_000, petsPerSecond: 8 },
    'auto-petter-4': { name: 'Cat-petting Machine', basePrice: 12_000, petsPerSecond: 50 },
    'auto-petter-5': { name: 'Cat Pet Factory', basePrice: 150_000, petsPerSecond: 300 },
    'auto-petter-6': { name: 'City of Catpetters', basePrice: 2_000_000, petsPerSecond: 1_500 },
    'auto-petter-7': { name: 'Fully Automated Luxury Gay Space Catpetter', basePrice: 30_000_000, petsPerSecond: 10_000 },
};

export const OTHER_UPGRADES: Record<OtherUpgrades, OtherUpgradeData> = {
    'stronger-pets': { name: 'Stronger pets', basePrice: 100, priceRise: 5 },
    'tt-multiplier': { name: 'Tummy Time multiplier', basePrice: 5_000, priceRise: 4 },
};

// Tummy Time: all fixed, except the multiplier, which rises with the 'tt-multiplier' level
export const TT_CHANCE_PER_SECOND = 1 / 1200;
export const TT_DURATION_SECONDS = 30;
export const TT_BUTTON_MIN_SECONDS = 3;
export const TT_BUTTON_MAX_SECONDS = 6;
export const TT_BASE_MULTIPLIER = 100;
export const TT_MULTIPLIER_PER_LEVEL = 50;
