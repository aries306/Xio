# PROJECT CONSTITUTION — NOCTHARIS / ELDRAVEN

## 1. What we are building
NOCTHARIS is the master brand. ELDRAVEN is the product: a living intelligent reality that people ENTER and EXPERIENCE — not a website, not a dashboard, not a chatbot with a starfield behind it.

Locked names. Never rename, never re-case, never invent alternatives:
- NOCTHARIS — the master creation and permanent brand.
- ELDRAVEN — the living intelligent reality users enter.
- AETHREN — the foundational intelligence (understanding, reasoning, coordination).
- TESSERA — the memory fabric (knowledge, conversations, relationships, context over time).
- HINTERLAND — the living spatial environment where information and connections exist.
- ROVERS — specialized agents that do real work (research, discovery, organization, planning, execution).
- AEVIONT — the broader category concept for the agent class. VEA — the reserved short presence name.
Naming rule: supporting names must feel cinematic, memorable, mysterious, easy to pronounce. NEVER coin new names ending in "-IA" or "-ION". Do not invent new sub-brands without asking.

## 2. The law of the experience
A 3D background is NOT a 3D living reality. Every element must exist because something happened.
1. Experience before explanation. The first five minutes must demonstrate the intelligence, not describe it.
2. Living reality, not dashboard. No tables of cards, no admin panels, no Facebook-shaped layouts.
3. Intelligence before decoration. Animation represents real activity. If nothing happened, nothing moves.
4. Conversation before commands. The user speaks in ordinary language; there is no rigid command grammar.
5. Continuity over isolated sessions. TESSERA connects today to three weeks ago.
6. Discovery, not retrieval. AETHREN surfaces a connection or opportunity the user did not ask for.
7. Action, not answers. ROVERS return artifacts (plans, findings, task lists), not paragraphs.
8. One coherent reality. Workspace, TESSERA, Discovery, ROVERS, Projects, Identity all feel like rooms in one place — never like separate websites.
9. Personal identity. The conversational presence is a presence, distinct from AETHREN, and eventually nameable and customizable by the user.
10. Real functionality. NO DEAD BUTTONS. Every control performs its labelled action or it does not ship.
11. Smooth and beautiful. It must hold frame rate on a mid-range laptop and a phone.
12. Zero dollars. See section 4.

## 3. What the user explicitly hates (do not reproduce these)
- Conventional dashboards, static panels, card grids, generic login pages, ordinary chat windows.
- Placeholder features presented as finished. "Coming soon." Disabled buttons with no reason shown.
- Visual prototypes that don't actually work.
- Repeating the same words the user already used back at them instead of producing a discovery.

## 4. The zero-dollar law (HARD CONSTRAINT)
Total cost must be $0. Free trial is acceptable ONLY for optional extras, never for a core path. If a dependency needs a credit card to stay alive, it is not allowed as a dependency.

Approved stack — do not substitute without asking:
- Framework: Next.js (App Router) + TypeScript, strict mode.
- 3D: three.js via @react-three/fiber + @react-three/drei.
- State: zustand. Validation: zod. Styling: Tailwind CSS.
- Hosting: Cloudflare Workers + Pages (free tier, no card). Use OpenNext/Workers adapter for Next.js, or static export + Workers API if the adapter fights the free CPU limit (10ms CPU per request — keep request handlers I/O-bound, never compute-heavy).
- Database + Auth + Realtime + embeddings store: Supabase Free (500 MB Postgres, pgvector, 50k MAU, Realtime 2M messages/month). No card.
- Vector fallback if Supabase is unavailable: Cloudflare Vectorize Free (30M queried dims/month).
- Intelligence: Gemini API free tier (Google AI Studio key, no card).
- Real-time voice: Gemini Live API (free tier) for the "presence" session; browser Web Speech API (SpeechRecognition + speechSynthesis) as the always-available zero-quota fallback path.
- Spare reasoning lanes, in this fallback order when a 429 arrives: Gemini free → Groq free (100 req/day) → OpenRouter :free models (50 req/day) → SambaNova free (20 req/day).
- Background jobs: Cloudflare Cron Triggers (free) for ROVERS sweeps and the Supabase keep-alive.

Forbidden: any paid tier, any card-required service as a dependency, any per-seat pricing, any managed graph DB, any hosted vector DB you must upgrade to keep running. Never add a payment method to Upstash.

## 5. Quota reality — design AROUND it, don't wish it away
- Gemini Live free tier is roughly 5 req/min and ~20 requests per day. Budget one voice session per user visit, not a permanent open socket.
- The Gemini Live WebSocket closes after 120 seconds with no client input. Never leave it idling; close cleanly (code 1000) when the presence session ends.
- Never put a long-lived API key in browser code. Mint a short-lived ephemeral token on a server route (or use the BidiGenerateContentConstrained endpoint with access_token) and set the shortest TTL that covers the session.
- Every AI call goes through ONE server module (lib/aethren/) with provider fallback chain, retry with exponential backoff, 429 detection, per-user daily token counter, and a cached last-good response.
- Graceful degradation is a feature, not an error: when quota is exhausted, the world stays alive on local data from TESSERA, the presence switches to browser speech, and the UI says so in-world ("AETHREN is resting") — never a raw stack trace or a spinner of death.
- Supabase free projects pause after 7 days of inactivity: add a Cloudflare cron ping every 3 days.
- If the app will ever be used by people in the EEA, UK or Switzerland, note in README that Gemini's unpaid tier terms restrict production API clients for those users; keep a provider switch so a paid-terms or alternate lane can be enabled with one env var.

## 6. Performance law
Maintain FULL / REDUCED / STATIC tiers:
- Draw calls: <= 250 desktop, <= 120 mobile. Instance repeated geometry. Read renderer.info.render.calls.
- DPR: desktop <= 1.5, mobile <= 1.0.
- Particles: <= 20,000 desktop, <= 5,000 mobile.
- Bloom only in FULL; off on mobile and REDUCED.
- Use drei PerformanceMonitor with flipflops={3} and onFallback -> STATIC; regress performance on camera movement.
- Respect prefers-reduced-motion while keeping state changes.
- STATIC tier remains interactive through DOM.
- No layout shift, no blocking WebGL init behind conversation, no >250 KB JS first paint.

## 7. Data law
All tables use RLS tied to auth.uid():
- entities(id, user_id, kind, label, summary, salience, created_at, updated_at)
- edges(id, user_id, from_id, to_id, relation, strength, evidence, created_at)
- memories(id, user_id, source, content, embedding vector(768), kind, occurred_at)
- events(id, user_id, type, payload, created_at)
- rovers(id, user_id, role, objective, status, result, created_at)
- profiles(id, user_id, presence_name, voice_id, palette, motion_level, preferences)
- usage(user_id, day, tokens_in, tokens_out, live_sessions)
Every intake extracts entities and edges, links to existing ones, recomputes salience. Salience drives visual prominence. Knowledge graph traversal is SQL recursive CTE + pgvector. If Supabase is unreachable, continue from local state, queue writes, replay when back. Embeddings use Gemini free tier or a local in-worker model.

## 8. How you work
- Build one phase at a time. Do not start the next phase until the user confirms.
- Before coding a phase, state a 5-line plan. After coding, list exact files added/changed and commands to run.
- If anything cannot be done free, say so before building a workaround.
- Never claim a feature works until observed. If untested, say "untested".
- Secrets stay in .env.local; commit only .env.example. Never inline or log keys.
- Keep README environment variables current and WORKLOG.md honest about done, partial, and unknown.
