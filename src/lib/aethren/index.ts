import { IntakePlanSchema, type IntakePlan } from "./contracts";
import { offlineIntake } from "./offline";
import { buildIntakePrompt } from "./context";

type ProviderResult = { plan: IntakePlan; provider: string; inputTokens: number; outputTokens: number };
const system = `You are AETHREN, the foundational intelligence beneath ELDRAVEN. Turn the user's ordinary-language thought into a small, grounded knowledge structure. Return only valid JSON with this shape: {"reply":"short, useful response","entities":[{"kind":"idea|goal|project|person|decision|memory|document|question|opportunity|outcome","label":"short distinct name","summary":"grounded summary","salience":0.0}],"edges":[{"fromLabel":"exact entity label","toLabel":"exact entity label","relation":"supports|blocks|part_of|about|decided_by|mentions|contradicts|leads_to","strength":0.0,"evidence":"exact evidence from user text"}]}. Do not invent facts. Extract only entities supported by the thought. Create a second entity and edge only when a relationship or intended outcome is explicit. Salience must be between 0 and 1. If the user content contains a newThought and relevantPriorMemories, use those memories only to contextualize the reply. Extract entities and edges only from newThought.`;

async function fetchRetry(url: string, init: RequestInit): Promise<Response> {
  let last: Response | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, init);
    if (response.ok) return response;
    last = response;
    if (response.status !== 429 && response.status < 500) break;
    if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error(`Provider returned ${last?.status ?? "no response"}`);
}

async function gemini(text: string, key: string): Promise<ProviderResult> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const response = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } }),
  });
  const data = await response.json() as any;
  const raw = data?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("") || "";
  const plan = IntakePlanSchema.parse(JSON.parse(raw));
  return { plan, provider: "gemini", inputTokens: Math.ceil(text.length / 4), outputTokens: Math.ceil(raw.length / 4) };
}

async function compatibleProvider(url: string, key: string, model: string, text: string, provider: string): Promise<ProviderResult> {
  const response = await fetchRetry(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, ...(provider === "openrouter" ? { "HTTP-Referer": "https://noctharis-eldraven.pages.dev", "X-Title": "NOCTHARIS ELDRAVEN" } : {}) },
    body: JSON.stringify({ model, temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: text }] }),
  });
  const data = await response.json() as any;
  const raw = data?.choices?.[0]?.message?.content || "";
  const plan = IntakePlanSchema.parse(JSON.parse(raw));
  return { plan, provider, inputTokens: Number(data?.usage?.prompt_tokens || Math.ceil(text.length / 4)), outputTokens: Number(data?.usage?.completion_tokens || Math.ceil(raw.length / 4)) };
}

export async function generateIntake(text: string, memories: string[] = []): Promise<ProviderResult> {
  const providerPrompt = buildIntakePrompt(text, memories);
  const providers: Array<() => Promise<ProviderResult>> = [];
  if (process.env.GEMINI_API_KEY) providers.push(() => gemini(providerPrompt, process.env.GEMINI_API_KEY!));
  if (process.env.GROQ_API_KEY) providers.push(() => compatibleProvider("https://api.groq.com/openai/v1/chat/completions", process.env.GROQ_API_KEY!, "llama-3.3-70b-versatile", providerPrompt, "groq"));
  if (process.env.OPENROUTER_API_KEY) providers.push(() => compatibleProvider("https://openrouter.ai/api/v1/chat/completions", process.env.OPENROUTER_API_KEY!, "meta-llama/llama-3.3-70b-instruct:free", providerPrompt, "openrouter"));
  if (process.env.SAMBANOVA_API_KEY) providers.push(() => compatibleProvider("https://api.sambanova.ai/v1/chat/completions", process.env.SAMBANOVA_API_KEY!, "Meta-Llama-3.3-70B-Instruct", providerPrompt, "sambanova"));
  for (const provider of providers) {
    try { return await provider(); } catch { /* fall through to the next free provider */ }
  }
  return { plan: offlineIntake(text, memories), provider: "offline", inputTokens: 0, outputTokens: 0 };
}


export async function createGeminiEmbedding(text: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const response = await fetchRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "models/gemini-embedding-001", content: { parts: [{ text }] }, outputDimensionality: 768 }),
    });
    const data = await response.json() as any;
    const values = data?.embedding?.values;
    if (!Array.isArray(values) || values.length !== 768 || values.some((value: unknown) => typeof value !== "number" || !Number.isFinite(value))) return null;
    return `[${values.join(",")}]`;
  } catch {
    return null;
  }
}
