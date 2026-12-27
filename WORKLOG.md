# ELDRAVEN work log

Last updated: 2026-12-27

## Phase 1 — foundation and intake-to-world spine
**Code:** implemented. **Deployment:** foundation build `92a64f10-7857-495b-8870-2f3f09f88faf` completed successfully on 2026-12-27 and deployed to the Worker URL below. **User acceptance:** not observed.

- Next.js App Router, strict TypeScript, React Three Fiber, Zustand, Zod, Tailwind, OpenNext, Cloudflare Worker.
- Supabase Free project has the ELDRAVEN tables, RLS policies, and pgvector extension.
- AETHREN intake extracts entities/edges with optional Gemini/Groq/OpenRouter/SambaNova free-provider keys and deterministic offline fallback.
- Device-local state persists in Zustand; queued intake can replay when authenticated.
- Central presence, starfield, entity objects, selection, graph edges, camera focus, and renderer fallback are implemented.
- Still unproven: browser input → entity → visible object → refresh restore; offline replay; draw-call limits; real user cloud persistence.

## Phase 2 — arrival and cinematic first contact
**Code:** implemented, not browser-verified.
- First-arrival overlay, skippable spoken script, single-use local flag, star pulse, and reduced-motion styling.
- The arrival is started by a user gesture to respect browser audio autoplay restrictions.
- Still unproven: exact 20–28 second timing, actual speech playback, no repeat on refresh, visual quality on desktop/mobile.

## Phase 3 — voice
**Code:** partial, not browser-verified.
- Browser speech recognition continuous mode with silence-based submission.
- Browser speech synthesis reads the response and cancels when listening begins.
- Still missing: Gemini Live native audio, true full-duplex/barge-in behavior, session continuity and durable voice-turn transcript rows.
- Voice is browser-dependent and requires microphone permission.

## Phase 4 — event-causal HINTERLAND / knowledge graph
**Code:** partial, not browser-verified.
- Entity and edge objects render in the 3D world; selected entities smoothly draw camera focus.
- DOM-backed room lists expose entities and grounded connections.
- Still missing: full causal visual event mapping, robust graph accessibility/keyboard model, and measured renderer performance on real devices.

## Phase 5 — TESSERA memory
**Code:** partial.
- Thought intake writes user-owned memory rows.
- Optional Gemini embedding generation targets 768 dimensions; SQL RPC supports authenticated vector similarity search.
- Memory room can list and permanently delete records.
- Semantic recall is not yet wired into AETHREN conversational responses; no 30-memory retrieval acceptance test has been run.

## Phase 6 — ROVERS
**Code:** partial; no autonomous execution.
- ROVER task proposals persist in Supabase with explicit status.
- Current authorization path deliberately records a blocked state because no real execution adapter is connected.
- Still missing: Cloudflare Cron queue runner, actual bounded task execution, source/artifact persistence, deterministic handoffs, and closed-tab completion proof.
- No task is represented as completed unless a real runner produces its result.

## Phase 7 — coherent spaces and cross-device continuity
**Code:** partial.
- Room-style routes exist for Now, Next, Projects, TESSERA, Knowledge, ROVERS, Learning, and Outcomes.
- Rooms share the same starfield/3D reality and live entity/edge state.
- Main entry now subscribes to Supabase Realtime changes for entities, edges, memories, ROVERS, and profiles; rooms subscribe to memories, ROVERS, events, and entities.
- Voice input now cancels ongoing speech synthesis when listening begins, improving interruption behavior.
- Still missing: profiles/preferences editing and persistence, shared camera position, and measured under-three-second sync across two real devices.

## Deployment and cost
- Separate Worker: `noctharis-eldraven-runtime`.
- Worker URL: https://noctharis-eldraven-runtime.rieza902.workers.dev
- Build `92a64f10-7857-495b-8870-2f3f09f88faf` succeeded and deployed version `3f6a0369-053d-486e-b0c5-e3fa53554aba` to https://noctharis-eldraven-runtime.rieza902.workers.dev.
- Subsequent Realtime/voice-interruption source changes are committed but require a fresh deployment and browser verification.
- Supabase organization is Free. No paid resource was provisioned. Optional AI providers require free-tier API keys supplied by the owner; no paid key has been added.
- The old Pages project remains untouched.

## Honest definition of done
A successful deployment is not proof of a working feature. Each phase remains incomplete until its acceptance test is run in a real browser and the user can observe it. Do not claim native real-time voice, autonomous ROVERS, semantic recall in chat, or cross-device guarantees until those are implemented and tested.
