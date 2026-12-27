# NOCTHARIS / ELDRAVEN — Cloudflare foundation

This isolated branch is the NOCTHARIS / ELDRAVEN Cloudflare implementation. It does not replace the existing production branch.

## Current implementation

- Three.js starfield with a high-density particle field, animated glow shader, central intelligence presence, spatial thought objects and connections.
- Event-driven visual response to listening, thinking, speaking, discovery, memory creation, project creation and Rover work.
- Smooth camera focus transition toward selected thought objects.
- Same-origin Pages Worker API, D1 persistence and Workers AI responses.
- Account registration/sign-in, bearer sessions, TESSERA memories, spatial nodes, graph edges, projects, Rover tasks and conversation history.
- Browser speech recognition and speech synthesis where supported.

## Next development cycle

1. **Environmental immersion:** deepen volumetric/nebula shaders, richer particle layers, interaction choreography, camera easing and accessibility/performance controls. Current work is the first reactive-scene increment, not the final environment.
2. **Conversational voice:** design a secure real-time audio session with WebSocket transport, interruption handling and VAD. Current voice remains browser speech recognition plus speech synthesis; it is not full duplex.
3. **Semantic TESSERA:** generate embeddings with Workers AI and retrieve related memories by vector similarity. Cloudflare's documented embedding model is `@cf/baai/bge-base-en-v1.5` (768 dimensions). Evaluate whether Cloudflare Vectorize fits the no-paid-services constraint before provisioning it; a small D1-backed prototype can be evaluated first.
4. **ROVERS:** add scoped tool permissions, explicit user approvals for external side effects, durable task state and event-driven progress. Rovers currently provide bounded AI-assisted planning/research text and do not execute external actions.
5. **Synchronization and QA:** validate D1-backed cross-session state, session expiry and multi-device behavior; test desktop/mobile layouts, microphone permission paths, reconnects and browser compatibility.

## Runtime and account notes

- Cloudflare Pages project: `noctharis-eldraven`
- Production branch for this isolated Pages project: `noctharis-eldraven-cloudflare`
- D1 database binding: `DB`
- Workers AI binding: `AI`
- Static build output directory: repository root.

Known launch gaps include email verification, password reset, rate limiting, CSRF protections, account deletion, stronger abuse controls, full-duplex voice, VAD, semantic retrieval and autonomous external integrations. Do not describe these as complete until implemented and runtime-tested.

Cloudflare deployment success confirms the Pages build and deployment stages, not end-to-end browser behavior. Browser-based runtime QA is still required. Workers AI and any optional Cloudflare services are subject to account allowances and current pricing; do not enable paid resources without explicit approval.
