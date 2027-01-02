import { z } from "zod";

export const EntityKindSchema = z.enum(["idea","goal","project","person","decision","memory","document","question","opportunity","outcome"]);
export const RelationSchema = z.enum(["supports","blocks","part_of","about","decided_by","mentions","contradicts","leads_to"]);

export const IntakeInputSchema = z.object({
  text: z.string().trim().min(1).max(4000),
  channel: z.enum(["text", "voice"]).default("text"),
});

export const EntityDraftSchema = z.object({
  kind: EntityKindSchema,
  label: z.string().trim().min(1).max(240),
  summary: z.string().max(1200).default(""),
  salience: z.number().min(0).max(1).default(0.55),
});

export const EdgeDraftSchema = z.object({
  fromLabel: z.string().trim().min(1).max(240),
  toLabel: z.string().trim().min(1).max(240),
  relation: RelationSchema,
  strength: z.number().min(0).max(1).default(0.55),
  evidence: z.string().max(1200).default(""),
});

export const IntakePlanSchema = z.object({
  reply: z.string().min(1).max(1200),
  entities: z.array(EntityDraftSchema).min(1).max(8),
  edges: z.array(EdgeDraftSchema).max(12),
});

export type EntityDraft = z.infer<typeof EntityDraftSchema>;
export type EdgeDraft = z.infer<typeof EdgeDraftSchema>;
export type IntakePlan = z.infer<typeof IntakePlanSchema>;
