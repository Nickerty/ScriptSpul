/** Ids of the seven auto-petter tiers. Display names live in gameData.ts. */
export type AutoPetterUpgrades =
    | 'auto-petter-1'
    | 'auto-petter-2'
    | 'auto-petter-3'
    | 'auto-petter-4'
    | 'auto-petter-5'
    | 'auto-petter-6'
    | 'auto-petter-7';

/** Ids of the levelled upgrades (Petting power). */
export type OtherUpgrades = 'stronger-pets' | 'tt-multiplier';

/** Base state saved to localStorage. Everything else is derived, and Tummy Time is never saved. */
export type SaveData = {
    /** Pets total, fractions kept. */
    pets: number;
    /** How many of each auto-petter tier are owned. */
    autoPetters: Record<AutoPetterUpgrades, number>;
    /** Level of each other upgrade. */
    otherUpgrades: Record<OtherUpgrades, number>;
};
