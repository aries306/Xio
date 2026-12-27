# ELDRAVEN work log

## Phase 1 — scaffold + intake-to-world spine
**Status:** IN PROGRESS — not proven.

- [x] Repository and deployment configuration audited.
- [x] Existing Cloudflare branch isolated in a new working branch.
- [ ] Correct Next.js application is the deployed application (current Pages root config still serves legacy static files).
- [ ] Approved R3F / Drei / Zustand / Tailwind stack installed and build-verified.
- [ ] TESSERA schema created with per-user RLS and pgvector.
- [ ] AETHREN intake gateway and offline deterministic fallback implemented.
- [ ] One sentence persists as an entity and appears as a spatial object after refresh.
- [ ] Desktop/mobile renderer draw-call counts measured.
- [ ] Gemini-key-absent behavior verified.
- [ ] Supabase-unavailable local continuity verified.

**Known current state:** the repository contains a legacy root HTML/JS application and a separate Next.js app. Cloudflare Pages is configured with the repository root as static output. The current Next.js landing scene is CSS artwork, not React Three Fiber. Existing database tables are from an older Zuna implementation and are not the ELDRAVEN schema. No Phase 1 acceptance test has yet been observed.

**Cost constraint:** Supabase organization is currently on the Free plan. Existing project is active and healthy. Use additive schema changes only; do not delete or rewrite existing tables. No paid resources or card-required services may be enabled.
