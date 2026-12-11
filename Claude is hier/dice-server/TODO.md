# TODO: dice-server

Work through the tasks in order (see "Working on TODO.md" in `CLAUDE.md`). Tick a task off
(`[x]`) only when its test passes. Where possible, also show the test fails against a
deliberately broken version.

## Phase 1: Project setup

1. [x] **Create the npm project and install the packages.** `package.json` (name `dice-server`,
   `"type": "module"`), `@modelcontextprotocol/sdk` and `zod` as dependencies, `typescript` and
   `@types/node` as dev dependencies. Add a `.gitignore` for `node_modules/` and `build/`.
   *Test:* `npm ls` shows all four packages without errors, `package.json` lists
   `@modelcontextprotocol/sdk` under `dependencies`, and Node can import the SDK's `McpServer`.
2. [x] **TypeScript and the build.** Add a `tsconfig.json` (source `src/`, output `build/`), a
   `build` script (`tsc`) and a placeholder `src/index.ts` that prints a line to stderr.
   *Test:* `npm run build` creates `build/src/index.js`, and running it prints the line; a
   deliberate type error (`const x: number = 'dice'`) makes the build fail.
3. [x] **Test setup.** Add a `test` script that builds and then runs `node --test` on the
   compiled tests, plus one placeholder test in `test/`.
   *Test:* `npm test` runs and passes the placeholder test; changing it to expect something
   wrong makes `npm test` fail with a clear message.

## Phase 2: Dice logic

4. [x] **`rollDice(sides)`: the roll itself.** In `src/dice.ts`, return a random whole number
   from 1 to `sides` using `crypto.randomInt`. No validation yet.
   *Test:* automated tests: 10,000 rolls of `rollDice(20)` are all whole numbers from 1 to 20
   and every value appears; `rollDice(2)` only gives 1 or 2. The tests fail against a broken
   version that returns 0 to `sides - 1`.
5. [x] **`rollDice(sides)`: validation.** Before rolling, throw an error with a clear message
   when `sides` is missing, not a number (`"abc"`), not a whole number (`2.5`), below 2
   (`1`, `0`, `-6`), or above the maximum of 1,000,000.
   *Test:* automated tests: each invalid input throws, and its message says what was wrong;
   `rollDice(2)` and `rollDice(1000000)` still work. The tests fail against a version
   without validation.
6. [x] **Edge cases for `rollDice`.** Only real numbers are accepted, never text that looks
   like a number. Cover the edge cases with automated tests, and fix any that slip through.
   *Test:* automated tests for:
   - smallest valid: `2` works; `1`, `0`, `-1`, `-6` and `-1000000` throw;
   - decimals: `2.5`, `20.0001` and `-2.5` throw; `20.0` works (in JavaScript it's just `20`);
   - not-really-numbers: `NaN`, `Infinity`, `-Infinity` throw;
   - wrong types: `"20"`, `""`, `null`, `undefined`, `true`, `[]`, `{}` and `[20]` throw;
   - very large: `1000000` works and stays in range, `1000001` throws, and
     `Number.MAX_SAFE_INTEGER` throws a clear error instead of crashing;
   - every error message says what was wrong and what's allowed.
   The tests fail against a deliberately weakened version (e.g. one that only checks `< 2`).

## Phase 3: MCP server

7. [x] **An empty MCP server over stdio.** In `src/index.ts`, create an `McpServer` named
   `dice-server` and connect it with `StdioServerTransport`. No tools yet.
   *Test:* open the server in the MCP Inspector in the browser: it connects and shows the
   server name `dice-server`. Running the server by hand prints nothing to stdout on start.
8. [x] **The `roll_dice` tool.** Register `roll_dice` with a `sides` parameter and a clear
   description, calling `rollDice` and returning the number as the result.
   *Test:* in the MCP Inspector: the tool list shows exactly one tool, `roll_dice`, with a
   `sides` parameter; calling it with `20` a few times gives different whole numbers from 1
   to 20.
9. [x] **Errors as tool errors, not crashes.** Invalid input comes back as a tool error
   (`isError: true`) with a clear message, also when the input schema rejects it.
   *Test:* in the MCP Inspector: `sides` = `1`, `"abc"` and empty each show a clear error;
   afterwards, a roll with `20` still works (the server didn't crash).
   *Note:* the Inspector refuses to send `"abc"` (it checks the schema type first), so that
   case was checked with a small SDK test client instead, and is covered by task 10.
   *Fix after task 13 (found by the live Claude session):* invalid input came back wrapped
   as "MCP error -32602: Input validation error ... at sides", because the zod schema
   rejected it before our handler ran (and `1e38` gave the message twice). The schema now
   only describes the rules, `rollDice` does all checks, and the server tests demand our
   exact message: no SDK wrapping, one line. `1e38` was added to the task 11 edge cases.
10. [x] **Automated server test.** `test/server.test.ts` starts the built server as a real
    child process and talks to it with the SDK's `Client` over stdio, the way Claude Code does.
    *Test:* `npm test` checks exactly one tool `roll_dice`; valid rolls in range; several rolls
    not all equal; errors for `1`, `"abc"` and missing `sides`; a valid roll after the errors.
    The test fails against a deliberately broken server (e.g. one that crashes on `sides: 1`).
11. [x] **Edge cases through the server.** Extend the automated server test with input that
    only shows up over MCP, where data arrives as JSON.
    *Test:* `npm test` sends `sides` as `-6`, `0`, `2.5`, `"20"`, `null`, `true`, `[20]` and
    `1000001`, and once with an extra unknown parameter. Each one gives a clear tool error
    (or works, for the extra parameter), and after all of them a valid roll still works.
    Nothing but MCP messages appears on the server's stdout during the test.

## Phase 4: Claude Code

12. [x] **Register the server with Claude Code.** Add a `.mcp.json` in the `dice-server` folder
    that registers `dice-server` as a local stdio server (`node build/src/index.js`).
    *Test:* `claude mcp list`, run in the `dice-server` folder, shows `dice-server` as connected.
13. [x] **End-to-end in a fresh session.** The user starts a new Claude Code session in the
    `dice-server` folder and approves the project's MCP server when asked.
    *Test:* by the user: "gooi een 20-zijdige dobbelsteen" makes Claude call `roll_dice` and
    report the result; rolling twice gives different results (a repeat happens 1 time in 20,
    so roll again if needed); asking for a 1-sided die gives our server's error message.
14. [x] **Edge cases in a live Claude session.** In the same fresh session as task 13.
    *Test:* by the user: ask for a -6-sided die, a 2.5-sided die, a "twenty"-sided die and a
    die with a quadrillion sides. Check that Claude either calls the tool and reports our
    server's error, or rolls correctly when it translates "twenty" to 20. Note which ones
    Claude refuses on its own without calling the tool: that's the agent's choice, not
    our server's.
15. [x] **Explain the route.** Write a short `README.md`: what the server does, how to build
    and register it, and the route: prompt → Claude (the agent) → tool call → `dice-server`
    over stdio → `rollDice` → result back to Claude → answer to the user.
    *Test:* the user can explain the route in their own words.
