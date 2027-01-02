export function buildIntakePrompt(text: string, memories: string[] = []): string {
  const relevant = memories.map(value => value.trim()).filter(Boolean).slice(0, 8);
  if (!relevant.length) return text;
  return JSON.stringify({
    newThought: text,
    relevantPriorMemories: relevant,
    instruction: "Use prior memories only as context for the reply. Do not treat them as new user statements. Extract entities and relationships only from newThought."
  });
}
