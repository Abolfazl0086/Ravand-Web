# Ravand Web

Standalone browser/PWA client. This repository exclusively owns the web application, web shell, web Service Worker, web versioning, GitHub Pages deployment, and web OTA lifecycle. Android is independently developed and released from [Ravand-Android](https://github.com/Abolfazl0086/Ravand-Android).

## Architecture boundaries
- **Web client:** this repository only. Android-native sources, Gradle outputs, APK/AAB artifacts and Android OTA are excluded.
- **Shared backend:** Supabase functions/schema are a common service contract. Breaking backend changes require coordinated rollout; additive/backward-compatible changes are preferred.
- **Security:** preserve E2EE, local key custody, encrypted outbox, trusted-device and sync-apply guarantees. Never log or commit plaintext secrets/DEKs/recovery material.
- **Deployment:** expected Pages URL is https://abolfazl0086.github.io/Ravand-Web/. Confirm Pages configuration and a successful deployment before calling a release live.

## Layout
- `index.html`: root Pages/PWA entrypoint (kept at root for stable routing).
- `assets/css/app.css`: extracted styles, retaining original cascade order.
- `assets/js/`: ordered app/integration scripts and focused auth/device/sync/crypto modules.
- `assets/icons/`: PWA artwork.
- `sw.js`, `manifest.webmanifest`, `version.json`: web-only cache and OTA metadata.
- `supabase/`: tracked shared backend functions and migrations (not a new Supabase project).
- `docs/`: architecture/security and design reference.
- `tests/`: Node regression tests.
- `.github/workflows/web-ci.yml`: syntax, regression, browser and packaging checks.
- `.github/workflows/pages-deploy.yml`: runtime-only artifact deployment to GitHub Pages.
- `scripts/build-pages.cjs`: verifies and packages only public web runtime assets.

## Development
Static app; no bundler. Serve root over HTTP(S), not `file://`. Node 24+:

```sh
npm run verify
npm run build:pages
```

The Pages workflow publishes only the runtime shell (HTML, manifest, Service Worker, version file and assets), not docs, tests or Supabase source. On first deployment, set **Repository Settings → Pages → Build and deployment → Source = GitHub Actions** if Pages has not been enabled yet. The workflow safely skips deployment and emits a warning if Pages is not enabled or is still configured for branch publishing. It uses the built-in token and intentionally does not attempt to enable Pages with an admin/PAT secret. After switching the source to GitHub Actions, a push to main (or manual workflow dispatch) starts deployment; inspect the run and its deploy step before treating the site as live.

## Current UI foundation

The web shell now has grouped Persian RTL navigation, an icon-only desktop rail, a dismissible mobile drawer/backdrop, one global search controller, contextual page labeling, and keyboard shortcuts (Ctrl/Cmd+K or slash for search; N for a new task). Feature modules should use the stable window.RavandApp facade rather than reading legacy state/storage directly.

## Next refactor stage
Continue extracting task, project, planner, notes and profile/settings domain modules behind explicit state/event contracts. The current Chromium smoke suite covers the shell, task create/edit/search, profile dialog, desktop rail and mobile drawer; expand it next to cover auth-state transitions, storage migrations, sync conflict handling and offline/OTA behavior. Keep the compatibility renderer until each feature is proven against existing user data; avoid a flag-day rewrite.

## Storage compatibility
GitHub Pages origin remains `github.io`; browser origin-scoped storage can be shared across project paths, while Service Worker scopes are path-specific. Never clear user storage as part of deployment.
