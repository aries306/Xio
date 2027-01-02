import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { extractBearerToken } from "../../../../lib/rovers/auth";

const inputSchema = z.object({ roverId: z.string().uuid() });
const words = (value: string) => Array.from(new Set(value.toLowerCase().match(/[a-z0-9]{4,}/g) || []));

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ error: "A valid ROVER task is required." }, { status: 400 }); }
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "The ROVER task identifier is invalid." }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const token = extractBearerToken(request.headers.get("Authorization"));
  if (!url || !key || !token) return Response.json({ error: "Sign in to authorize and run a ROVER." }, { status: 401 });

  const supabase = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: auth, error: authError } = await supabase.auth.getUser(token);
  if (authError || !auth.user) return Response.json({ error: "Your session has expired. Sign in again." }, { status: 401 });

  const { data: rover, error: roverError } = await supabase.from("rovers")
    .select("id,user_id,role,objective,status")
    .eq("id", parsed.data.roverId)
    .eq("user_id", auth.user.id)
    .single();
  if (roverError || !rover) return Response.json({ error: "This ROVER task was not found in your reality." }, { status: 404 });
  if (rover.status !== "proposed" && rover.status !== "authorized") {
    return Response.json({ error: `This task is ${rover.status} and cannot be run again.` }, { status: 409 });
  }

  const { error: startError } = await supabase.from("rovers").update({ status: "running" })
    .eq("id", rover.id).eq("user_id", auth.user.id).in("status", ["proposed", "authorized"]);
  if (startError) return Response.json({ error: "The ROVER could not enter its running state." }, { status: 409 });

  try {
    const { data: entities, error: entityError } = await supabase.from("entities")
      .select("id,kind,label,summary,salience,created_at")
      .eq("user_id", auth.user.id)
      .order("salience", { ascending: false })
      .limit(100);
    if (entityError) throw entityError;

    const objectiveWords = words(rover.objective);
    const matched = (entities || []).map(entity => {
      const haystack = words(`${entity.label} ${entity.summary}`);
      const overlap = objectiveWords.filter(word => haystack.includes(word)).length;
      return { ...entity, relevance: objectiveWords.length ? overlap / objectiveWords.length : 0 };
    }).filter(entity => entity.relevance > 0).sort((a, b) => b.relevance - a.relevance).slice(0, 8);

    const artifact = {
      type: "bounded_execution_brief",
      title: `Execution brief: ${rover.objective.slice(0, 90)}`,
      objective: rover.objective,
      scope: "In-reality planning and organization only. No external websites, accounts, messages, purchases, or irreversible actions were accessed.",
      steps: [
        { order: 1, action: "Clarify the desired outcome", detail: `Restate the success condition for: ${rover.objective}` },
        { order: 2, action: "Gather relevant context", detail: matched.length ? `Review the ${matched.length} related items linked below.` : "No existing reality items matched the objective; this brief is based only on the task wording." },
        { order: 3, action: "Identify dependencies and unknowns", detail: "Separate confirmed context from assumptions; resolve missing inputs before committing to external work." },
        { order: 4, action: "Sequence the work", detail: "Complete the smallest verifiable action first, then proceed through dependent steps." },
        { order: 5, action: "Verify the outcome", detail: "Check each deliverable against the original objective and record evidence before marking external work complete." }
      ],
      relatedRealityItems: matched.map(entity => ({ id: entity.id, kind: entity.kind, label: entity.label, summary: entity.summary, relevance: Number(entity.relevance.toFixed(3)) })),
      limitations: ["This built-in runner creates an actionable plan from the user's saved reality. It does not claim to perform external research or operate third-party services."],
      createdAt: new Date().toISOString()
    };

    const { error: finishError } = await supabase.from("rovers").update({ status: "done", result: { state: "done", artifact } })
      .eq("id", rover.id).eq("user_id", auth.user.id).eq("status", "running");
    if (finishError) throw finishError;
    await supabase.from("events").insert({ user_id: auth.user.id, type: "rover.completed", payload: { roverId: rover.id, role: rover.role, artifactType: artifact.type, relatedItems: matched.length } });
    return Response.json({ status: "done", artifact }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    await supabase.from("rovers").update({ status: "blocked", result: { state: "blocked", reason: "The task started but its artifact could not be saved. Retry after checking the cloud connection." } })
      .eq("id", rover.id).eq("user_id", auth.user.id).eq("status", "running");
    return Response.json({ error: "The ROVER started but could not save its artifact. The task has been marked blocked." }, { status: 503 });
  }
}
