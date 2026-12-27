# NOCTHARIS / ELDRAVEN — Cloudflare foundation

This isolated branch is a separate Cloudflare Pages implementation. It does not replace the existing production branch.

- Immersive client: Three.js and browser speech APIs.
- Pages Worker: same-origin application API.
- D1: accounts, sessions, memories, spatial nodes, graph edges, Rover tasks and conversation history.
- Workers AI binding: conversational and Rover responses.
- Account memory persists across devices after signing in.

Cloudflare Pages project: noctharis-eldraven
Production branch for this isolated Pages project: noctharis-eldraven-cloudflare
Build command: empty (static root)
Build output directory: .
Wrangler config: wrangler.toml

Known limitations: speech recognition availability varies by browser; current voice is push-to-talk, not full duplex. Workers AI is subject to the free daily allocation. Rovers complete bounded model-assisted research/planning but do not execute external actions or claim live web research. Graph links currently use shared meaningful terms, not vector embeddings. Before public launch, add email verification, password reset, rate limiting, CSRF protections, account deletion, and stronger abuse controls.
