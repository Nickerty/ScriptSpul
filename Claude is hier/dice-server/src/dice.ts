import { randomInt } from "node:crypto";

export const MIN_SIDES = 2;
export const MAX_SIDES = 1_000_000;

const ALLOWED = "a whole number from 2 to 1,000,000";

/** Describe a value for an error message, e.g. `text "abc"` or `null`. */
function describe(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "a list";
  if (typeof value === "string") return `text ${JSON.stringify(value)}`;
  if (typeof value === "object") return "an object";
  return `${typeof value} ${String(value)}`;
}

/**
 * Check that `sides` is a valid number of sides.
 * Throws an Error with a clear message if it isn't.
 */
export function validateSides(sides: unknown): number {
  if (sides === undefined) {
    throw new Error(`sides is missing: give ${ALLOWED}.`);
  }
  if (typeof sides !== "number") {
    throw new Error(`sides must be a number, but got ${describe(sides)}. Give ${ALLOWED}.`);
  }
  if (!Number.isFinite(sides)) {
    // NaN, Infinity and -Infinity are of type "number" in JavaScript, but aren't real numbers.
    throw new Error(`sides is not a real number, but got ${sides}. Give ${ALLOWED}.`);
  }
  if (!Number.isInteger(sides)) {
    throw new Error(`sides must be a whole number, but got ${sides}. Give ${ALLOWED}.`);
  }
  if (sides < MIN_SIDES) {
    throw new Error(`sides must be at least 2 (a die needs at least two sides), but got ${sides}. Give ${ALLOWED}.`);
  }
  if (sides > MAX_SIDES) {
    throw new Error(`sides can be at most 1,000,000, but got ${sides}. Give ${ALLOWED}.`);
  }
  return sides;
}

/**
 * Roll a die with the given number of sides.
 * Returns a random whole number from 1 to `sides`, inclusive.
 * Throws an Error with a clear message if `sides` is invalid.
 */
export function rollDice(sides: unknown): number {
  const valid = validateSides(sides);
  // randomInt(min, max) gives min <= n < max, so max is sides + 1.
  return randomInt(1, valid + 1);
}
