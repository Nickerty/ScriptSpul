import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { assertCleanMessage } from "./helpers.js";

// The built server: this test runs from build/test/, the server lives in build/src/.
const serverPath = fileURLToPath(new URL("../src/index.js", import.meta.url));

// Start the real server as a child process and talk to it over stdio,
// the same way Claude Code does.
const client = new Client({ name: "dice-server-test", version: "1.0.0" });

before(async () => {
  const transport = new StdioClientTransport({
    command: process.execPath, // the same `node` that runs this test
    args: [serverPath],
    stderr: "ignore",
  });
  await client.connect(transport);
});

after(async () => {
  await client.close();
});

type ToolResult = { isError?: boolean; content: Array<{ type: string; text?: string }> };

/** Call roll_dice with the given arguments and return the result. */
async function roll(args: Record<string, unknown>): Promise<ToolResult> {
  return (await client.callTool({ name: "roll_dice", arguments: args })) as ToolResult;
}

/** The text of a tool result. */
function textOf(result: ToolResult): string {
  const first = result.content[0];
  assert.equal(first?.type, "text");
  return first.text ?? "";
}

/** Roll a valid die and check the answer is a whole number from 1 to sides. */
async function assertValidRoll(sides: number): Promise<number> {
  const result = await roll({ sides });
  assert.ok(!result.isError, `a d${sides} gave an error: ${textOf(result)}`);
  const value = Number(textOf(result));
  assert.ok(Number.isInteger(value) && value >= 1 && value <= sides, `roll ${textOf(result)} is outside 1-${sides}`);
  return value;
}

/** Call roll_dice with bad arguments and check it returns a clear tool error. */
async function assertToolError(args: Record<string, unknown>, expected: RegExp): Promise<void> {
  const result = await roll(args);
  assert.equal(result.isError, true, `${JSON.stringify(args)} should give a tool error, got: ${textOf(result)}`);
  assertCleanMessage(textOf(result), expected);
}

test("the server offers exactly one tool, roll_dice, with a sides parameter", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name), ["roll_dice"]);
  const schema = tools[0].inputSchema as { properties?: Record<string, unknown>; required?: string[] };
  assert.deepEqual(Object.keys(schema.properties ?? {}), ["sides"]);
  assert.deepEqual(schema.required, ["sides"]);
});

test("valid rolls of a d20 are whole numbers from 1 to 20", async () => {
  for (let i = 0; i < 50; i++) await assertValidRoll(20);
});

test("several rolls don't all give the same number", async () => {
  const rolls = new Set<number>();
  for (let i = 0; i < 20; i++) rolls.add(await assertValidRoll(20));
  assert.ok(rolls.size > 1, `20 rolls all gave ${[...rolls][0]}`);
});

test("sides: 1 gives a clear error", async () => {
  await assertToolError({ sides: 1 }, /at least 2.*got 1/);
});

test('sides: "abc" gives a clear error', async () => {
  await assertToolError({ sides: "abc" }, /must be a number, but got text "abc"/);
});

test("missing sides gives a clear error", async () => {
  await assertToolError({}, /sides is missing/);
});

test("after all those errors, a valid roll still works (the server didn't crash)", async () => {
  await assertValidRoll(6);
});
