# NOCTHARIS — ELDRAVEN

ELDRAVEN is a living intelligent reality people enter and shape. It is not a dashboard, a chatbot, or a decorative starfield. NOCTHARIS is the permanent master identity; ELDRAVEN is the living reality; AETHREN is the foundational intelligence; TESSERA is the memory fabric; ROVERS are specialized agents.

## Project rules

- Read `AGENTS.md` before changing the application.
- Build one phase at a time. A phase is complete only after its acceptance criteria are observed by the user.
- Keep total cost at **$0**. No paid plan, card-required dependency, or paid fallback may become part of the core path.
- Never report a deployment as proof that a feature works in the browser.
- Preserve the locked names. Do not invent additional sub-brands.
- All user-owned data must be isolated by Supabase Row Level Security.
- Offline mode must preserve the local experience and queue writes for later synchronization.

## Current stack

| Layer | Implementation |
|---|---|
| Application | Next.js App Router + TypeScript strict |
| 3D reality | Three.js + React Three Fiber + Drei |
| State | Zustand |
| Validation | Zod |
| Styling | Tailwind CSS |
| Runtime | Cloudflare Workers via OpenNext |
| Data/Auth | Supabase Free Postgres + Auth + pgvector |
| Offline path | Deterministic AETHREN extraction + browser-local Zustand persistence |

## Environment

Copy `.env.example` to `.env.local` for local development.

| Variable | Purpose | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | For email-link sign-in and cloud sync |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe Supabase publishable key | For email-link sign-in and cloud sync |
| `GEMINI_API_KEY` | Optional server-only Gemini free-tier key | No — offline AETHREN works without it |
| `GEMINI_MODEL` | Gemini model name | No |
| `GROQ_API_KEY` | Optional free-tier fallback key | No |
| `OPENROUTER_API_KEY` | Optional free model fallback key | No |
| `SAMBANOVA_API_KEY` | Optional free-tier fallback key | No |

Never prefix provider secrets with `NEXT_PUBLIC_`. Never commit real secrets.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Cloudflare Workers

The isolated Phase 1 branch is `phase1-eldraven-foundation`. Its Worker is `noctharis-eldraven-runtime`. Cloudflare Workers Builds is configured to run:

```bash
npm run cf:build
npx wrangler deploy
```

For a local production-runtime preview:

```bash
npm run cf:preview
```

The previous Pages deployment is kept separate while this Worker foundation is validated.

## Phase 1 acceptance

Phase 1 is not complete until all of the following are observed:

- A sentence entered by a user becomes an entity and a visible 3D object.
- Refresh restores the object.
- When a relationship is explicit, its edge is persisted and represented in the response.
- Gemini unavailable or unconfigured: deterministic offline intake still works.
- Supabase unavailable: the current device continues from local state and queues pending writes.
- Renderer draw-call counts are measured on desktop and mobile and remain within the project constitution.
- The user personally verifies the result in the deployed application.

See `WORKLOG.md` for what is done, partial, and unknown. See `AGENTS.md` for the full project constitution.
