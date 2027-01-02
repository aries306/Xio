import test from "node:test";
import assert from "node:assert/strict";
import { extractBearerToken } from "../src/lib/rovers/auth.ts";

test("extracts a bearer token without altering it", () => {
  assert.equal(extractBearerToken("Bearer abc.def-123"), "abc.def-123");
});

test("accepts case-insensitive bearer schemes and extra whitespace", () => {
  assert.equal(extractBearerToken("bEaReR   token-value  "), "token-value");
});

test("rejects missing or malformed authorization headers", () => {
  for (const value of [null, "", "Basic abc", "Bearer", "Bearer    "]) {
    assert.equal(extractBearerToken(value), "");
  }
});
