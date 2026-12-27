import type { IntakePlan } from "./contracts";

const clean = (value: string) => value.replace(/^[\s,.;:!?-]+|[\s,.;:!?-]+$/g, "").replace(/\s+/g, " ").trim();
const starters = /^(?:i want to|i'd like to|i would like to|i need to|i'm trying to|we want to|we need to|help me|my idea is to|my goal is to)\s+/i;

export function offlineIntake(text: string): IntakePlan {
  const sentence = clean(text.split(/(?<=[.!?])\s+/)[0] || text);
  const relationMatch = sentence.match(/\b(?:so that|in order to|so i can|so we can|that helps|to help|which helps|for)\s+(.+)$/i);
  const andMatch = sentence.match(/\b(?:and|while)\s+(.+)$/i);
  const relationship = relationMatch || andMatch;
  const primaryRaw = relationship ? sentence.slice(0, relationship.index) : sentence;
  const main = clean(primaryRaw.replace(starters, "").replace(/[.!?]+$/, ""));
  const secondaryRaw = relationship?.[1] || "";
  const primaryLabel = (main || sentence).slice(0, 120);
  const primaryKind = /\b(build|create|launch|start|make|develop|design|open)\b/i.test(sentence) ? "project" : /\b(goal|achieve|improve|become|learn)\b/i.test(sentence) ? "goal" : "idea";
  const entities: IntakePlan["entities"] = [{
    kind: primaryKind,
    label: primaryLabel,
    summary: sentence.slice(0, 500),
    salience: 0.76,
  }];
  const edges: IntakePlan["edges"] = [];
  if (secondaryRaw) {
    const secondaryLabel = clean(secondaryRaw).replace(/[.!?]+$/, "").slice(0, 120);
    if (secondaryLabel && secondaryLabel.toLowerCase() !== primaryLabel.toLowerCase()) {
      entities.push({ kind: "goal", label: secondaryLabel, summary: "Intended outcome inferred from the same thought; confirm or refine it as the idea develops.", salience: 0.66 });
      edges.push({ fromLabel: primaryLabel, toLabel: secondaryLabel, relation: "leads_to", strength: 0.68, evidence: sentence });
    }
  }
  return {
    reply: edges.length
      ? `I can see a direction taking shape: “${primaryLabel}” connects to “${entities[1].label}”. I’ve placed both in your reality and linked the intended outcome.`
      : `I’ve given “${primaryLabel}” a place in your reality. As you add context, I can connect it to the people, decisions, and outcomes around it.`,
    entities,
    edges,
  };
}
