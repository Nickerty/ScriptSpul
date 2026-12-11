import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { MAX_SIDES, MIN_SIDES, rollDice } from "./dice.js";

// The MCP server. Its name and version are what a client (like Claude Code) sees.
const server = new McpServer({
  name: "dice-server",
  version: "1.0.0",
});

// The one and only tool: roll_dice.
// The description and the input schema are what the agent reads to decide when and how to call it.
server.registerTool(
  "roll_dice",
  {
    title: "Roll dice",
    description:
      "Roll a single die with the given number of sides and return the result, " +
      "a random whole number from 1 to sides. Use this whenever the user asks to roll a die.",
    // The schema *describes* the rules to the agent (required, whole number, 2 to 1,000,000),
    // but deliberately doesn't enforce them: z.unknown().optional() lets every value (even
    // a missing one) through to our handler, and .meta() adds the rules to the JSON schema
    // the agent reads. If the SDK rejected input here, the agent would get a protocol-style
    // "Input validation error" instead of our own clear message from rollDice.
    inputSchema: z
      .object({
        sides: z
          .unknown()
          .optional()
          .meta({ type: "integer", minimum: MIN_SIDES, maximum: MAX_SIDES })
          .describe("Number of sides on the die: a whole number from 2 to 1,000,000"),
      })
      .meta({ required: ["sides"] }),
  },
  async ({ sides }) => {
    try {
      const result = rollDice(sides);
      return {
        content: [{ type: "text", text: String(result) }],
      };
    } catch (err) {
      // Invalid input becomes a tool error the agent can read, never a crash.
      const message = err instanceof Error ? err.message : String(err);
      return {
        content: [{ type: "text", text: message }],
        isError: true,
      };
    }
  },
);

// Connect over stdio: MCP messages come in on stdin and go out on stdout.
// That's why nothing else may ever be written to stdout (use console.error for debugging).
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("dice-server is running on stdio");
