// Number display rules from CLAUDE.md. Every component that shows pets uses these.

/** Letters for big numbers, starting at million (= 2 steps of 1,000). */
const SUFFIXES = ['M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

/** Tiny margin so float noise (ten 0.1s summed = 0.99999…) still counts as 1 per second. */
const EPSILON = 1e-9;

/** A pets amount (total or price): "999,999" below 1 million, "1.23M" from 1 million up. Always rounded down. */
export function formatPets(amount: number): string {
    const whole = Math.floor(amount);
    if (whole < 1_000_000) {
        return whole.toLocaleString('en-US');
    }

    // Work with the digits as text, so float math can't push a number over a boundary.
    // toExponential() gives the shortest form, like JS prints it: 1234567 → "1.234567e+6", 1e33 → "1e+33".
    const [mantissa, exponentText] = whole.toExponential().split('e');
    const exponent = Number(exponentText);

    // Every 3 digits is one step of 1,000 (2 steps = million). Past Dc, keep Dc.
    const lastStep = SUFFIXES.length + 1;
    const step = Math.min(Math.floor(exponent / 3), lastStep);

    // How many digits go before the dot: 1, 2 or 3 (more only past Dc, e.g. "1000Dc")
    const digitsBeforeDot = exponent - step * 3 + 1;

    // Keep 3 significant digits. Cutting off the rest is rounding down.
    const digits = mantissa.replace('.', '').padEnd(Math.max(3, digitsBeforeDot), '0');
    const beforeDot = digits.slice(0, digitsBeforeDot);
    const afterDot = digits.slice(digitsBeforeDot, 3).replace(/0+$/, ''); // "1.00" → "1"

    return (afterDot ? `${beforeDot}.${afterDot}` : beforeDot) + SUFFIXES[step - 2];
}

/**
 * Pets per second, for the total and for one auto-petter in the shop. Never shows a fraction of a pet:
 * below 1 it's "1 pet every 3.3 seconds", from 1 up it's a whole number rounded down
 * ("1 pet per second" for 1.5, "63 pets per second").
 */
export function formatPetsPerSecond(rate: number): string {
    if (rate <= 0) {
        return '0 pets per second';
    }
    if (rate + EPSILON < 1) {
        const seconds = Math.round((1 / rate) * 10) / 10;
        return `1 pet every ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
    }
    const amount = formatPets(rate + EPSILON);
    return `${amount} ${amount === '1' ? 'pet' : 'pets'} per second`;
}
