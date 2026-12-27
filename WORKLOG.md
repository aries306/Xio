# ELDRAVEN work log

## Phase 1 — scaffold + intake-to-world spine
**Status:** IN PROGRESS — not proven.

### Done
- [x] Audited the repository and separated the new work from the existing Pages deployment.
- [x] Created `phase1-eldraven-foundation` from `noctharis-eldraven-cloudflare`.
- [x] Added `AGENTS.md` with the project constitution.
- [x] Added the approved Next.js / TypeScript / R3F / Drei / Zustand / Zod / Tailwind / OpenNext dependencies and config.
- [x] Added the first R3F world: a Points-based starfield, central presence, salience-scaled entity objects, selection, and a STATIC fallback.
- [x] Added Zustand local persistence for entities, edges, and pending intake.
- [x] Added AETHREN typed contracts, provider fallback chain, retry handling, and deterministic offline extraction.
- [x] Added `POST /api/aethren/intake` with authenticated Supabase persistence and a local fallback.
- [x] Applied the additive ELDRAVEN schema to the existing Supabase Free project. Confirmed the seven tables exist with RLS enabled and pgvector 0.8.2 installed. Older Zuna tables were not changed.
- [x] Created a separate Cloudflare Worker and connected Workers Builds to this branch.
- [x] Added the Supabase URL and publishable key as non-secret runtime configuration. No service-role key or paid AI key is committed.

### Partial
- [ ] Offline local persistence works in code, but queued-write replay has not been browser-tested.
- [ ] Provider chain is implemented for Gemini, Groq, OpenRouter, and SambaNova when keys are supplied; no provider key has been configured or live-tested. Deterministic offline mode is available.
- [ ] Auth flow uses Supabase email OTP links, but email delivery and callback behavior have not been browser-tested.
- [ ] Renderer fallback is implemented, but FULL / REDUCED / STATIC transitions and draw-call limits have not been measured.

### Unknown / not yet proven
- [ ] Cloudflare Workers Build and deployment result. First build exposed a pre-existing malformed JSX expression in the legacy Pages Router file; corrected that syntax on this branch. The latest build is queued, so the corrected build is not yet verified.
- [ ] Live worker URL and browser rendering.
- [ ] Entity and edge rows created for a real signed-in user.
- [ ] Refresh restores the same cloud-backed entity.
- [ ] Desktop and mobile renderer call counts.
- [ ] Supabase outage behavior under actual network failure.
- [ ] Gemini-key-absent behavior in the deployed Worker.

**Cost:** Supabase organization verified as Free. Cloudflare Worker uses the standard Workers usage model; no paid resource was provisioned. Free quotas and inactivity limits still apply.

**Current separation:** the old Pages project remains untouched. The new Worker is a separate runtime. A successful build/deploy will not count as feature verification.
