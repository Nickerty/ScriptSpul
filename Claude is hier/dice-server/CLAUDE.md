# CLAUDE.md: dice-server

## Goal
A local MCP server called `dice-server`, written in TypeScript with the official MCP SDK
(`@modelcontextprotocol/sdk`). It offers exactly one tool, `roll_dice`, which Claude Code
can call to roll a die.

## The tool: `roll_dice`
- One parameter: `sides`, a whole number from 2 to 1,000,000.
- Only real numbers are accepted: text that looks like a number (e.g. `"20"`) is rejected.
- Returns a random whole number from 1 to `sides`, inclusive.
- Invalid input (`sides` missing, not a number, not a whole number, below 2, or above
  1,000,000) returns a clear error message as a tool error (`isError: true`).
  The server must never crash.

## Tech stack
- Node.js (v24) and TypeScript, compiled with `tsc` to `build/` (`src/` → `build/src/`, `test/` → `build/test/`)
- `@modelcontextprotocol/sdk`, using `McpServer` and `StdioServerTransport`
- `zod` for the tool's input schema (the SDK uses it)
- Tests with Node's built-in test runner (`node --test`), no extra test framework

## File layout
- `src/dice.ts`: `rollDice(sides)`, the pure dice logic plus validation. No MCP code here.
- `src/index.ts`: creates the MCP server, registers `roll_dice`, connects over stdio.
- `test/`: automated tests (dice logic, and a test client that talks to the real server).
- `.mcp.json`: registers `dice-server` with Claude Code as a local stdio server.

## Commands
- `npm run build`: compile TypeScript to `build/`
- `npm test`: build, then run all tests

## Rules
- **Never write to stdout** (`console.log`) in the server. Stdout carries the MCP messages,
  so anything else there breaks the connection. Use `console.error` for debug output.
- Exactly one tool. Don't add extra tools, resources or prompts.
- Every input is checked before rolling; errors are clear, plain-English messages that say
  what was wrong and what's allowed (e.g. "sides must be a whole number of at least 2, got 1").
- The input schema only *describes* the rules (via `.meta()`); it must not enforce them.
  If the SDK rejects input against the schema, the agent gets a protocol-style
  "MCP error -32602: Input validation error" instead of our message, and the handler never
  runs. So `sides` is `z.unknown().optional()` in the schema, and `rollDice` does all checks.
- Use `crypto.randomInt` for the roll, not `Math.random`.
- Keep it small and readable: this is a learning project.

## Working on TODO.md (agentic loop)
- Work the tasks in `TODO.md` strictly in order.
- Per task: make a plan, wait for the user's approval, implement, test, then tick `[x]`.
- Only tick a task after a real test passes (not just a build), and show the test can
  fail (e.g. against a deliberately broken version).
- After a task: report what changed and stop. Don't plan the next task until asked.
- Show test results as a table; put commands to copy in their own code block.
- Explain code simply and step by step.
- Never commit; the user makes the git commits.
