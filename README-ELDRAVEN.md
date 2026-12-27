# NOCTHARIS / ELDRAVEN — Cloudflare foundation

This isolated branch is the NOCTHARIS / ELDRAVEN Cloudflare implementation. It does not replace the existing production branch.

## Current implementation

- Three.js starfield with a high-density particle field, animated glow shader, central intelligence presence, spatial thought objects and connections.
- Event-driven visual response to listening, thinking, speaking, discovery, memory creation, project creation and Rover work.
- Smooth camera focus transition toward selected thought objects.
- Same-origin Pages Worker API, D1 persistence and Workers AI responses.
- Account registration/sign-in, bearer sessions, TESSERA memories, spatial nodes, graph edges, projects, Rover tasks and conversation history.
- Browser speech recognition with silence-based automatic turn submission (browser speech engine supplies endpointing; this is not server-side VAD or full-duplex streaming).\n- Periodic D1 state refresh while the app is visible, supporting cross-device updates when a session is active.\n- Relevance-ranked memory context for chat using weighted lexical overlap; this is an interim retrieval improvement, not vector embeddings.

## Next development cycle

1. **Environmental immersion:** deepen volumetric/nebula shaders, richer particle layers, interaction choreography, camera easing and accessibility/performance controls. Current work is the first reactive-scene increment, not the final environment.
2. **Conversational voice:** design a secure real-time audio session with WebSocket transport, interruption handling and VAD. Current voice remains browser speech recognition plus speech synthesis; it is not full duplex.
3. **Semantic TESSERA:** the current increment ranks stored memories by relevance to the current message using weighted term overlap. True vector embeddings and semantic similarity are still outstanding. Do not provision paid Vectorize or invoke potentially billable embedding inference without confirming a zero-cost allowance.
4. **ROVERS:** tasks are persisted in D1 and can be retrieved from the authenticated queue endpoint. The current Rover still returns bounded AI-assisted planning/research text synchronously; it does not yet run background jobs, stream live progress, or execute external APIs. Add scoped read-only integrations and explicit approval gates before side effects.
5. **Synchronization and QA:** the visible app now refreshes D1-backed state periodically and on tab return. Cross-session persistence is implemented at the API/data layer, but multi-device behavior, session expiry, mobile layouts, microphone permission paths and browser compatibility still require live browser QA.

## Runtime and account notes

- Cloudflare Pages project: `noctharis-eldraven`
- Production branch for this isolated Pages project: `noctharis-eldraven-cloudflare`
- D1 database binding: `DB`
- Workers AI binding: `AI`
- Static build output directory: repository root.

Known launch gaps include email verification, password reset, rate limiting, CSRF protections, account deletion, stronger abuse controls, full-duplex voice, VAD, semantic retrieval and autonomous external integrations. Do not describe these as complete until implemented and runtime-tested.

Cloudflare deployment success confirms the Pages build and deployment stages, not end-to-end browser behavior. Browser-based runtime QA is still required. Workers AI and any optional Cloudflare services are subject to account allowances and current pricing; do not enable paid resources without explicit approval.
