import test from "node:test";
import assert from "node:assert/strict";
import { buildIntakePrompt } from "../src/lib/aethren/context.ts";

test("keeps the new thought distinct from recalled memories", () => {
  const prompt = JSON.parse(buildIntakePrompt("I want to launch a book.", ["The user is outlining a book about space."]));
  assert.equal(prompt.newThought, "I want to launch a book.");
  assert.deepEqual(prompt.relevantPriorMemories, ["The user is outlining a book about space."]);
  assert.match(prompt.instruction, /extract entities and relationships only from newThought/i);
});

test("does not wrap a thought when there are no memories", () => {
  assert.equal(buildIntakePrompt("A fresh thought.", []), "A fresh thought.");
});
