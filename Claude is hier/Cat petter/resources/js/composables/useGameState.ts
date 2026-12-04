import { computed, onMounted, onUnmounted, reactive, readonly, ref, watch } from 'vue';
import {
    AUTO_PETTER_PRICE_RISE,
    AUTO_PETTERS,
    OTHER_UPGRADES,
    TT_BASE_MULTIPLIER,
    TT_MULTIPLIER_PER_LEVEL,
} from '../gameData';
import type { AutoPetterUpgrades, OtherUpgrades, SaveData } from '../types';

/** How often auto-petter income is added, in milliseconds. Small ticks make the counter rise smoothly. */
const INCOME_TICK_MS = 100;

/** The localStorage key the game is saved under. */
const SAVE_KEY = 'cat-petter-save';

/** A brand-new game: no pets, nothing owned. */
function createFreshState(): SaveData {
    return {
        pets: 0,
        autoPetters: {
            'auto-petter-1': 0,
            'auto-petter-2': 0,
            'auto-petter-3': 0,
            'auto-petter-4': 0,
            'auto-petter-5': 0,
            'auto-petter-6': 0,
            'auto-petter-7': 0,
        },
        otherUpgrades: {
            'stronger-pets': 0,
            'tt-multiplier': 0,
        },
    };
}

type LoadResult = { state: SaveData; failed: boolean };

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A valid pets total: any number from 0 up (fractions allowed). */
function isPetsTotal(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/** A valid amount owned or upgrade level: a whole number from 0 up. */
function isCount(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/**
 * Copies the saved counts for the known ids into `target`. Missing ids keep their 0, unknown ids are ignored.
 * Returns false if the saved value isn't an object or any known id has an invalid count.
 */
function readCounts<Id extends string>(saved: unknown, ids: Id[], target: Record<Id, number>): boolean {
    if (!isPlainObject(saved)) return false;
    for (const id of ids) {
        if (!(id in saved)) continue;
        const count = saved[id];
        if (!isCount(count)) return false;
        target[id] = count;
    }
    return true;
}

/** Turns parsed JSON into game state. Missing fields stay 0; returns null if any known field is invalid. */
function parseSave(data: unknown): SaveData | null {
    if (!isPlainObject(data)) return null;
    const state = createFreshState();

    if ('pets' in data) {
        const pets = data['pets'];
        if (!isPetsTotal(pets)) return null;
        state.pets = pets;
    }
    if (
        'autoPetters' in data &&
        !readCounts(data['autoPetters'], Object.keys(AUTO_PETTERS) as AutoPetterUpgrades[], state.autoPetters)
    ) {
        return null;
    }
    if (
        'otherUpgrades' in data &&
        !readCounts(data['otherUpgrades'], Object.keys(OTHER_UPGRADES) as OtherUpgrades[], state.otherUpgrades)
    ) {
        return null;
    }
    return state;
}

/**
 * Loads the save. No save (first visit) gives a fresh game without an error. Blocked storage or a broken
 * save gives a fresh game with `failed: true`, so the player can be told.
 */
function loadSave(): LoadResult {
    let raw: string | null;
    try {
        raw = localStorage.getItem(SAVE_KEY);
    } catch {
        return { state: createFreshState(), failed: true };
    }
    if (raw === null) return { state: createFreshState(), failed: false };

    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return { state: createFreshState(), failed: true };
    }

    const state = parseSave(data);
    return state ? { state, failed: false } : { state: createFreshState(), failed: true };
}

/** All game logic lives here. Only App.vue calls this. */
export function useGameState() {
    const loaded = loadSave();
    const state = reactive<SaveData>(loaded.state);

    /** True when an existing save couldn't be loaded and the game started fresh. */
    const loadFailed = ref(loaded.failed);

    // Save the base state whenever it changes. Tummy Time lives outside `state`, so it's never saved.
    watch(
        state,
        () => {
            try {
                localStorage.setItem(SAVE_KEY, JSON.stringify(state));
            } catch {
                // Storage full or blocked by the browser: keep playing without saving.
            }
        },
        { deep: true },
    );

    /** Whether Tummy Time is running. Kept outside `state` so it's never saved. Switched on and off in task 29. */
    const isTummyTime = ref(false);

    /** Pets earned per click, outside Tummy Time. Doubles with each Stronger pets level. */
    const petsPerClick = computed(() => 2 ** state.otherUpgrades['stronger-pets']);

    /** How much Tummy Time multiplies each click. */
    const ttMultiplier = computed(
        () => TT_BASE_MULTIPLIER + TT_MULTIPLIER_PER_LEVEL * state.otherUpgrades['tt-multiplier'],
    );

    /** Total passive income from all auto-petters. */
    const petsPerSecond = computed(() =>
        (Object.keys(AUTO_PETTERS) as AutoPetterUpgrades[]).reduce(
            (total, id) => total + state.autoPetters[id] * AUTO_PETTERS[id].petsPerSecond,
            0,
        ),
    );

    /** Price of the next auto-petter of this tier, rounded up. */
    function autoPetterPrice(id: AutoPetterUpgrades): number {
        return Math.ceil(AUTO_PETTERS[id].basePrice * AUTO_PETTER_PRICE_RISE ** state.autoPetters[id]);
    }

    /** Price of the next level of this upgrade, rounded up. */
    function otherUpgradePrice(id: OtherUpgrades): number {
        const upgrade = OTHER_UPGRADES[id];
        return Math.ceil(upgrade.basePrice * upgrade.priceRise ** state.otherUpgrades[id]);
    }

    /** One click on the cat. During Tummy Time, each click is multiplied by the TT multiplier. */
    function pet(): void {
        state.pets += petsPerClick.value * (isTummyTime.value ? ttMultiplier.value : 1);
    }

    /** Buy one auto-petter of this tier, if the player can afford it. Otherwise nothing happens. */
    function buyAutoPetter(id: AutoPetterUpgrades): void {
        const price = autoPetterPrice(id);
        if (state.pets < price) return;
        state.pets -= price;
        state.autoPetters[id]++;
    }

    /** Buy one level of this upgrade, if the player can afford it. Otherwise nothing happens. */
    function buyOtherUpgrade(id: OtherUpgrades): void {
        const price = otherUpgradePrice(id);
        if (state.pets < price) return;
        state.pets -= price;
        state.otherUpgrades[id]++;
    }

    // Auto-petter income. Adds income for the real time passed since the last tick, so it stays
    // correct even when the browser slows timers down in a background tab. Never boosted by Tummy Time.
    let incomeTimer: number | undefined;
    let lastTick = 0;

    onMounted(() => {
        lastTick = performance.now();
        incomeTimer = window.setInterval(() => {
            const now = performance.now();
            state.pets += petsPerSecond.value * ((now - lastTick) / 1000);
            lastTick = now;
        }, INCOME_TICK_MS);
    });

    onUnmounted(() => window.clearInterval(incomeTimer));

    return {
        state: readonly(state),
        loadFailed: readonly(loadFailed),
        pet,
        buyAutoPetter,
        buyOtherUpgrade,
        petsPerClick,
        ttMultiplier,
        petsPerSecond,
        autoPetterPrice,
        otherUpgradePrice,
    };
}
