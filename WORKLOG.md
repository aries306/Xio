# ELDRAVEN work log

Last updated: 2027-01-02

## Latest source changes — 2027-01-02
**Committed to `phase1-eldraven-foundation`; not yet deployed or browser-verified.**
- Restored explicit `test` and `typecheck` package scripts for the repository CI workflow; Node 24 test execution uses native TypeScript stripping.
- Added tested bearer-token parsing for ROVER execution and corrected the route to use it.
- HINTERLAND now draws persisted entity relationships and caps visible entities/edges to stay within the intended desktop/mobile draw-call budget; reduced renderer tier also lowers motion.
- Room-specific cosmic color fields and a softly breathing, layered-orbit central presence are deployed. ROVERS now offer seven specialized roles (research, discovery, organization, planning, execution handoff, monitoring, problem-solving) with role-specific bounded artifacts; external actions are still not executed.
- Browser voice input now uses continuous recognition with silence-based turn submission, cancels speech when the microphone starts, and speaks voice-turn replies. Voice/text provenance and assistant response events are persisted for authenticated sessions.
- The Discovery & Knowledge route now uses the shared ELDRAVEN room experience rather than the legacy standalone intelligence workspace.
- Each ELDRAVEN room now receives its own atmospheric color field; the central presence has layered orbital geometry and a subtle idle breathing motion.
- AETHREN now receives relevant TESSERA memories through pgvector similarity when embeddings are available, with a recent-memory fallback; the deterministic offline lane can surface only cautious lexical matches as possible connections.
- Added an Identity & Presence room with persistent presence-name and motion preferences; the central reality restores those preferences on sign-in. The main entry now exposes all spaces through its navigation.
- These source changes still need a successful build, a fresh Worker deployment, CI evidence, and real-browser acceptance. They are not marked complete.

## Phase 1 — foundation and intake-to-world spine
**Code:** implemented. **Deployment:** foundation build `92a64f10-7857-495b-8870-2f3f09f88faf` completed successfully on 2026-12-27 and deployed to the Worker URL below. **User acceptance:** not observed.

- Next.js App Router, strict TypeScript, React Three Fiber, Zustand, Zod, Tailwind, OpenNext, Cloudflare Worker.
- Supabase Free project has the ELDRAVEN tables, RLS policies, and pgvector extension.
- AETHREN intake extracts entities/edges with optional Gemini/Groq/OpenRouter/SambaNova free-provider keys and deterministic offline fallback. The intake handler now uses the OpenNext-supported Node.js runtime rather than the unsupported Next.js Edge runtime.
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
- Browser voice now uses continuous recognition with a 1.35-second silence boundary, auto-submits a turn, speaks the reply, and cancels speech when the microphone starts. Authenticated turns persist voice/text provenance and assistant response events. Still missing: Gemini Live native audio, true full-duplex/barge-in behavior, and browser verification.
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
- Semantic recall is now wired into AETHREN intake through pgvector when embeddings are available, with recent-memory fallback and cautious lexical matching in the offline lane. Still missing: the 30-memory retrieval acceptance test and proof that recall is relevant across real user sessions.

## Phase 6 — ROVERS
**Code:** bounded in-reality planning runner implemented; not autonomous external execution.
- ROVER proposals persist in Supabase. Explicit AUTHORIZE & RUN calls an authenticated server route, moves the task through running, builds a structured execution brief from matching user-owned reality entities, persists the artifact, marks done, and records an event.
- The artifact is explicit about scope: it plans and organizes within ELDRAVEN; it does not claim to browse, message, purchase, or operate third-party services.
- Still missing: scheduled Cloudflare Cron execution, broader research/discovery/execution adapters, closed-tab completion proof, and retry/lease protection for concurrent workers.

## Phase 7 — coherent spaces and cross-device continuity
**Code:** partial; realtime subscriptions expanded in the latest source.
- Room-style routes exist for Now, Next, Projects, TESSERA, Knowledge, ROVERS, Learning, and Outcomes.
- Rooms share the same starfield/3D reality and live entity/edge state.
- Main entry now subscribes to Supabase Realtime changes for entities, edges, memories, ROVERS, and profiles; rooms subscribe to memories, ROVERS, events, and entities.
- Voice input now cancels ongoing speech synthesis when listening begins, improving interruption behavior.
- Added an Identity & Presence room with persisted presence name and motion tier; main entry and rooms restore these settings. Still missing: broader preference editing, shared camera position, and measured under-three-second sync across two real devices.

## Deployment and cost
- Separate Worker: `noctharis-eldraven-runtime`.
- Worker URL: https://noctharis-eldraven-runtime.rieza902.workers.dev
- Build `92a64f10-7857-495b-8870-2f3f09f88faf` succeeded and deployed version `3f6a0369-053d-486e-b0c5-e3fa53554aba` to https://noctharis-eldraven-runtime.rieza902.workers.dev.
- Realtime synchronization, speech interruption, and the bounded ROVER execution artifact are committed after that deployment. The newest source (including the ROVER runner and OpenNext runtime correction) still requires a fresh build/deployment and real-browser verification.
- Supabase organization is Free. No paid resource was provisioned. Optional AI providers require free-tier API keys supplied by the owner; no paid key has been added.
- The old Pages project remains untouched.


## Latest verification state — 2027-01-02
- Focused tests for TESSERA context packaging, offline memory matching, and ROVER bearer-token parsing were run in a local Node 22.16 environment using native TypeScript stripping: **9 passed, 0 failed**. A focused TypeScript check for those helper modules also passed. This is not a full project test or browser acceptance run.
- GitHub Actions runs are failing before runner assignment: the job reports `runner_id: 0` and an empty step list. No actionable compiler/test log is exposed by the API. Full repository CI therefore remains unverified.
- Cloudflare Workers Build `ebba706f-9de5-44f4-8c65-7e3366438ebc` completed successfully for source commit `da66668397788499a426f187f9de3f615dae3aa8`; OpenNext compilation, TypeScript validation, bundle generation, asset upload, and Wrangler deployment all completed. Cloudflare build `d10f70e9-d583-4ab8-aafe-a1152c88203e` succeeded for the latest ROVER-role source and deployed Worker version `8a21561c-858e-48e9-a3fc-85ff6842c2cd` (100% traffic). Build `0040498d-a416-4f8f-9b95-37a123fdbd47` also succeeded for the room-atmosphere source. Browser behavior remains unverified.
- Real-browser visual, microphone, sign-in, cross-device, and performance acceptance tests have not been run.

## Honest definition of done
A successful deployment is not proof of a working feature. Each phase remains incomplete until its acceptance test is run in a real browser and the user can observe it. Do not claim native real-time voice, autonomous ROVERS, semantic recall in chat, or cross-device guarantees until those are implemented and tested.
