import { createClient } from "@supabase/supabase-js";
import { IntakeInputSchema } from "../../../../lib/aethren/contracts";
import { createGeminiEmbedding, generateIntake } from "../../../../lib/aethren";


export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "I couldn't read that thought. Please try again." }, { status: 400 }); }
  const parsed = IntakeInputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Bring one thought at a time, up to 4,000 characters." }, { status: 400 });

  const recallUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const recallKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const recallToken = (request.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
  let recalledMemories: string[] = [];
  let recallEmbedding: string | null = null;
  if (recallUrl && recallKey && recallToken) {
    try {
      const recallClient = createClient(recallUrl, recallKey, {
        global: { headers: { Authorization: `Bearer ${recallToken}` } },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      const { data: recallAuth } = await recallClient.auth.getUser(recallToken);
      if (recallAuth.user) {
        recallEmbedding = await createGeminiEmbedding(parsed.data.text);
        if (recallEmbedding) {
          const { data } = await recallClient.rpc("match_eldraven_memories", {
            query_embedding: recallEmbedding,
            match_count: 8,
            filter_user_id: recallAuth.user.id,
          });
          recalledMemories = (data || [])
            .filter((row: { similarity?: number }) => (row.similarity ?? 0) >= 0.55)
            .map((row: { content: string }) => row.content);
        }
        if (!recalledMemories.length) {
          const { data } = await recallClient.from("memories").select("content")
            .eq("user_id", recallAuth.user.id)
            .order("occurred_at", { ascending: false }).limit(6);
          recalledMemories = (data || []).map((row: { content: string }) => row.content);
        }
      }
    } catch {
      recalledMemories = [];
      recallEmbedding = null;
    }
  }
  const { plan, provider, inputTokens, outputTokens } = await generateIntake(parsed.data.text, recalledMemories);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  let persistence: "supabase" | "local" = "local";
  let entities = plan.entities.map((entity, index) => ({
    ...entity,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }));
  let edges = plan.edges.map(edge => ({
    ...edge,
    id: crypto.randomUUID(),
    from_id: entities.find(entity => entity.label === edge.fromLabel)?.id || "",
    to_id: entities.find(entity => entity.label === edge.toLabel)?.id || "",
  })).filter(edge => edge.from_id && edge.to_id);

  if (url && key && token) {
    try {
      const supabase = createClient(url, key, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      const { data: authData, error: authError } = await supabase.auth.getUser(token);
      if (authError || !authData.user) return Response.json({ error: "Your session has expired. Sign in again to sync this reality." }, { status: 401 });
      const userId = authData.user.id;
      const entityRows = plan.entities.map(entity => ({ user_id: userId, kind: entity.kind, label: entity.label, summary: entity.summary, salience: entity.salience }));
      const { data: savedEntities, error: entityError } = await supabase.from("entities").insert(entityRows).select("id,kind,label,summary,salience,created_at");
      if (entityError || !savedEntities?.length) throw entityError || new Error("Entity write failed");
      const idByLabel = new Map(savedEntities.map(entity => [entity.label, entity.id]));
      const edgeRows = plan.edges.flatMap(edge => {
        const from_id = idByLabel.get(edge.fromLabel), to_id = idByLabel.get(edge.toLabel);
        return from_id && to_id ? [{ user_id: userId, from_id, to_id, relation: edge.relation, strength: edge.strength, evidence: edge.evidence }] : [];
      });
      let savedEdges: any[] = [];
      if (edgeRows.length) {
        const { data, error } = await supabase.from("edges").insert(edgeRows).select("id,from_id,to_id,relation,strength,evidence");
        if (error) throw error;
        savedEdges = data || [];
      }
      const memoryEmbedding = recallEmbedding || await createGeminiEmbedding(parsed.data.text);
      const memoryRow: Record<string, unknown> = { user_id: userId, source: parsed.data.channel, content: parsed.data.text, kind: "thought" };
      if (memoryEmbedding) memoryRow.embedding = memoryEmbedding;
      const { error: memoryError } = await supabase.from("memories").insert(memoryRow);
      if (memoryError) throw memoryError;
      await supabase.from("events").insert([
        { user_id: userId, type: "thought.received", payload: { text: parsed.data.text, channel: parsed.data.channel } },
        { user_id: userId, type: "assistant.responded", payload: { text: plan.reply, channel: parsed.data.channel } },
        ...savedEntities.map(entity => ({ user_id: userId, type: "entity.created", payload: { id: entity.id, label: entity.label, kind: entity.kind, salience: entity.salience } })),
        ...savedEdges.map(edge => ({ user_id: userId, type: "edge.created", payload: { id: edge.id, from_id: edge.from_id, to_id: edge.to_id, relation: edge.relation } })),
      ]);
      if (provider !== "offline") {
        const today = new Date().toISOString().slice(0, 10);
        const { data: existing } = await supabase.from("usage").select("tokens_in,tokens_out").eq("user_id", userId).eq("day", today).maybeSingle();
        await supabase.from("usage").upsert({ user_id: userId, day: today, tokens_in: (existing?.tokens_in || 0) + inputTokens, tokens_out: (existing?.tokens_out || 0) + outputTokens }, { onConflict: "user_id,day" });
      }
      entities = savedEntities;
      edges = savedEdges;
      persistence = "supabase";
    } catch {
      persistence = "local";
    }
  }

  const worldEvents = entities.map(entity => ({ type: "entity.created", entityId: entity.id, salience: entity.salience }));
  return Response.json({ reply: plan.reply, entities, edges, salience: Math.max(...entities.map(entity => entity.salience), 0), worldEvents, provider, persistence }, { headers: { "Cache-Control": "no-store" } });
}
