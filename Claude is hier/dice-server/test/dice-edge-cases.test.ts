import { test } from "node:test";
import assert from "node:assert/strict";
import { rollDice } from "../src/dice.js";

/** Run rollDice(input), expect it to throw, and return the error message. */
function errorMessage(input: unknown): string {
  try {
    rollDice(input);
  } catch (err) {
    assert.ok(err instanceof Error, "should throw an Error");
    return err.message;
  }
  assert.fail(`rollDice(${String(input)}) should have thrown, but it rolled`);
}

const ALLOWED = "whole number from 2 to 1,000,000";

// Each edge case: the input, and a word or phrase the message must contain
// to say what was wrong with it.
const invalidCases: Array<[string, unknown, RegExp]> = [
  // smallest valid
  ["1", 1, /at least 2/],
  ["0", 0, /at least 2/],
  ["-1", -1, /at least 2/],
  ["-6", -6, /at least 2/],
  ["-1000000", -1_000_000, /at least 2/],
  // decimals
  ["2.5", 2.5, /whole number, but got 2\.5/],
  ["20.0001", 20.0001, /whole number, but got 20\.0001/],
  ["-2.5", -2.5, /whole number, but got -2\.5/],
  // not-really-numbers
  ["NaN", NaN, /not a real number.*NaN/],
  ["Infinity", Infinity, /not a real number.*Infinity/],
  ["-Infinity", -Infinity, /not a real number.*-Infinity/],
  // wrong types
  ['"20"', "20", /must be a number, but got text "20"/],
  ['""', "", /must be a number, but got text ""/],
  ["null", null, /must be a number, but got null/],
  ["undefined", undefined, /missing/],
  ["true", true, /must be a number, but got boolean true/],
  ["[]", [], /must be a number, but got a list/],
  ["{}", {}, /must be a number, but got an object/],
  ["[20]", [20], /must be a number, but got a list/],
  // very large
  ["1000001", 1_000_001, /at most 1,000,000/],
  ["MAX_SAFE_INTEGER", Number.MAX_SAFE_INTEGER, /at most 1,000,000/],
];

for (const [label, input, expected] of invalidCases) {
  test(`rejects ${label} with a message that says what was wrong and what's allowed`, () => {
    const message = errorMessage(input);
    assert.match(message, expected, `message for ${label} doesn't say what was wrong`);
    assert.ok(message.includes(ALLOWED), `message for ${label} doesn't say what's allowed: "${message}"`);
  });
}

test("2 is the smallest valid die", () => {
  assert.ok([1, 2].includes(rollDice(2)));
});

test("20.0 is just 20 in JavaScript, so it works", () => {
  const roll = rollDice(20.0);
  assert.ok(Number.isInteger(roll) && roll >= 1 && roll <= 20);
});

test("1,000,000 works and stays in range", () => {
  for (let i = 0; i < 1_000; i++) {
    const roll = rollDice(1_000_000);
    assert.ok(Number.isInteger(roll) && roll >= 1 && roll <= 1_000_000, `roll ${roll} out of range`);
  }
});
