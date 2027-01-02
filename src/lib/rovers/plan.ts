export type RoverStep = { order: number; action: string; detail: string };

const roleTemplates: Record<string, Array<[string, string]>> = {
  research: [
    ["Frame the research question", "Define the exact question, boundaries, and what would count as useful evidence."],
    ["Inventory available evidence", "Review saved reality items and separate first-hand evidence from assumptions."],
    ["Identify information gaps", "List what is missing and what source would be appropriate to verify it."],
    ["Compare findings", "Organize confirmed points, disagreements, and unresolved questions without inventing sources."],
    ["Prepare a research brief", "Create a sourced outline and mark every external lookup that still requires access."]
  ],
  discovery: [
    ["Map the opportunity", "Describe the emerging opportunity and the user outcome it could improve."],
    ["Find related signals", "Connect matching saved entities and distinguish repeated signals from coincidence."],
    ["Surface alternatives", "List plausible interpretations and what evidence would distinguish them."],
    ["Rank hypotheses", "Order possibilities by relevance and confidence, keeping uncertainty visible."],
    ["Record the discovery", "Save a concise discovery brief with the evidence and open questions."]
  ],
  organization: [
    ["Inventory the material", "Gather relevant ideas, projects, decisions, and memories from this reality."],
    ["Group related items", "Create coherent groups while preserving the original wording and provenance."],
    ["Resolve duplication", "Flag likely duplicates and contradictions for human review rather than silently merging them."],
    ["Set a useful structure", "Propose labels, priorities, and dependencies that can be reviewed."],
    ["Prepare the organized view", "Produce a structured organization artifact and list all proposed changes."]
  ],
  planning: [
    ["Define the outcome", "Translate the objective into an observable success condition."],
    ["Gather relevant context", "Review the related items linked below and identify missing inputs."],
    ["Identify dependencies", "Separate confirmed context from assumptions and blockers."],
    ["Sequence the work", "Order the smallest verifiable steps before dependent work."],
    ["Prepare the plan", "Create a checklist with owners, dependencies, and verification criteria."]
  ],
  execution: [
    ["Confirm authorization and scope", "Check the requested outcome and the exact actions the user has authorized."],
    ["Prepare the smallest safe action", "Identify a reversible in-reality action that can be prepared without external access."],
    ["Check prerequisites", "List credentials, approvals, and dependencies that must be supplied before external execution."],
    ["Define verification", "Specify the evidence needed to prove the action succeeded."],
    ["Prepare an execution handoff", "Create a ready-to-review handoff; no external action is claimed as completed."]
  ],
  monitoring: [
    ["Define the signal", "Choose the observable event or metric that would indicate progress or risk."],
    ["Establish a baseline", "Use only available records and mark any missing baseline data."],
    ["Set thresholds", "Propose clear conditions for normal, warning, and blocked states."],
    ["Plan the response", "Describe what should happen when a threshold is crossed and where approval is needed."],
    ["Prepare a monitoring brief", "Save the signal definitions, thresholds, and response plan."]
  ],
  "problem-solving": [
    ["State the problem", "Describe the observed issue separately from assumptions about its cause."],
    ["Gather evidence", "Collect relevant saved events, decisions, and context."],
    ["Generate candidate causes", "List plausible causes and the evidence that would support or rule out each."],
    ["Choose a safe test", "Select the smallest reversible test that can distinguish the leading explanations."],
    ["Prepare the resolution brief", "Record the recommended next test, expected result, and rollback condition."]
  ]
};

export function buildRoverSteps(role: string, objective: string, relatedCount: number): RoverStep[] {
  const template = roleTemplates[role] || roleTemplates.planning;
  return template.map(([action, detail], index) => ({
    order: index + 1,
    action,
    detail: index === 1 && relatedCount > 0
      ? `${detail} ${relatedCount} related reality items were found for “${objective.slice(0, 100)}”.`
      : detail
  }));
}
