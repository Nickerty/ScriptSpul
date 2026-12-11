import assert from "node:assert/strict";

/**
 * Check that an error text is exactly one of our own plain-English messages:
 * it says what was wrong (`expected`) and what's allowed, appears once, and has
 * no protocol wrapping from the SDK. That wrapping would mean the SDK rejected
 * the input before our tool handler ever ran.
 */
export function assertCleanMessage(text: string, expected: RegExp): void {
  assert.match(text, expected);
  assert.match(text, /whole number from 2 to 1,000,000/, "the error should say what's allowed");
  assert.doesNotMatch(
    text,
    /MCP error|-32602|Input validation error|Invalid arguments| at sides/,
    `the error is wrapped by the SDK instead of coming from our handler: ${text}`,
  );
  assert.equal(text.split("\n").length, 1, `the error should be one message, got: ${text}`);
}
