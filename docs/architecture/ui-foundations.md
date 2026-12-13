# Ravand Web UI foundations

## Product principles
- Persian-first, RTL-native layouts with consistent language and predictable placement.
- Progressive disclosure: show primary navigation and create-task action first; keep secondary preferences grouped.
- One global search controller, one unique input ID, and keyboard-accessible result selection.
- Familiarity over novelty: existing routes, task/project semantics and local data remain intact while the visual layer evolves.
- Accessibility: visible focus, adequate contrast, target sizes, explicit labels and reduced-motion support.

## Shell
- Desktop navigation expands to a labeled 274px sidebar and collapses to a 76px icon rail with tooltips.
- Mobile navigation is a right-origin drawer with a scrim and explicit dismissal.
- Global header exposes menu, brand, contextual page name, search, notifications and profile.
- Sidebar action “کار جدید” uses the existing data-new workflow. Keyboard N is disabled while editing form controls.
- Search shortcuts: Ctrl/Cmd+K and slash; Escape closes search. Arrow keys move through suggestions.

## Tokens
The modern-ui.css layer owns theme tokens for background, surfaces, borders, typography, accent and shadow. The original app.css remains the compatibility component stylesheet until domain-specific styles can be safely consolidated. Do not duplicate tokens in feature modules.

## Safe evolution
Do not rewrite persistence, task identity, IndexedDB attachment storage, backup schemas, E2EE or sync while changing UI. The public shell facade window.RavandApp is intentionally small; feature code should use it instead of reading legacy global state or private storage keys.
