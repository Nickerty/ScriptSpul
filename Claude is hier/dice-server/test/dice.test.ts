import { test } from "node:test";
import assert from "node:assert/strict";
import { rollDice } from "../src/dice.js";

test("10,000 rolls of a d20 are whole numbers from 1 to 20, and every value appears", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 10_000; i++) {
    const roll = rollDice(20);
    assert.ok(Number.isInteger(roll), `roll ${roll} is not a whole number`);
    assert.ok(roll >= 1 && roll <= 20, `roll ${roll} is outside 1-20`);
    seen.add(roll);
  }
  assert.equal(seen.size, 20, `only saw ${seen.size} of the 20 values`);
});

test("a d2 only ever gives 1 or 2, and both appear", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 1_000; i++) {
    const roll = rollDice(2);
    assert.ok(roll === 1 || roll === 2, `roll ${roll} is not 1 or 2`);
    seen.add(roll);
  }
  assert.deepEqual([...seen].sort(), [1, 2]);
});

// --- Task 5: validation ---

/** Assert that rollDice(input) throws, and that the message contains `expected`. */
function assertRejects(input: unknown, expected: RegExp) {
  assert.throws(() => rollDice(input), (err: unknown) => {
    assert.ok(err instanceof Error);
    assert.match(err.message, expected);
    return true;
  });
}

test("missing sides throws a clear error", () => {
  assertRejects(undefined, /sides is missing/);
});

test("text instead of a number throws", () => {
  assertRejects("abc", /must be a number, but got text "abc"/);
});

test("a decimal throws", () => {
  assertRejects(2.5, /must be a whole number, but got 2\.5/);
});

test("1, 0 and -6 are below the minimum", () => {
  for (const n of [1, 0, -6]) assertRejects(n, new RegExp(`at least 2.*got ${n}`));
});

test("above 1,000,000 throws", () => {
  assertRejects(1_000_001, /at most 1,000,000, but got 1000001/);
});

test("the smallest and largest valid dice still work", () => {
  assert.ok([1, 2].includes(rollDice(2)));
  const big = rollDice(1_000_000);
  assert.ok(Number.isInteger(big) && big >= 1 && big <= 1_000_000);
});
