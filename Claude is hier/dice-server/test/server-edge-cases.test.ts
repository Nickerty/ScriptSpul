import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { assertCleanMessage } from "./helpers.js";

const serverPath = fileURLToPath(new URL("../src/index.js", import.meta.url));
const client = new Client({ name: "dice-server-edge-test", version: "1.0.0" });

before(async () => {
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args: [serverPath], stderr: "ignore" }),
  );
});

after(async () => {
  await client.close();
});

type ToolResult = { isError?: boolean; content: Array<{ type: string; text?: string }> };

async function roll(args: Record<string, unknown>): Promise<ToolResult> {
  return (await client.callTool({ name: "roll_dice", arguments: args })) as ToolResult;
}

const textOf = (r: ToolResult) => r.content[0]?.text ?? "";

// Input that only shows up over MCP, where the arguments arrive as JSON.
const badInputs: Array<[string, unknown, RegExp]> = [
  ["-6", -6, /at least 2.*got -6/],
  ["0", 0, /at least 2.*got 0/],
  ["2.5", 2.5, /whole number, but got 2\.5/],
  ['"20" (text)', "20", /must be a number, but got text "20"/],
  ["null", null, /must be a number, but got null/],
  ["true", true, /must be a number, but got boolean true/],
  ["[20]", [20], /must be a number, but got a list/],
  ["1000001", 1_000_001, /at most 1,000,000.*got 1000001/],
  ["1e38 (huge)", 1e38, /at most 1,000,000.*got 1e\+38/],
];

for (const [label, sides, expected] of badInputs) {
  test(`sides: ${label} gives a clear tool error`, async () => {
    const result = await roll({ sides });
    assert.equal(result.isError, true, `expected a tool error, got: ${textOf(result)}`);
    assertCleanMessage(textOf(result), expected);
  });
}

test("an extra unknown parameter is ignored, and the roll works", async () => {
  const result = await roll({ sides: 6, color: "red" });
  assert.ok(!result.isError, `got an error: ${textOf(result)}`);
  const value = Number(textOf(result));
  assert.ok(Number.isInteger(value) && value >= 1 && value <= 6);
});

test("after all the bad input, a valid roll still works", async () => {
  const result = await roll({ sides: 20 });
  assert.ok(!result.isError);
  const value = Number(textOf(result));
  assert.ok(Number.isInteger(value) && value >= 1 && value <= 20);
});

test("nothing but MCP messages appears on the server's stdout", async () => {
  // Start the server by hand, so we can see every line it writes to stdout.
  const child = spawn(process.execPath, [serverPath], { stdio: ["pipe", "pipe", "ignore"] });
  let stdout = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));

  const send = (msg: object) => child.stdin.write(JSON.stringify(msg) + "\n");
  send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "raw", version: "1" } } });
  send({ jsonrpc: "2.0", method: "notifications/initialized" });
  send({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "roll_dice", arguments: { sides: 20 } } });
  send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "roll_dice", arguments: { sides: -6 } } });

  // Wait until the replies to all three requests have arrived (or give up after 5 seconds).
  const deadline = Date.now() + 5000;
  while (!/"id":3/.test(stdout) && Date.now() < deadline) await new Promise((r) => setTimeout(r, 50));
  child.kill();

  const lines = stdout.split("\n").filter((line) => line.trim() !== "");
  assert.equal(lines.length, 3, `expected 3 replies, got ${lines.length}: ${stdout}`);
  for (const line of lines) {
    let message: { jsonrpc?: string };
    assert.doesNotThrow(() => (message = JSON.parse(line)), `stdout line is not JSON: ${line}`);
    assert.equal(message!.jsonrpc, "2.0", `stdout line is not an MCP message: ${line}`);
  }
});
