# dice-server

A small local MCP server, written in TypeScript with the official MCP SDK
(`@modelcontextprotocol/sdk`). It gives an AI agent like Claude Code one tool: `roll_dice`.

## The tool

`roll_dice` takes one parameter, `sides`: a whole number from 2 to 1,000,000.
It returns a random whole number from 1 to `sides`.

Invalid input (missing, text, a decimal, below 2, above 1,000,000) never crashes the server.
It comes back as a tool error with a clear message, for example:

> sides must be at least 2 (a die needs at least two sides), but got 1. Give a whole number from 2 to 1,000,000.

## Build and test

```
npm install
npm run build
npm test
```

`npm test` runs the dice logic tests and starts the real server as a child process to test it
over stdio, the same way Claude Code talks to it.

## Register it with Claude Code

The `.mcp.json` in this folder registers the server:

```json
{
  "mcpServers": {
    "dice-server": { "type": "stdio", "command": "node", "args": ["build/src/index.js"] }
  }
}
```

Start `claude` in this folder and approve `dice-server` when asked. `claude mcp list` should
show it as connected. Then ask: "gooi een 20-zijdige dobbelsteen".

## The route of a question

What happens when you type "gooi een 20-zijdige dobbelsteen":

1. **Prompt → Claude.** Your message goes to Claude (the agent). Claude also knows which tools
   it has: when the session started, Claude Code started `dice-server` and asked it for its
   tools (`tools/list`). The server answered with `roll_dice`, its description and its schema
   (`sides`: whole number, 2 to 1,000,000).
2. **Claude → tool call.** Claude decides that rolling a die is a job for `roll_dice` and
   produces a tool call: `roll_dice` with `{ "sides": 20 }`.
3. **Tool call → dice-server, over stdio.** Claude Code turns that into an MCP message
   (`tools/call`) and writes it as one line of JSON to the server's **stdin**. That's why the
   server must never print anything else to stdout: stdout is the channel for MCP messages.
4. **dice-server → rollDice.** The SDK's `McpServer` reads the message, finds the `roll_dice`
   handler in `src/index.ts` and calls it. The handler calls `rollDice(20)` in `src/dice.ts`,
   which checks the input and rolls with `crypto.randomInt`, giving, say, `16`.
5. **Result → back to Claude.** The handler returns `{ content: [{ type: "text", text: "16" }] }`.
   The SDK writes it as a JSON line to **stdout**, and Claude Code passes it to Claude.
6. **Claude → answer to you.** Claude reads the result and answers in its own words: "Je hebt
   16 gegooid!"

If the input is invalid, step 4 throws an error in `rollDice`. The handler catches it and
returns the message with `isError: true`, and Claude passes that message on to you.

## Files

- `src/dice.ts`: `rollDice` and `validateSides`, the dice logic. No MCP code.
- `src/index.ts`: the MCP server, the `roll_dice` tool and the stdio connection.
- `test/`: automated tests for the logic, the real server, and edge cases.
- `CLAUDE.md`: project rules for Claude. `TODO.md`: the task plan this was built from.
