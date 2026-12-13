# Web architecture and migration baseline

## Runtime topology
The web app is served as a static GitHub Pages site under `/Ravand-Web/`. `index.html` remains the root document to avoid breaking Pages routing and PWA install behavior. Styles and browser scripts are externalized under `assets/css` and `assets/js`. The current extracted files are named/order-prefixed to preserve the original synchronous execution order; this is a compatibility migration, not the final domain-module decomposition.

## Responsibilities
- `assets/js/00-application.js`: existing application bootstrap and UI runtime.
- `assets/js/01-integration.js`: legacy workflow integration layer.
- `assets/js/02-pwa-install.js`: install/update prompt and PWA lifecycle.
- `assets/js/03-locale.js`: locale/text normalization and UI behavior.
- `assets/js/04-responsive-layout.js`: responsive/mobile behavior.
- `assets/js/ravand-*.js`: authentication, device registration, synchronization, encryption, key-envelope, identity-map, outbox, codec and apply-journal modules.
- `sw.js`: web-only Service Worker cache namespace and offline fallback.
- `version.json`: web OTA counter. Never use it to infer Android release version.

## Persistence and compatibility
Existing task/project storage, IndexedDB attachment store, backup formats and legacy migration behavior are retained. Because the GitHub Pages origin remains `github.io`, origin-scoped storage APIs can be shared across project paths; the new Service Worker scope is path-scoped. Do not clear browser storage as part of deployment.

## Backend
The checked-in `supabase/` directory tracks the shared project's edge functions and migrations. This is not a separate Supabase project. Treat deployed schema/functions as shared contracts with Android. Use additive/backward-compatible changes or coordinate a client rollout before breaking changes.

## Security invariants
- E2EE payloads and DEK envelopes stay encrypted at rest and in transit.
- Never put credentials, plaintext keys, recovery secrets, or user content in logs or source control.
- Preserve server-side authorization, device binding, replay/revision controls, and outbox/journal semantics.
- Do not silently downgrade encryption or bypass validation to make a sync test pass.

## Planned refactor
1. Add automated syntax and regression checks.
2. Extract UI into feature-oriented modules (tasks, projects, planner, profile/settings) and define explicit state/event contracts.
3. Replace compatibility globals gradually; avoid a flag-day rewrite that jeopardizes local data.
4. Add browser-level tests for guest/auth, offline/online shell, OTA rollback and data migration.
5. Keep web release artifacts, cache keys, Pages URL and OTA manifest exclusive to this repository.
