"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type RealityEntity = {
  id: string;
  kind: string;
  label: string;
  summary: string;
  salience: number;
  created_at: string;
};
export type RealityEdge = { id: string; from_id: string; to_id: string; relation: string; strength: number; evidence: string };
type PendingIntake = { text: string; queued_at: string };

type RealityState = {
  entities: RealityEntity[];
  edges: RealityEdge[];
  pending: PendingIntake[];
  selectedId: string | null;
  activity: "idle" | "listening" | "thinking" | "discovery";
  drawCalls: number;
  rendererTier: "FULL" | "REDUCED" | "STATIC";
  addIntake: (entities: RealityEntity[], edges: RealityEdge[]) => void;
  queueIntake: (text: string) => void;
  removeQueued: (text: string) => void;
  select: (id: string | null) => void;
  setActivity: (activity: RealityState["activity"]) => void;
  setRenderer: (drawCalls: number, tier?: RealityState["rendererTier"]) => void;
};

export const useRealityStore = create<RealityState>()(persist((set) => ({
  entities: [], edges: [], pending: [], selectedId: null, activity: "idle", drawCalls: 0, rendererTier: "FULL",
  addIntake: (entities, edges) => set(state => ({
    entities: [...state.entities.filter(old => !entities.some(next => next.id === old.id)), ...entities],
    edges: [...state.edges.filter(old => !edges.some(next => next.id === old.id)), ...edges],
  })),
  queueIntake: text => set(state => state.pending.some(item => item.text === text) ? state : ({ pending: [...state.pending, { text, queued_at: new Date().toISOString() }] })),
  removeQueued: text => set(state => ({ pending: state.pending.filter(item => item.text !== text) })),
  select: selectedId => set({ selectedId }),
  setActivity: activity => set({ activity }),
  setRenderer: (drawCalls, rendererTier) => set(state => ({ drawCalls, rendererTier: rendererTier || state.rendererTier })),
}), {
  name: "eldraven-tessera-local",
  storage: createJSONStorage(() => localStorage),
  partialize: state => ({ entities: state.entities, edges: state.edges, pending: state.pending, selectedId: state.selectedId }) as RealityState,
}));
