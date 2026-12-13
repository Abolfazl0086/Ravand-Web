# Ravand Web

Standalone web/PWA client for Ravand. This repository owns the browser experience, web shell, web Service Worker, web versioning, and web OTA lifecycle. Android is independently developed and released from [Ravand-Android](https://github.com/Abolfazl0086/Ravand-Android).

## Architecture boundaries
- **Web client:** this repository only. No Android-native project, Gradle outputs, Android OTA channel, or APK artifacts belong here.
- **Shared backend:** Supabase project/functions/schema remain a common service contract. Backend changes must be backward compatible with both clients or coordinated across both.
- **Security:** retain E2EE, local key custody, encrypted outbox, trusted-device and sync-apply guarantees; never log or commit plaintext secrets/DEKs.
- **Deployment:** GitHub Pages expected at https://abolfazl0086.github.io/Ravand-Web/. Verify repository Pages settings and successful deployment before calling a release live.

## Layout
- `index.html`, `app.html`: Pages entry points (root placement intentionally retained).
- `assets/js/`: client modules (auth, device, sync, E2EE, account keys, codecs/journals).
- `assets/icons/`: PWA assets.
- `sw.js`, `manifest.webmanifest`, `version.json`: web-only cache and release metadata.
- `backend/supabase/`: tracked shared backend functions and migrations; not a new Supabase instance.
- `docs/`: architecture/security/product references.
- `tests/`: automated regression tests.

## Development
Static app; no bundler is introduced in this compatibility-preserving migration. Serve the root over HTTP(S) (not `file://`). With Node.js, run:

```sh
node --test tests/*.test.cjs
```

## Refactor roadmap
1. Establish an independent, categorized web baseline while preserving existing behavior.
2. Add CI syntax/test gates and deployment checks.
3. Decompose the large legacy inline shell into focused UI/domain modules with explicit contracts.
4. Keep web release/OTA identifiers and cache namespace independent from Android.

Do not commit credentials, local machine paths, generated output, personal data, or Android-native source.
