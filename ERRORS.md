# AI Error Log

Use this file as a compact memory of recurring AI mistakes.

## Rules

- One error per line
- Keep each line actionable and specific
- Use format: `[YYYY-MM-DD] <scope>: <wrong> -> <right>`
- Add only confirmed/recurrent mistakes and avoid duplicates

## Entries

- [2026-02-19] Vuetify 4 typography: old `text-h1`..`text-h6` classes -> use MD3 classes (`text-display-large`, `text-headline-medium`, `text-body-large`, etc.). Responsive: `text-display-small text-sm-display-medium`
- [2026-02-22] functions: new or modified functions without JSDoc header -> always add JSDoc (description + `@param` for each arg + `@returns` for non-void return values and all async functions)
- [2026-02-22] tests: never patch code to pass a test -> if a test is wrong, fix the test; if logic needs refactoring, refactor it
- [2026-02-23] pr skill: stopping after `gh pr ready` -> always enter the monitor loop (wait CI → 3min grace → read feedback → iterate) until stop condition is met
- [2026-02-23] pr skill: skipping issue creation when none found -> always create a GitHub issue before opening a PR (`gh issue create --web` or via CLI)
- [2026-03-09] Vuetify 4 v-timeline: unconditional `density="compact"` hides `#opposite` slot -> if original was conditional (`:dense="$vuetify.display.xs"`), migrate to `:density="$vuetify.display.xs ? 'compact' : 'default'"` to preserve alternating layout on desktop
- [2026-03-13] cleanup: test helpers/config outside src/ in a standalone folder -> place in src/lib/helpers/ alongside other helpers
- [2026-03-13] docs: duplicate doc files covering the same topic (e.g. MIGRATION.md + MIGRATIONS.md) -> single file, no duplication
- [2026-03-15] auth: adding CASL route guard (action/subject) without checking abilities config -> read abilities file first to confirm the ability exists for target roles; deny access by default if no matching ability (do not downgrade to `requiresAuth`)
- [2026-03-15] pr scope: batching multiple unrelated fixes in one PR -> one fix = one PR to isolate blast radius and reduce iteration loops
- [2026-05-09] update-stack: adding `import './modules/foo/styles/x.css'` to src/main.js downstream -> moved to project view (`src/modules/{project}/views/{project}.view.vue`). Stack-managed entry; --theirs wipes silently. See pierreb-devkit/Vue#4093.
- [2026-06-15] npm audit: treating the 3 advisories (brace-expansion+ip-address moderate, picomatch high) as a runtime exposure -> all are transitive devDependencies (`npm audit --omit=dev` = 0); track upgrades, do not panic-patch the runtime bundle.
- [2026-07-16] auth: swapping a throwing store action (`refreshAbilities()`) for a silently-swallowing one (`token()`, never throws) without preserving the caller's bail-out -> after an `await token()` soft-refresh, check store state (e.g. `!authStore.user`) the way sibling guards do (`app.router.js`'s `isLoggedIn && !user`) before proceeding with UI that assumes the refresh succeeded. See #4447 (verifyEmail.view.vue), follow-up to #4431.
- [2026-08-06] billing: guarding a "no quota, no overage" invariant at each call site (`quota > 0 ? overage : 0`) instead of inside the shared component that owns the pinned/error branch -> move the neutralisation inside the component, evaluated ahead of every branch that reads it; then grep every consumer for a duplicate raw read of the same value outside the delegated child (one consumer had a second, local unguarded read driving its own text color, missed by only checking the prop passed to the child). See #4553.
- [2026-09-25] auth: persisting a post-auth `?redirect=` in `sessionStorage` so it survives past the signup form submit -> the email-verification link opens in a NEW TAB, where `sessionStorage` (scoped to the tab that wrote it) is empty; use `localStorage` instead: single-use, 24h TTL, and cleared on every signup/signin mount whose `?redirect=` is absent or unsafe — without that clear, a record planted by an attacker link outlives its author and redirects the next unrelated person who authenticates on the same browser. See `src/modules/auth/lib/postAuthRedirect.js`, #4675.
- [2026-09-26] docs-seo: llms.txt `(Markdown)` twin built from the frontend page URL (`{app.url}{basePath}/{cat}/{slug}.md`) -> that route serves the SPA HTML shell (200), not markdown; build the twin from `docs.contentUrl` instead (`{contentUrl}/{slug}.md`, slug only, no category segment), matching the encoding `deriveDocsSnapshotEntries` already uses for the same endpoint. A missing/malformed `contentUrl` omits the twin rather than emit a wrong link. See #4683.
- [2026-11-12] prerender: SPA fallback of the build-time static server re-reading `dist/index.html` -> rendering `/` overwrites that file, so every later route booted from the rendered home page and inherited its head tags (FAQPage JSON-LD on every page); read the built shell once before rendering and serve it from memory. See #4835.
- [2026-11-13] prerender: error-state gate failing every `data-prerender-error` capture, even with the docs layer off on purpose (empty `contentUrl`) -> gate on the same predicate the docs layer uses (`isDocsLayerIntended` in `docs-seo.js`): docs off skips the capture with a warning, docs on still fails hard. See #4843.
- [2026-11-13] prerender: nginx SPA fallback `try_files ... /index.html` -> the prerender overwrites `dist/index.html` with the rendered `/`, so every non-prerendered path got the home page's head (title, description, canonical, JSON-LD); the build writes the pristine shell to `dist/_shell.html` and the server falls back to it. See #4844.
- [2026-11-19] billing: a usage percent that early-returns 0 when `quota === 0` -> an extras-only plan shows an empty gauge even when the pack is spent or still owed; the server debits extras as usage happens, so `extrasRemaining` already excludes the usage: measure `used / (used + extras)` without a quota, show 100 once extras <= 0 and something is used or owed, and keep `used / quota` while a quota exists (server alert parity, #4548). See #4883.
- [2026-11-19] errors: showing `err.response.data.message` on screen -> the API puts the HTTP title there ("Unprocessable Entity") and the reason in `description`, and either may carry internal detail; always `sanitizeApiError(err, '<fallback>', 'description')`, never `err.message`. Store error styles (propagate / swallow / re-throw) live in `.claude/skills/feature/SKILL.md`. See #4878.
- [2026-12-27] auth: a `v-form` whose main `v-btn` only has `@click` -> Enter does nothing (two text fields) or submits natively and reloads the page (one text field); use `type="submit"` on the button and `@submit.prevent` on the form, with no `@click`. In a test, `event.defaultPrevented` alone proves nothing: `VForm` always sets it, then calls the native `form.submit()` itself when `.prevent` is missing, so spy on `HTMLFormElement.prototype.submit`. See #5064.
