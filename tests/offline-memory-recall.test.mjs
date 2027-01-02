import test from "node:test";
import assert from "node:assert/strict";
import { offlineIntake } from "../src/lib/aethren/offline.ts";

test("offline AETHREN surfaces a possible connection to a clearly related memory", () => {
  const result = offlineIntake("I want to launch a book about space.", [
    "I am researching space publishing and book ideas."
  ]);
  assert.match(result.reply, /possible connection to an earlier thought/i);
  assert.match(result.reply, /space publishing/i);
});

test("offline AETHREN does not surface an unrelated memory", () => {
  const result = offlineIntake("I want to launch a book about space.", [
    "The garden needs watering before the weekend."
  ]);
  assert.doesNotMatch(result.reply, /possible connection to an earlier thought/i);
});
