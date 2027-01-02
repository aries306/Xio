import { RealityRoom } from "./eldraven/RealityRoom";

type ViewKey = "now" | "next" | "projects" | "memory" | "intelligence" | "agents" | "learning" | "effect" | "identity";

export function CommandView({ view }: { view: ViewKey }) {
  return <RealityRoom room={view} />;
}
