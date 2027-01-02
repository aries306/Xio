import type { IntakePlan } from "./contracts";

const clean = (value: string) => value.replace(/^[\s,.;:!?-]+|[\s,.;:!?-]+$/g, "").replace(/\s+/g, " ").trim();
const starters = /^(?:i want to|i'd like to|i would like to|i need to|i'm trying to|we want to|we need to|help me|my idea is to|my goal is to)\s+/i;

const recallWords = (value: string) => new Set(
  (value.toLowerCase().match(/[a-z0-9]{4,}/g) || [])
    .filter(word => !["this", "that", "with", "from", "about", "into", "want", "need", "help", "have", "will", "your", "they", "them", "then", "than"].includes(word))
);

export function offlineIntake(text: string, memories: string[] = []): IntakePlan {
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
  const thoughtWords = recallWords(sentence);
  const relatedMemory = memories
    .map(content => {
      const memoryWords = recallWords(content);
      const overlap = [...thoughtWords].filter(word => memoryWords.has(word));
      return { content, overlap: overlap.length, score: overlap.length / Math.max(1, Math.min(thoughtWords.size, memoryWords.size)) };
    })
    .filter(item => item.overlap >= 2 && item.score >= 0.25)
    .sort((a, b) => b.score - a.score)[0];

  const baseReply = edges.length
    ? `I can see a direction taking shape: “${primaryLabel}” connects to “${entities[1].label}”. I’ve placed both in your reality and linked the intended outcome.`
    : `I’ve given “${primaryLabel}” a place in your reality. As you add context, I can connect it to the people, decisions, and outcomes around it.`;
  const reply = relatedMemory
    ? `${baseReply} This may connect to an earlier thought: “${clean(relatedMemory.content).slice(0, 180)}”.`
    : baseReply;

  return { reply, entities, edges };
}
