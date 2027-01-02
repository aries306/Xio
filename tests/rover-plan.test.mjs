import test from "node:test";
import assert from "node:assert/strict";
import { buildRoverSteps } from "../src/lib/rovers/plan.ts";

test("each ROVER role produces distinct, bounded steps", () => {
  const roles = ["research", "discovery", "organization", "planning", "execution", "monitoring", "problem-solving"];
  const outputs = roles.map(role => buildRoverSteps(role, "Improve the project", 3).map(step => step.action).join("|"));
  assert.equal(new Set(outputs).size, roles.length);
  for (const steps of roles.map(role => buildRoverSteps(role, "Improve the project", 3))) {
    assert.equal(steps.length, 5);
  }
});

test("ROVER plans never claim external actions were executed", () => {
  const steps = buildRoverSteps("execution", "Publish the project", 0);
  assert.ok(steps.some(step => /verify|authorize|prepare/i.test(step.action)));
  assert.ok(steps.every(step => !/sent|purchased|published successfully/i.test(step.detail)));
});
