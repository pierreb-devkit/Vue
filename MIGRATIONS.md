# Migrations

Breaking changes and upgrade notes for downstream projects.

---

## The email verification page asks for the sign-in (2026-12-29, #5075)

The API now verifies an address only for the signed-in owner of the account (pierreb-devkit/Node#4526). `/verify-email?token=…` follows:

- No session → the page sends nothing, asks to sign in, and the link comes back to finish. A person who does not know the password uses « Forgot password », which also verifies the address once the API is updated.
- The success text no longer says « You can now sign in ».

Action: ship this before, or together with, the API change (the page works with both API versions). A downstream page or test that calls `authStore.verifyEmail()` needs a signed-in user.

---

## Ids are checked before they go into an API path (2026-12-29)

`src/lib/services/apiUrl.js` has two new helpers, used by every stack store and detail page:

- `pathId(id)` returns the id when it is one path segment (letters, digits, `_`, `-`) and throws `Invalid id` otherwise, so no request is sent.
- `isRecord(record, id)` is true when the loaded record is the one the route names. Save and Delete show only then.

Action for your own modules: wrap each id you put in an API path (`${apiBase()}/things/${pathId(params.id)}`), and show Save and Delete behind `isRecord(this.thing, this.$route.params.id)`. A test that mounts a stack detail page needs a record whose id equals the route id.

---

## Pages and the video player load when needed (2026-12-25, #5060)

Every stack page but the home and not-found pages, and Video.js, are loaded on first use. A tab opened before a release loads the page for real when its file is gone. No action, except:

- A stack route's `component` is now a function that imports the view: a test or code that reads it as a component must call it.
- Video.js brings its CSS after the CSS of the app: a global override of `.video-js` needs a stronger selector.
- Your own pages: use `component: () => import('../views/my.view.vue')` to get the same gain.

---

## theme: the text colours of the config now apply (2026-12-24, #5052)

`onPrimary`, `onSecondary`, `onError`, `onSuccess`, `onBackground` and `onSurface` in `config.vuetify.theme.themes.*.colors` were ignored by Vuetify, which reads `on-primary`… and picked black or white by itself. They now apply to every filled button, chip, alert and card, and to the page text. The config names do not change, and `colors.onPrimary` or `--v-theme-onPrimary` still work.

With the stack palette:

- Dark theme: the text on `error` and `success` goes from white to black (contrast 3.6 to 5.8, and 3.9 to 5.3).
- Light theme: the text of the page, cards, inputs, menus and docs goes from black to `#1d1d1f`. Filled buttons do not change.

### Action for downstream

- **Check the contrast of each `on*` colour against its own background, in every theme, custom ones and colours inherited from the stack included.** A project that changes `secondary` without `onSecondary` inherits white text: on a light orange or yellow, it is hard to read.
- To go back to the choice of Vuetify for one colour, write `#000000` or `#ffffff` in the config.

---

## Billing tab follows the billing module, legal pages have a title (2026-12-24, #5054)

- The Billing tab of the organization settings is hidden when `modules.billing.activated` is `false`. If you override `organizations.tabs`, add `module: 'billing'` to your billing entry.
- Each legal page sets its own document title. No action.

---

## auth: first-touch attribution on an OAuth signup (2026-12-24, #5044)

- The Google and Apple buttons of the sign-in and sign-up pages add `?attribution=` (the record already kept in `sessionStorage`, when there is one). Capture rules do not change: no PostHog key, no record, no param.
- The stored first page and referrer lose the params analytics already drops (`req`, `state`…, also inside `redirect`), for an email signup too.
- **Order:** deploy the API side first (Devkit Node #4490). An older API ignores the param but writes it in its request log.
- A downstream sign-in page with its own OAuth button: build its address with `oauthStartUrl(provider, inviteToken)` from `src/modules/auth/lib/oauthStart.js`.

---

## Security: Node 26.15.1 is the minimum on Node 26 (2026-12-24, #5050)

Every earlier Node 26 has a critical flaw in `JSON.parse()` ([CVE-2026-143945](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability)). Node 22 and 24 are not affected. The production image serves static files with nginx; Node runs in the build, the dev server and CI.

- `.nvmrc` is now `26.15.1`, `Dockerfile` and `Dockerfile.dev` pin that image by digest, and `engines.node` leaves out the affected versions.
- **`.nvmrc` must hold the full version, `26.15.1`.** A bare `26` can resolve to an older version already on the CI runner.
- Take `.nvmrc` first if your CI also installs the Node API: its next version refuses an older Node 26.
- The digest does not move by itself: the next Node update changes `.nvmrc` and both Dockerfiles together.

---

## web server log: page addresses without their query part (2026-12-23, #5040)

- Using the stack `nginx.example.conf`: no action. The access log keeps nginx's usual line, but the address and the referrer stop at `?`, and the segment after `/verify-email/` or `/invitations/verify/` is `REDACTED`. A tool that reads query params from this log no longer finds them.
- With your own server file, or a proxy in front that writes its own access log: take the two `map` blocks and the `log_format` from `nginx.example.conf`, and the `access_log … no_query;` line inside `server` (without it the usual format stays in use).

---

## analytics: page addresses cleaned the same way in every event (2026-12-23, #5038)

- No action needed. `token` joins the params dropped from page addresses, and the last segment of a mail link path is replaced by `REDACTED`. The rule (`req`, `code`, `state`, `inviteToken`, `token`) now covers every property of an event, error events included, so a custom property that holds an address with one of them is cleaned too. The known limit of the entry below still holds: with `featureFlags` on (off by default), the SDK sends the first page address, the referrer and person properties with its feature-flag requests, which this rule does not reach. A downstream dashboard that reads one of these params will no longer find it.

---

## organizations: copy an invite link, and invite tokens kept out of analytics (2026-12-22, #4964)

- **Copy link:** each pending email invite in the members list has a copy button, and the add-member dialog now stays open after an email invite to offer the same link (it used to close; update a downstream test that expects it closed). It calls `POST /api/organizations/:organizationId/invitations/:invitationId/link`, so it needs that API version. New store action `getEmailInvitationLink(organizationId, invitationId)`.
- **Sign-up:** the email field is read-only with a valid invite.
- **Analytics:** `inviteToken` joins `req`, `code` and `state`: dropped from every URL in captured events, web vitals metrics included. Known limit, not new: the PostHog SDK still stores the first page URL in the browser, and sends it with its feature-flag requests when `featureFlags` is on (off by default). The link of the invite **email** proves the address (a copied link does not), so ship this version before or with the API update, never after; until the API is there, only the copy button fails, with a message. With session replay on, the same four params are also dropped from the recorded page address and links, tokens in API paths are hidden, and request / response bodies are never recorded.

---

## release and commit tools need Node 26.13.1 or later (2026-12-17)

`semantic-release` 26, `@semantic-release/changelog` 8, `@semantic-release/git` 12 and `commitizen` 6 declare Node 26.13 or later (26.13.1 for commitizen). `.nvmrc` stays `26`: run `nvm install 26` to get a recent one. A downstream project bumps `semantic-release` first or in the same commit as the two plugins: they need the core package it installs. Configuration and release output are the same; the changelog now writes « references » instead of « closes » for an issue a commit only mentions.

---

## billing: whole prices without cents, and display options per pricing tab (2026-12-17, #4990)

Prices on the plan cards and in the extras dialog drop the cents when they are whole (`$20`, not `$20.00`); `$16.67` keeps them. A downstream test that reads `$20.00` there must be updated. Three optional keys on a `staticContent.tabs[]` entry, off by default: `columns: 4` (four plan cards per row on desktop), `annualDisplay: 'perMonth'` (the yearly price divided by 12, with « billed $X a year » under it) and `annualChip` (text instead of « Save N% »).

---

## organizations: members are added by email (2026-12-12, #4965)

The store action `addMember(organizationId, userId, role)` is now `addMember(organizationId, { email, id }, role)`: it posts the email, plus the id while the lookup returns one, so it works with the members API before and after it reads the email. `searchUserByEmail` returns `{ id, email }`; the add dialog no longer shows a name. The members table shows the email in the name column for a person who has not accepted yet. A downstream caller or test of `addMember` passes the lookup match instead of its id. Ship this before the matching API change.

---

## organizations: accepting an invitation now switches to that organization (2026-11-25, #4916)

The store action `acceptMembership` now also switches the user to the organization they just joined. `switchOrganization(id, { silent })` gained an option and posts `(url, undefined, { __silent })`: a downstream test that mocks `axios.post` with only the URL must be updated. A downstream view that already switches after accepting should drop its own switch.

---

## analytics: credential query params dropped from PostHog URLs (2026-11-22, #4899)

Analytics now drops the `req`, `code` and `state` query params from every URL sent to PostHog. A project that uses those names as ordinary query params (a filter, a coupon) no longer sees them in analytics URLs. No action needed otherwise. Session replay recordings are not cleaned (their page address is not rewritten): a project that turns replay on should mask those params in PostHog.

---

## ui: Vuetify utilities and props instead of custom CSS; shared prose and section helpers (2026-11-19, #4880)

Mostly visual parity; check the points below if you override the nav, the pages view or the home sections.

- **Nav drawer:** the drawer root now carries the nav colour (`background` + `color`); its lists are `bg-transparent` and the per-item `:style="{ color: navColor }"` is gone, so items inherit the colour. The `listStyle` computed is removed. A project that overrides the navigation component, reads `listStyle`, or targets `.v-list` backgrounds inside the drawer must follow the new shape.
- **Rendered markdown:** new `CoreProseComponent` (`core/components/core.prose.component.vue`), the one stylesheet for marked + DOMPurify output, theme tokens only. Wrap your own rendered markdown in it instead of keeping a copy of the prose CSS. The docs article view uses it.
- **`/pages` restyle:** the pages view uses `CoreProseComponent` too, so it now looks like the docs (theme colours, the theme font, no Open Sans). The `.air` print/page sheet is removed: the home store only ever sets `classic`; a project that overrides the store to return `'air'` loses that style and should keep its own copy.
- **Home sections:** new `sectionStyles(setup, display, cardKind)` in `lib/helpers/theme.js` returns the section, container and card styles (theme `background`, or `surface` with `variant: 'alternate'`). Use it in your own home sections instead of rebuilding the styles.
- **Avatar helpers:** `hashColor(str, colors = palette)` now defaults to the organization palette; `orgColor.js` also exports `palette`, `userPalette` and `avatarTextClass(hex)` (`text-black` or `text-white`, whichever has the higher WCAG contrast on that colour). Organization and user initials both pick the higher-contrast text, so some avatars switch from white to dark initials (e.g. the mid reds and blues); user avatars keep their own palette and the same background colours.
- **Reduced motion:** the social marquee and the dynamic island stop animating under `prefers-reduced-motion: reduce`; the stopped marquee wraps its logos, centred, so none is cut off.
- **`/pages` tables:** a table too wide for the card scrolls sideways (the prose wrapper is `overflow-x-auto`), and first-column code wraps like the other cells there.

---

## helpers: shared form rules, display formats and one session setter (2026-11-19, #4879)

Nothing renders differently. New helpers to use in your own modules: `lib/helpers/rules.js` (`required()`, `requiredTrim()`, `email()`, `isEmail()`, each rule factory takes an optional message) and `lib/helpers/format.js` (`LOCALE`, `formatDate()`, `formatNumber()`, `timeAgo()`).

- **Auth store:** new `applySession({ user, tokenExpiresIn })` writes the session (expiry in state + localStorage, user, auth flag), each part only when present. `organizations.switchOrganization()` now calls it instead of writing `authStore.user` / `cookieExpire`. A test that mocks the auth store by hand around `switchOrganization()` needs an `applySession` mock.
- **One locale:** the shared helpers format with `LOCALE` (`en-US`), the locale every migrated site already used. The sidenav compute gauge still uses the browser locale for now.
- **Avatar colours:** `orgColor.js` also exports `hashColor(str, palette)`; the user avatar uses it with its own palette (same colours as before).
- **Pricing:** `pricingMath` exports `planDisplayAmount(plan, annual)` and `planAnnualSavingsPct(plan)` (the plan card price and savings chip, same results).

---

## modules: switching an optional module off removes its shell, core and admin parts (2026-11-19, #4877)

The shell, auth, users and home no longer import billing, organizations or legal. Each of those modules now ships a `src/modules/<module>/<module>.app.js` entry (the same `main.js` glob as your own `<project>.app.js`) that registers its parts only while `isModuleActive('<module>')` is true. With `modules.<name>.activated: false`, nothing of that module mounts.

- **Shell parts:** `app.vue` renders one registry (`useShellExtras`, in `src/lib/composables`) where it mounted the organizations banners and header action, the legal cookie banner and footer links, and the billing nav extras. The billing 80 % / 100 % meter toast moved out of `app.vue` into `billing.meterAlert.component.vue`. If you mount your own shell part, register it from your `<project>.app.js`: `useShellExtras().register('<id>', Component, { placement, order })` — `placement: 'beforeNav'` mounts before the navigation drawer, the default `'afterBanners'` after the auth banners; within a placement, lower `order` first (billing 10–20 before the nav; organizations 10–12, then legal 20–21 after the banners; default 100). The DOM order is the same as before.
- **Sign-in hook:** the auth store no longer refreshes the billing meter itself; billing registers it with `onSignin(id, fn)` (`src/lib/helpers/signinHooks.js`), which the auth store runs after every sign-in.
- **Moved files:** `auth/components/organizationSetup.component.vue` → `organizations/components/organizations.signupSetup.component.vue` (the sign-up view renders it through `useSignupSteps`; with organizations off the step is skipped). `users/views/user.organizations.view.vue` → `organizations/views/organizations.account.view.vue`; its route `Account Organizations` (`/users/organizations`) is now injected by the organizations module, and the `organizations` tab in `users.tabs` carries `module: 'organizations'`. Update any import of the old paths. The setup component's `name` is now `OrganizationsSignupSetupComponent` (was `AuthOrganizationSetupComponent`): rename it in your test stubs. If you override either file, the next stack update shows it as modify/delete: re-apply your edits on the new path and delete the old file.
- **Profile:** `user.profile.view` no longer passes `organizations` to `user.profile.component`, and the component dropped its `organizations` prop and its unused `orgItems` list (nothing rendered it). If you override `users.tabs`, add `module: 'organizations'` to your `organizations` tab yourself, or it stays visible with organizations off.
- **Sign-up setup:** the API no longer sends `suggestedOrganization` in the sign-up reply (Node#4315), so the setup step lost its `suggestedOrganization` prop, its "Request to join" card and its `requestSent` event, and the sign-up view its `onJoinRequestSent` handler. It is a create form only; a domain match still arrives as `pendingJoin` and shows the welcome step. If your override of the step listens to `@request-sent` or passes `suggested-organization`, drop them.
- **Home statistics:** live counts now come from each item's own `source` (a key of `api.endPoints`; `GET /<endpoint>/stats` fills `value`; a `source` that is not a key is skipped with a console warning), and an item with `module: '<name>'` is dropped when that module is off. Before, the first two items were always filled with the tasks and users counts. If you override `home.statistics.content`, add `source: 'tasks', module: 'tasks'` and `source: 'account'` to the items that showed them.
- **Organizations off, auth side:** the router, the verify-email page and the pending-request banner no longer send anyone to `/organization-required` or `/users/organizations/create` while the Vue module is off (the banner drops its "Create your own" link; verify-email goes to `sign.route`).
- **Admin:** Overview and Activity read `serverConfig.audit.enabled` from the API (needs Node#4302) instead of `config.audit.enabled`, which no Vue config set. A Vue-side `audit.enabled: false` override no longer does anything; switch audit off in the API. The built-in Organizations admin tab carries `module: 'organizations'`.

---

## cleanup: dead components, build leftovers and back-compat paths removed (2026-11-19, #4875)

Nothing here renders differently; each removed piece had no reader in the stack. Check your own project code for the names below after `/update-stack`.

- **Billing components:** `billing.usageBar.component.vue` (`BillingUsageBarComponent`) and `billing.computeGauge.component.vue` (`BillingComputeGaugeComponent`) are gone. If you mount one, keep your own copy in your project module. `BillingUpgradePrompt`, `useQuota`, `fetchUsage` and `signupGrant` stay.
- **Build leftovers:** `vue.config.js`, `jest.config.js`, `babel.config.js`, `scripts/check-vite-migration.js`, `scripts/migrate-to-vite.sh`, `documentation/Vue3Migration.md` and `src/lib/plugins/axios.js` (it never installed `globalProperties.axios`) are deleted, with the `check:migration` npm script and the `chalk` devDependency. Take the deletions.
- **`billing.development.config.js` deleted:** it merged `config.billing.{pricingMode,faqs,signupGrant,tabs,header,halo}`, which nothing reads, and `billing.static-content.js` no longer has a default export. Billing copy goes through `config.billing.staticContent` (unchanged). If you imported `billing.development.config`, import the named exports from `billing.static-content.js`.
- **Auth store:** `localStorage` no longer gets `{prefix}UserRoles` or `{prefix}LastLoginAt` (nothing read them; use `useAuthStore().user`); a signin / signup / token / reset reply without a `user` keeps the session signed out, as before; and `clearSuggestedJoinIfMember()` is removed (requesting access already dismisses the suggestion: call `dismissSuggestedJoin()`).
- **Other store members removed:** `organizations.fetchMyRequests()`, `home.setContact()` (use `updateContact()`), `core.drawer` / `core.mini` / `setDrawer()` / `setMini()`, `billing.extrasLedgerRequests` / `extrasCheckoutRequests`, `admin.auditPage`.
- **`injectAdminChildren` removed:** call `injectModuleChildren(routes, modules, isModuleActive, '/admin')`. Downstream admin tabs normally go through `registerDownstreamRoutes({ adminChildModules })`, which is unchanged.
- **Surface tabs:** a tab `route` must be relative (`'knowledge'`, not `'/admin/knowledge'`). An absolute route is now rejected and its tab is hidden.
- **Stripe return URL:** checkout now returns to `/users/billing?success=true` directly, and the `/users?tab=subscriptions` redirect is gone. An old bookmark with `?tab=subscriptions` now opens the profile page. A checkout started before your deploy and paid after it returns to that old URL too: the payment is fine, the user just lands on the profile page and finds the plan under Billing.
- **Snackbar:** the misspelled `vuetify.theme.snackbar.sucessColor` fallback is gone; set `successColor`.
- **dayjs:** the `utc` and `timezone` plugins are no longer extended (`relativeTime` and `localizedFormat` stay). If you call `.utc()` or `.tz()`, extend them in your project module.
- **Small:** `app.config.globalProperties.routes` is removed (use `useCoreStore().routes`); the Vuetify 2 key `vuetify.theme.options.customProperties` is dropped (remove it from your config override too); the marked options `mangle` / `headerIds` (gone from marked) are dropped; the production default `app.title` is `DevKit`; `hooks/build` defaults to image `devkit-vue` and cookie prefix `devkit`.

---

## theme: no more global `!important` styles; cards, font and type classes come from config (2026-11-18, #4874)

Breaking for visuals. `app.vue` no longer ships a global `<style>` that overrode Vuetify with `!important`.

- **Font:** new key `vuetify.theme.font: { body, heading }` (CSS font-family). It sets `--v-font-body` / `--v-font-heading` on `<html>`, so the body text and every `text-*` type class follow it (before, only 12 classes got the font and the body stayed Roboto). The default keeps the previous SF Pro stack. A project font goes in this key; remove any `font-family: … !important` on type classes.
- **Cards:** every `v-card` now gets `flat` and the radius from `vuetify.theme.flat` / `vuetify.theme.rounded` through the Vuetify `defaults`. Drop `:flat="config.vuetify.theme.flat"` and `:class="config.vuetify.theme.rounded"` from your own cards. Cards that had neither now turn flat and rounded too; set `:flat="false"` or `rounded="0"` on one that must not. A `v-card` that carries a radius class (`rounded-0`, `rounded-sm`, `rounded`) now also gets the default radius class, and that one wins: move the radius to the `rounded` prop (`rounded="0"`, `rounded="sm"`).
- **Outlined cards show their border again:** the global `.v-card { border: none !important }` is gone. Check your `variant="outlined"` cards and any card `border` rule.
- **Links are no longer forced:** header links were forced to `onPrimary`, nav links to `inherit`, links in `main` to `secondary`, all with `!important`. Now only a bare `<a>` or a `<router-link>` with no class of your own (RouterLink's own `router-link-active` classes do not count) gets `inherit` (`secondary` in `main`) and no underline, from Vuetify's lowest layer. Any link with another class (Vuetify component, `text-*` colour class, your own class) is left alone: it uses its own colour, so a class-less link next to a styled one can look different. Remove the counter-rules you wrote against the old `!important` (the stack removed its own in the docs shell, keeping a plain scoped rule for its side menu). The old `font-weight: 400` on links is gone too: links now keep the weight of their parent.
- **Visible effect — link colour moves:** links in `main` that carry a colour class (for example `text-primary` on the sign-in page's "Sign up" / "Forgot password?") were painted `secondary` by the old `!important` rule. They now show their own class colour, usually your `primary`. If your project relied on the `secondary` link colour, check those links after `/update-stack` and set the colour you want on them explicitly.
- **Vuetify 2 type classes:** `text-caption`, `text-body-1`, `text-body-2`, `text-subtitle-*`, `text-overline`, `text-button`, `text-h1`..`text-h6` do not exist in Vuetify 4 and render unstyled. Replace them: `text-caption` → `text-body-small`, `text-body-1` → `text-body-large`, `text-body-2` → `text-body-medium`, `text-subtitle-1/2` → `text-title-medium/small`, `text-overline` → `text-label-small`, `text-button` → `text-label-large`, `text-h*` → `text-display-*` / `text-headline-*`. Find them with `grep -rnwE 'text-(caption|body-[12]|subtitle-[12]|overline|button|h[1-6])' src`.

---

## auth: `forgot()` and `reset()` now throw on failure (2026-11-18, #4873)

`useAuthStore().forgot()` and `useAuthStore().reset()` used to swallow API errors, so the reset page sent the user to sign-in even when the reset failed. They now throw an `Error` and the stack views stay on the page and show it inline. The message never carries the request payload: `reset()` gives the server reason when it is safe (e.g. "Password reset token is invalid or has expired."), `forgot()` always gives a fixed message so it never tells whether an account exists. Both requests are now `__silent`: no snackbar, success or error (the `__silent` flag now also hides the error snackbar).

- Calling `forgot()` or `reset()` from your own code: wrap the call in `try/catch`, navigate only on success, and show the outcome yourself.
- `sanitizeApiError(err, fallback, field)` takes two optional arguments: a custom fallback, and `field: 'description'` to read the reason instead of the HTTP title. Existing calls are unchanged.

---

## Downstream entry point and root-file override points (2026-11-18, #4876)

Breaking at your next stack update: `src/main.js`, `index.html`, `vite.config.js` and `Dockerfile` are now stack-managed like `src/modules` — the `/update-stack` drift gate blocks on any downstream edit to them. Move your edits to the new override points, then take the stack version of the four files.

1. **`src/main.js`** — create `src/modules/{project}/{project}.app.js`. `main.js` eager-imports every `src/modules/*/*.app.js` before it builds the router (Pinia is not installed yet at import time: no store calls at the top level). Keep `.app.js` for registration side effects (routes, plugins), **not global CSS**: Vite hoists these eager imports, so their CSS loads before the lib/plugins and `App.vue` CSS and loses equal-specificity overrides. Import global CSS from a project file used by a view/layout that always mounts, or set it through the vuetify/theme config.
   - Move your `registerDownstreamRoutes(...)` call and any start-up side-effect imports there.
   - If you patched the router after `router()` to replace `/`: set `home: { routes: { home: { activated: false } } }` in `src/config/defaults/{project}.config.js` and register your home route in the entry: `registerDownstreamRoutes({ coreModules: [{ path: '/', name: 'Home', component: MyHome, meta: { ... } }] })`. Keep the name `Home`. Removing `/team` or `/pages/:name` is already config (`home.routes.team|pages.activated: false`).
   - Move any test that guarded your `main.js` lines so it imports the entry file instead.
2. **`index.html`** — delete your `<link rel="icon|apple-touch-icon|manifest">` lines and set them in config:
   ```js
   app: { seo: {
     icons: [
       { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
       { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
     ],
     manifest: { enabled: true }, // also adds <link rel="manifest" href="/manifest.json"> on builds
   } }
   ```
   The stack default is `/favicon.ico` + `/apple-touch-icon.png`; `icons` is an array, so your list replaces it. The stack `index.html` no longer has a hard-coded favicon link.
3. **`vite.config.js`** — move each project plugin into `src/modules/{project}/{project}.vite.js`:
   ```js
   export default (appConfig, mode) => [myPlugin(appConfig), otherPlugin()];
   ```
   It runs in Node (no `@/` alias, no `import.meta.glob`) and its plugins are appended after the stack plugins. A production fail-hard gate on the docs layer → `app.seo.docs.strict: true` (a production build then throws when `app.seo.docs.enabled` but the docs tree yields nothing). Template HTML comments are now stripped in every build (`comments: false`).
4. **`Dockerfile`** — every `DEVKIT_VUE_*` ARG is now declared without a default (a default overrode your config-file values). If your image relied on one of the old defaults, set the value in your project config or pass `--build-arg` in CI. New ARGs: `DEVKIT_VUE_app_version`, `DEVKIT_VUE_app_seo_docs_contentUrl`.
5. Take the stack versions: `git checkout devkit-vue/master -- src/main.js index.html vite.config.js Dockerfile`, then `/verify` and a production build.

**Node floor:** `package.json` now declares `"engines": { "node": ">=22.17" }`. Check the Node version of your CI (`.nvmrc` / `node-version`) and your Docker build image; anything older must move up before this update.

---

## billing: a plain member sees the current organization's usage at /users/billing (2026-11-17, #4865)

Non-breaking: no config key, no API change. `/users/billing` used to send a plain member to the home page (when they owned another organization) or to an "ask your admin" card. A user without the `create BillingPortal` right in the current organization now gets that organization's usage view in place, read-only: Upgrade, Manage Subscription, the status action, Change Plan and Buy compute extras are hidden, with one line saying only owners and admins can change the plan. Owners and admins are unchanged.

---

## billing: checkout, extras and the org billing tab are for owners and admins only (2026-11-16, #4858)

Ships with Node#4290, which returns 403 to plain organization members on plan checkout, extras checkout and the Stripe portal. Update both stacks in the same batch.

- The org billing tab (route `organizationRoutes` `billing` and the default `organizations.tabs` billing entry) now needs `create BillingPortal` instead of `manage Organization`: owners **and admins** see it, members do not.
- If you override `organizations.tabs` in your project config: change the billing entry to `action: 'create', subject: 'BillingPortal'`.
- The pricing page and the packs grid disable the checkout buttons for a signed-in member and show one line saying only owners and admins can pay. Guests and users without an organization are unchanged. The extras modal's Buy button is disabled the same way.

---

## prerender: SPA fallback serves the built shell, not the rendered home (2026-11-13, #4844)

Non-breaking for config: no key added. Every build now writes `dist/_shell.html`, a copy of the built `index.html` taken before any route is prerendered (prerender on or off). With prerender on, `dist/index.html` holds the rendered home page, so a server that falls back to `/index.html` gives every non-prerendered path the home page's title, description, canonical and JSON-LD.

- Using the stack `nginx.example.conf`: nothing to do, `/update-stack` brings the new fallback.
- With your own server file (a custom nginx conf, another web server, a CDN or host SPA rewrite): change the SPA fallback target from `/index.html` to `/_shell.html`. In nginx:

  ```nginx
  location / {
    expires -1;
    try_files $uri $uri/index.html /_shell.html;
  }

  location = /_shell.html {
    internal;
    expires -1;
  }
  ```

  `/` still answers the rendered home through `$uri/index.html`. The `internal` line keeps `/_shell.html` from answering as a page of its own (a direct request gets a 404).
- Meta descriptions set through `usePageHead` / `buildPageHead` now have markdown markers removed (bold, italic, inline code, links, images, heading / quote / list signs).

---

## prerender: docs layer off no longer fails the build (2026-11-13, #4843)

Non-breaking, no key added. A build with the docs layer switched off on purpose (`app.seo.docs.enabled` false or an empty `contentUrl`) that still lists `/docs/api` in `app.seo.prerender.routes` now skips that capture with a warning (the route keeps the SPA shell) instead of failing. To prerender the API reference, enable `app.seo.docs` with a reachable `contentUrl`; with the layer on, a missing spec still fails the build.

---

## seo: own head per page, real prerendered API reference (2026-11-12, #4835)

Non-breaking for config: no key added. Prerendered pages now carry their own title and description (docs home, guides, API reference, pricing, sign-up), and home-only head tags (FAQPage JSON-LD) no longer land on every prerendered route.

- A project that lists `/docs/api` in `app.seo.prerender.routes` needs `app.seo.docs.enabled` with a reachable `contentUrl` of the shape `{api base}/public/{docs}` (the spec URL is derived from its `/public/` segment): the OpenAPI spec (`{api base}/spec.json`) is now snapshotted at build. When it cannot be fetched, the build fails with a clear message instead of shipping an error text as the page.
- Re-run the build after `/update-stack` so the prerendered pages pick up their own head tags.
- A project view that renders its own page can call `usePageHead({ title, description })` from `src/lib/composables/usePageHead.js`.
- Unit tests that mount a component using `useHead` get a head instance from `vitest.setup.js`; a project with its own setup file adds the same plugin.

---

## tooling: Node 26 for CI, images and local development (2026-11-09, #4826)

Non-breaking for app code and config. A consumer's CI, Docker images and local tooling move to Node 26. `.nvmrc` is now the one declared version: `CI.yml` and `release.yml` read it through `node-version-file`, and `Dockerfile` / `Dockerfile.dev` pin `node:26-alpine` instead of the floating `node:lts-alpine`.

- Run `nvm use` after `/update-stack` so local tooling matches.
- A consumer that pinned `setup-node` to 24 as a workaround returns to `node-version-file` after updating. Use `.nvmrc` for a root checkout or `Vue/.nvmrc` when Vue is checked out under `Vue/`.
- A consumer whose self-hosted runner image cannot start Node 26 fixes that image first.

---

## docs: new frame, optional two-pane guides (2026-11-08, #4818)

Non-breaking for config: no key added or renamed. The docs home, guide and API pages move to `DocsShell` (app top nav, short left menu, glass on the selected item, search and phone bar).

- `docs.toc.component.vue` is removed; a project importing `DocsToc` directly uses `DocsNavSections` instead.
- A project overriding a docs view or component in its own tree re-checks it against the new frame.
- Optional: add `src/modules/docs/content/docs.<slug>.content.js` (`{ title, lead, base, sections }`) to render that guide in two panes. See the module README.

---

## skills: pass-through store actions, `create-module` `crud-only` option (2026-10-03, #4712)

Non-breaking, skill text only — no `/update-stack` action needed.

- A store action that only forwards an API call (one request, no branching, no derived computation, no state change after the `await`) can use one exercise instead of its own happy/error-path block if it meets per-file coverage thresholds; keep an action-specific test if it does not. Actions that change state after the call keep their error-path test.
- `/create-module` gained a `crud-only` option: same files, thin store test (one `it()` per action).
- `/feature`: fix the root cause once in the shared function, not a guard per caller.
- Coverage thresholds in `vitest.config.js` are unchanged.

---

## home: per-route activation for `/team` and `/pages/:name` (2026-09-26, #4684)

Non-breaking, additive. Each route now switches off independently via `config.home.routes.{team,pages}.activated` (both default `true` — unset behaves exactly like today, no `/update-stack` action needed). When set to `false`, the route is not registered at all — navigating to it falls through to the normal not-found handling. `core.footer.component.vue` also hides a static footer link matching the disabled route — `/team` when `team.activated: false`, anything under `/pages/` when `pages.activated: false` — so it never renders as a dead link. Every other footer link, including one pointing at any other unregistered path, is untouched.

```js
// src/config/defaults/<project>.config.js
home: { routes: { team: { activated: false } } }
```

---

## billing: pricing tabs declared in config, each carrying its own content (2026-09-16, #4649)

**BREAKING — there is no compatibility bridge.** The pricing page now renders any number of tabs declared in `config.billing.staticContent.tabs`, and each tab carries its own content. `tabs` becomes the single content source: the top-level `plans` and `packs` collections are **removed outright**, and the legacy `tabs: { plans, units }` label object no longer resolves to anything. A project that keeps the old shape gets the devkit's demo content on the pricing page, not its own — the resolver falls back to the devkit default when `tabs` is not a non-empty array.

A tab carries its content in a typed **slot**, and the content kind is derived from which slot is filled — there is no `type` field:

```js
tabs: [
  { id: 'plans', label: 'Plans',  annualToggle: true,  plans: [ /* ... */ ], packs: null },
  { id: 'units', label: 'Extras', annualToggle: false, plans: null,          packs: [ /* ... */ ] },
]
```

- A `null` slot means "this tab is not that kind" and is honoured verbatim — it is never back-filled with the devkit default (that would make a packs tab silently render the demo plans).
- Filling **both** slots on one tab is a config mistake: the resolver warns and keeps the plans slot. It never throws — it runs at module load, where the contract is crash-safe coercion.
- `annualToggle` is display-optional: absent or falsy means the annual toggle is disabled while that tab is active. **A single-tab subscription config must set `annualToggle: true`**, or the toggle renders disabled.
- Plan ids must stay unique across tabs.

### What changed (this repo)

- `billing.resolveStaticContent.js`: new `normalizeTabs()` — the single normalization site (three consumers destructure the resolver at module load, so a second site would drift). `tabs` moves from a display-optional key to a structural one; `plans`/`packs` are gone from the resolver's return.
- `pricingMath.js`: new `resolvePlanPricing()` (the Stripe match-and-normalize, extracted from `usePricing` so every tab's plans are enriched identically), `findPlan()` (returns the plan **and its owning tab**), `collectPlans()`, `collectPacks()`, and `resolveTabIndexFromHash()` (alias-first: `units` → the first packs-slot tab, then an exact tab id, then 0). `resolvePricingMode()` takes an optional `tabCount` and resolves `> 1` to `both-tabs` before the legacy heuristic; the mode enum is unchanged.
- `billing.static-content.js`: devkit defaults restructured into `tabs[]`, rendering exactly what they rendered before. `plans`/`packs` are no longer named exports (`billing.development.config.js` re-exports `tabs` instead).
- `billing.pricing.view.vue`: renders N tabs in config order and derives its body from the active tab's filled slot.
- `BillingPacksComponent` takes a `packs` Array prop — components receive resolved arrays, never key names.
- `billing.subscriptions.component.vue` and `billing.upgradePrompt.component.vue` read the same catalogue through `tabs`. Tier order is scoped to the tab owning the current plan: **a CTA on a plan in another tab is a switch, never an upgrade or a downgrade.**
- The four hardcoded `#units` producers are untouched — alias-first hash resolution keeps them landing on the packs tab whatever a downstream names it.

### Action required for downstream projects (`/update-stack`)

1. **Move `staticContent.plans` and `staticContent.packs` into `staticContent.tabs[]` entries** in your project config, and delete the legacy `tabs: { plans, units }` label object. This is required in the same pass that absorbs this change — there is no fallback that keeps the old shape working.
2. Set `annualToggle: true` on each tab whose plans are billed annually; leave it off (or `false`) on packs tabs.
3. Deep links: `#units` keeps working with no change on your side. `#<tab id>` now selects any tab by its own id.
4. Project config in `src/config/defaults/<project>.config.js` is downstream-only; no record needed.

---

## analytics: first-touch attribution capture (2026-08-19, #4572)

**REQUIRED ORDER: absorb the Node stack's signup attribution schema (Node PR #4024) BEFORE this Vue PR (#4572).** The Vue signup flow now attaches an `attribution` object (referrer / landing path / UTM params) to the signup payload whenever a first-touch record was captured for the session — `signup()` always sends at least `landingPath`. An older Node stack's `SignupUser` schema is `.strict()` and rejects unknown keys, so a downstream that absorbs this Vue change first, before the matching Node schema update, breaks every local signup with a 422 (`Unrecognized key: attribution`) until the Node side lands.

**Mitigating condition:** the attribution plugin (`src/lib/plugins/attribution.js`) is gated on `config.analytics.posthog.key`, the same guard as the `posthog` plugin — with analytics unconfigured, nothing is ever captured to sessionStorage, `getAttribution()` has no record to read, and the client never attaches the `attribution` key at all. Only downstreams with PostHog configured are exposed to the ordering hazard above; an analytics-unconfigured downstream can absorb either side first with no signup impact.

### What changed (this repo)

- `src/lib/plugins/attribution.js`: `install(app)` now reads `app.config.globalProperties.config?.analytics?.posthog` and no-ops unless a `key` is set (mirrors the `posthog` plugin's own gating).
- `src/lib/helpers/attribution.js` (`captureFirstTouch`/`getAttribution`) and `auth.store.js`'s `signup()` (attaches `payload.attribution` when a record exists) are unchanged — the gate sits entirely at the capture boundary, upstream of both.

### Action required for downstream projects (`/update-stack`)

1. **Absorb Node PR #4024 (signup attribution schema) before this Vue PR (#4572).** If Vue has already landed and Node hasn't: either downstream has PostHog configured (fix the ordering now — signups are 422ing) or it doesn't (no impact yet, but land Node before ever enabling PostHog).
2. No config action required — the gate needs no opt-in, every existing downstream keeps today's exact behavior until `analytics.posthog.key` is set.

---

## modules: dev-mode warn on unregistered config.modules.* keys (2026-08-03, #4480)

Not a breaking change — a new dev-only diagnostic. `isModuleActive()` (`src/lib/helpers/modules.js`) has always resolved any `config.modules.{name}` entry that isn't exactly `{ activated: false }` to "active" — so a mis-cased key or a typo'd module name silently left a module (and its routes) active with no signal. There's now a dev-mode-only `console.warn` (no-op in production, zero activation-semantics change) that flags a `config.modules.*` key matching neither a registered module name nor a mounted route name (the latter covers `useCoreStore.refreshNav`'s separate `config.modules[routeName].display` nav-hide pattern, so that's never misread as a typo).

### What changed (this repo)

- New `warnUnknownModuleKeys()` in `src/lib/helpers/modules.js`, called once from `app.router.js`'s `getRouter()`.
- Removed the vestigial `analytics: { activated: true }` entry from `development.config.js` / `test.config.js` — it was never read anywhere in the stack (dead config predating this change).

### Action for downstream

1. Run `/update-stack` to pull the change — no code action required.
2. If your dev console starts warning about a `config.modules.*` key: it's either a real typo/wrong-case key (fix it) or dead leftover config (safe to delete — activation is unaffected either way).
3. **If your config still carries `modules.analytics`** (copied from an older stack version), it's dead config the stack never reads — safe to delete, or you'll see the new warning about it in dev mode.

---

## config-ui-hooks: overridable loader, plan-badge set, and copy strings (2026-07-18, #4474)

Three previously-hardcoded UI spots became config-overridable so a downstream project can rebrand/reconfigure them without editing the stack view (which caused byte-drift on every `/update-stack`). All three are no-ops for downstreams that don't opt in — every key is absent/null by default and every consumer falls back to the exact current behavior.

### What changed (this repo)

- **Loader** (new `config.ui.loader.component`, default `null`): new `CoreAppSpinner` component (`src/modules/core/components/core.appSpinner.component.vue`) renders the built-in `v-progress-circular` by default, or a project-provided loader SFC resolved via an `import.meta.glob` filename convention (`/src/modules/*/components/**/*.loader.component.vue`) when the config key is set — config values can only be strings, so the override is a Vite path, not a component reference. The 6 hardcoded `v-progress-circular` loading-state usages (auth token view, docs article/home/reference views, billing subscriptions + account view) now render `<AppSpinner>`, passing color/size/data-test through via Vue's automatic attribute fallthrough.
- **Plan badge** (new `config.billing.planBadge.plans` / `config.billing.planBadge.fallbackColor`, both absent by default): `billing.planBadge.component.vue`'s hardcoded allowed-ids + color map (`free/starter/pro/enterprise`) is now the devkit default only, overridable by an ordered `{ id, color }[]` array (a downstream override fully replaces the set — `generateConfig`'s deepMerge replaces arrays wholesale, it does not union them).
- **Copy** (new `config.billing.meterPeriodWord`, `config.billing.freePlanBlurb`, `config.app.itemNoun`, all absent by default): three hardcoded strings (the meter-period word in the upgrade-prompt copy, the free-plan upgrade blurb, and the "projects" noun in the workspace-setup helper text) now read `this.config?.X ?? currentDefault`. None of the three keys are seeded in any config fragment, so the generated `src/config/index.js` stays byte-identical.

### Action required for downstream projects (`/update-stack`)

1. All files are devkit-owned → arrive via `/update-stack`. No action required — every key defaults to today's exact behavior.
2. To customize: add any of `ui.loader.component`, `billing.planBadge.{plans,fallbackColor}`, `billing.meterPeriodWord`, `billing.freePlanBlurb`, `app.itemNoun` to your `src/config/defaults/<project>.config.js` (or a per-module `<module>.<project>.config.js` fragment). A custom loader SFC ships inside your own project module (e.g. `src/modules/<project>/components/<project>.loader.component.vue`) and is referenced by its literal absolute-from-root Vite path.

---

## docs: Redoc /api/docs reference UI decommissioned (2026-06-17, #4333)

The docs module's in-theme OpenAPI reference (`/docs/api`) renders the merged spec at `GET /api/spec.json` natively — it is now the **only** reference surface. The dead "Open in Redoc" affordance (a header button + an empty-state fallback link, both pointing at the decommissioned backend `/api/docs` Redoc UI) has been removed.

### What changed (this repo)

- `docs.reference.view.vue`: removed the "Open in Redoc" header action, the empty-state Redoc fallback link (now a plain "not available right now" message), and the `redocUrl` computed.
- `docs.config.js` / `docs.router.js` / `docs.service.js`: scrubbed the stale "`/api/docs` … untouched fallback" comments — the route is gone (the backend mounts only `/api/spec.json`).
- Dropped the `links to the standalone Redoc reference` unit test.

### Action required for downstream projects (`/update-stack`)

1. All files are devkit-owned → arrive via `/update-stack`. No action unless you self-host a standalone Redoc UI at `/api/docs` (none expected — the backend mounts only `/api/spec.json`).
2. If you genuinely need an external API-reference link, add it as a config-driven affordance rather than restoring the Redoc-named one.

---

## security headers: shipped via the container nginx — tune the report-only CSP (2026-06-15, #4304)

The Vue security hardening bundle (#4304) added a baseline security-header block to `nginx.example.conf` (X-Content-Type-Options, X-Frame-Options, Referrer-Policy, HSTS, and a `Content-Security-Policy-Report-Only` starter). **The stack `Dockerfile` bakes this file into the image** (`COPY nginx.example.conf … → envsubst > /etc/nginx/conf.d/default.conf`), so with the default serving setup the headers are emitted by the container's own nginx and reach the browser through any ingress that forwards backend response headers (Traefik, ingress-nginx, and most CDNs do by default). **No ingress change is required for the default deployment** — the `.example` name is historical, the file is the live config.

### What changed (this repo)

- `nginx.example.conf` (the image's live nginx config) gained an `add_header … always;` block: 5 headers + a report-only CSP.
- Same bundle, devkit-owned (arrive automatically via `/update-stack`): `window.open(…, 'noopener,noreferrer')` on the header's external link; an `http`/`https`-only scheme allowlist (`safeHref`) on external article hrefs; removal of credential/error `console` logging in the auth store; `npm install` → `npm ci` in `Dockerfile` + the release workflow; and deletion of a stale committed Travis deploy key.

### Action required for downstream projects (`/update-stack`)

1. **Tighten the CSP before enforcing it.** The shipped policy is `Content-Security-Policy-Report-Only` — it observes but never blocks, so it has no protective effect as-is. Review it against your asset origins (APIs, CDNs, fonts, analytics, inline styles), then promote it to an enforcing `Content-Security-Policy` header once clean.
2. **Only if you replaced the serving layer** (a static host / CDN instead of the stack's nginx container, or an edge that strips backend response headers) the merged headers will NOT reach the browser — re-add the equivalent block at your actual edge (e.g. a Traefik `headers` middleware: `customResponseHeaders`, `stsSeconds`, `contentSecurityPolicy`), and verify with `curl -I https://<host>`. The default Dockerfile-based deployment needs none of this.
3. If you have **customized `core.header.component.vue` or `home.articles.component.vue`** (common branding / home-page points), `/update-stack` will surface a conflict on those files — re-apply the `noopener,noreferrer` and `safeHref` security fixes onto your version rather than blindly taking either side.
4. `npm ci` requires a committed `package-lock.json` in the build context — ensure your `Dockerfile` `COPY`s it (the stack one does via `COPY package*.json`).
5. If your repo also committed a Travis-era encrypted deploy key, remove it and treat the underlying key as compromised → rotate/revoke it.

---

## surface-tabs: activation-aware tab filtering (2026-06-12, #4295)

Module-contributed surface tabs now respect `config.modules.{name}.activated`. Previously a downstream setting `modules: { invitations: { activated: false } }` still rendered the admin "Invitations" tab + the account "Referrals" tab (the module fragment's `admin.tabs` / `users.extraTabs` merge unconditionally at generation time) while the routes were correctly NOT injected — clicking the tab landed on a 404.

### What changed (this repo)

- `resolveSurfaceTabs(tabs, can, isActive = () => true)` gained an optional third parameter: tab descriptors may carry an optional `module` field, and a tab whose `module` is reported inactive is filtered out. Tabs without a `module` field are never activation-filtered; omitting `isActive` keeps every tab (existing callers unchanged).
- `core.surfaceTabBar.component.vue` passes `isModuleActive` as the third argument — its single call site means ALL surfaces using `CoreSurfaceTabBar` (admin, account, org-settings) get the gate.
- The invitations config fragment tags both of its tab descriptors with `module: 'invitations'`; the regenerated `src/config/index.js` carries the field.
- The filter is render-time on purpose (single source of truth: `isModuleActive`). Generation-time pruning would have to run after all 5 merge layers, handle env-var string coercion (`'false' !== false`), and silently diverge the committed generated file.

### Action required for downstream projects (`/update-stack`)

1. All files are devkit-owned → arrive via `/update-stack`. Re-run `npm run generateConfig` (any `dev`/`build`/`preview` does it) so the regenerated config picks up the `module` fields.
2. **⚠️ If a downstream overrides `admin.tabs` or `users.extraTabs` in its `{project}.config.js`** (deepMerge REPLACES arrays — the override is the whole array), add `module: '<owning-module>'` to any module-owned tab descriptors in the override, or those tabs will keep rendering when that module is deactivated. Tabs without a `module` field are always shown — project-owned tabs need no change.
3. Deactivating a module (e.g. `modules: { invitations: { activated: false } }`) now hides its surface tabs as well as its routes — no more tab-to-404.

---

## organizations: org email-invite UI removed (2026-06-11, #4280)

Phase 7 of the invitations↔org decouple epic. Pairs with Node P4 (#3812), which deleted the backends (`POST /api/organizations/:id/invites`, `GET /api/invites/:token`, `POST /api/invites/:token/accept`) — this UI was dead.

### What changed (this repo)

- `organization.general.tab.vue`: the "Invite Member" card + `sendInvite`/`copyInviteLink` removed (Pending Join Requests card stays).
- `organizations.store.js`: `inviteMember` / `getInvite` / `acceptInvite` removed (negative tests guard against resurrection). The P5b add-member flow (`searchUserByEmail`/`addMember`/`acceptMembership`/`fetchMyPendingInvitations`) is the replacement.
- `views/invite.view.vue` + the `/invite` route + the `orgExemptExact` `'/invite'` guard entry removed.
- The `invitation_sent` PostHog capture went with `inviteMember`; parity lives in the P6 invitations store (`invitation_created`).

### Action required for downstream projects (`/update-stack`)

1. All files are devkit-owned → arrive via `/update-stack`.
2. **⚠️ If downstream code calls `organizationsStore.inviteMember`/`getInvite`/`acceptInvite` or links to `/invite?token=`**, migrate to the 2-step flow: platform invite (`/api/invitations`, P6 module) → `addMember(orgId, userId, role)` + invitee accept (P5a/P5b). The old Node endpoints are gone (P4) — leftover callers 404.

---

## invitations: standalone Vue module + account `extraTabs` seam; admin Invitations tab moved (2026-06-11, #4279)

Phase 6 of the invitations↔org decouple epic. The platform-invitations UI is now its own optional `src/modules/invitations/` module (admin management tab + a new account "Referrals" tab).

### What changed (this repo)

- The admin Invitations tab + its store actions moved out of `admin` into `src/modules/invitations/` (store actions repointed to the canonical `/api/invitations` — was `/api/auth/invitations`). The hardcoded `invitations` entry was removed from `BUILT_IN_TABS` in `admin.layout.vue`; the tab now arrives via `config.admin.tabs` (contributed by the module's config fragment).
- **New account-surface composition seams** (upstream gap-fixes): `user.view.vue` now merges `config.users.tabs` + a NEW `config.users.extraTabs` key (`deepMerge` replaces arrays, so an optional module can't append to `users.tabs`); `app.router.js` gained an `accountChildModules` injection seam under `/users` (mirrors the org-settings injection) + an `accountChildModules` param on `registerDownstreamRoutes`; `ACCOUNT_PARENT_PATH` is exported from `users.router.js`.
- The global `admin: { tabs: [] }` default was removed from `development.config.js` (now contributed only by the invitations module fragment). `admin.layout.vue` guards with `Array.isArray(config.admin.tabs) ? … : []`, so this is safe upstream.

### Action required for downstream projects (`/update-stack`)

1. The module + gap-fix files are devkit-owned → arrive via `/update-stack`.
2. **⚠️ If a downstream overrides `admin.tabs` in its `{project}.config.js`, or relied on the global `admin.tabs: []` default**, verify the admin Invitations tab still appears after the stack merge (it now depends on the `invitations` module being active + its config fragment merging). The account "Referrals" tab requires the new `users.extraTabs` merge in `user.view.vue` + the `/users` route injection — both arrive via `/update-stack`.
3. Pairs with the canonical-path repoint: once this lands downstream, the Node `/api/auth/invitations` deprecation alias (P2) can be dropped.

---

## billing.subscriptions: checkout-polling extracted to useCheckoutPolling composable (2026-05-29, #4219)

**Non-breaking structural refactor — behavior is byte-for-byte preserved.**

`BillingSubscriptionsComponent` (`src/modules/billing/components/billing.subscriptions.component.vue`)
was a 900-LOC god component mixing plan grid, checkout-polling state machine, usage panel, and dialogs.

### What moved

| Extracted to | What moved |
|---|---|
| `src/modules/billing/composables/billing.useCheckoutPolling.js` | `handleCheckoutSuccessQuery`, `resumeCheckoutPollingFromSession`, `persistCheckoutPollingSession`, `clearCheckoutPollingSession`, `pollSubscription`, `safeSessionRemove`, all `CHECKOUT_POLL_*` constants, and the reactive polling state: `checkoutProcessing`, `checkoutTimeout`, `paymentSuccessMessage`, `checkoutPollCount`, `pollAborted`, `checkoutPollSnapshotId/Status/Plan`, `checkoutPollTimer` |
| `src/modules/billing/tests/billing.useCheckoutPolling.unit.tests.js` | 39 new unit tests covering the composable in isolation |

### What stayed in the component

`BillingSubscriptionsComponent` retains all template markup, computed properties for subscription
status/meta/icon/action/nextBillingDate, `manageSubscription`, `retryFetchSubscription`, ledger
pagination, the visibility-change debounce handler, and timer teardown in `beforeUnmount`.

### How the wiring works

The component calls `useCheckoutPolling()` in `setup()` and returns all polling refs to the instance.
Vue 3 auto-unwraps `setup()` refs on the instance, so `this.checkoutProcessing` and
`wrapper.vm.checkoutProcessing` continue to work in Options API methods and in the existing test suite
— no test changes were required to maintain the 82-test green suite.

The `pollingComposable` ref is an internal handle for the component to delegate method calls to the composable.

### LOC

- Component before: **900 LOC** → after: **~640 LOC** (~29% reduction)
- New composable: **~240 LOC** (including JSDoc)
- New composable tests: **39 tests** added

### Downstream action required

None. This is an internal Devkit Vue structural refactor. Downstream projects consuming
`BillingSubscriptionsComponent` do not need any changes — public API (no props/events) is unchanged.

Follow-up splits deferred for safety (document here for future work):
- Presentation sub-components: `BillingCurrentPlanCard`, `BillingPlanGrid`, `BillingUsagePanelCard`, `BillingExtrasCard` — feasible but higher blast radius; prefer separate PR after observing prod.

---

## @casl/ability v6 → v7 + @casl/vue v2 → v3 (2026-05-22)

`@casl/ability` `^6.8.1` → `^7.0.0` and `@casl/vue` `^2.2.6` → `^3.0.0`, bumped **together**.

### What changed (this repo)

- **`package.json`** — `@casl/ability` `^7.0.0` + `@casl/vue` `^3.0.0`. They must move together: `@casl/vue@2` rejects `@casl/ability@^7` as a peer (build breaks), and `@casl/vue@3` requires `@casl/ability@^7`.
- **`src/lib/helpers/ability.js`** — the shared ability is no longer wrapped with Vue's `reactive()`. v7 freezes the ability's internal rule structures; a `reactive()` proxy over the frozen rules array throws a Proxy get-invariant `TypeError` on the first `.can()` call. Components here call `ability.can()` directly inside computeds, so reactivity must be preserved — the instance is now wrapped with a small local `toReactiveAbility()` helper that tracks the ability's `updated` event via a `ref` read inside `possibleRulesFor` (the path every `can`/`cannot`/`relevantRuleFor` call funnels through). This mirrors `@casl/vue`'s internal `reactiveAbility`, which v3 declares in its `.d.ts` but does **not** export at runtime, so it cannot simply be imported.
- **No change** to `src/main.js` (`app.use(abilitiesPlugin, ability)` API preserved) or to the `subject()` helper used in components (unchanged in v7).

### Downstream action required

`package.json` does not auto-propagate via `/update-stack` (`--ours`); the `ability.js` fix does (devkit file, `--theirs`):

1. Bump **both** `@casl/ability` to `^7.0.0` and `@casl/vue` to `^3.0.0` together, then reinstall.
2. After `/update-stack`, verify `src/lib/helpers/ability.js` wraps the ability with the local `toReactiveAbility()` helper (tracking the `updated` event), not Vue's `reactive()`.
3. If you wrote custom CASL code: never wrap a v7 ability in Vue's `reactive()` (use an `updated`-event wrapper like `toReactiveAbility()` above). If you instantiated `Ability`/`PureAbility` directly, switch to `createMongoAbility` — v7's `Ability` export no longer carries the default conditions matcher.
4. Run unit + e2e to confirm the ability plugin and `Can`/`subject`/computed `can()` usages still work.

---

## PageHeader split + tabs spacing/alignment refactor (2026-05-21, v2)

**Non-breaking for default consumers** — affects 3 stack layouts (Account, Organization detail, Admin) which were already refactored upstream. Downstream projects only need to act if they wrote a custom layout using `PageHeader` + `CoreSurfaceTabBar` directly, or relied on the (now removed) `#tabs` slot on `PageHeader`.

This entry supersedes the spacing/structure parts of the previous "Account / Organization / Admin chrome convergence" entry below; the four conventions still apply for child views, dialogs, etc.

### What changed

1. **`PageHeader` is now content-sized** — the canonical `min-height: 56px / max-height: 56px` is gone from `core.pageHeader.component.vue`. Pages without tabs (list views like Tasks, Scraps) no longer pay the chrome tax.
2. **`PageHeader`'s `#tabs` slot is removed** — it was dead code since #4187 (tabs are siblings of the header, not inside it).
3. **`CoreSurfaceTabBar` aligns tabs horizontally with the title** — `<v-tabs class="mx-4">` is now applied internally, so the tab strip sits at the same x-offset as `PageHeader`'s icon+title.
4. **New primitive `CorePageHeaderTabs`** (`src/modules/core/components/core.pageHeaderTabs.component.vue`) bundles `PageHeader` + `CoreSurfaceTabBar` and enforces the 56px title↔breadcrumb rhythm via a scoped `:deep()` rule — used wherever a section needs both a header and a tab bar.
5. **Tabbed layouts use `<v-container fluid class="pb-0">`** to collapse the dead gap between the tab underline and the routed child's top edge.

### The new convention

Pages **with tabs** (Account, Org detail, Admin) — single primitive:

```vue
<template>
  <v-container fluid class="pb-0">
    <CorePageHeaderTabs
      icon="fa-solid fa-X"
      title="Section"
      :tabs="config.section.tabs"
      :can="sectionCan"
      :base-path="basePath"
      :hide-tabs="false"
    >
      <template #actions>...</template>
      <template #breadcrumb v-if="...">...</template>
    </CorePageHeaderTabs>
  </v-container>
  <router-view />
</template>
```

Pages **without tabs** (Tasks, Scraps, simple list views) — content-sized `PageHeader`, unchanged shape:

```vue
<template>
  <v-container fluid>
    <PageHeader icon="fa-solid fa-X" title="Section">
      <template #actions>...</template>
    </PageHeader>
    <v-row class="pa-2 mt-0">
      <!-- content -->
    </v-row>
  </v-container>
</template>
```

### Breadcrumb mode

The pattern from the previous migration entry still holds. Now expressed via `CorePageHeaderTabs`:

```vue
<CorePageHeaderTabs
  icon="fa-solid fa-user-tie"
  :title="currentBreadcrumb ? '' : 'Section'"
  :tabs="tabs"
  :can="can"
  :base-path="basePath"
  :hide-tabs="!!currentBreadcrumb"
>
  <template v-if="currentBreadcrumb" #breadcrumb>
    <router-link to="/section">Section</router-link>
    <v-icon icon="fa-solid fa-chevron-right" size="x-small" class="mx-2 text-medium-emphasis" />
    <span>{{ currentBreadcrumb.title }}</span>
  </template>
</CorePageHeaderTabs>
```

Set `:hide-tabs="true"` when in breadcrumb mode (user has drilled into a sub-record) so the tab bar disappears; the 56px height stays consistent across the title↔breadcrumb route transition.

### Empty-state regression to watch for

If a list view renders both a populated row AND an empty-state row in the same template, **guard the populated row with `v-if`** so it doesn't take vertical space when the list is empty. Example fixed in this batch (`tasks.view.vue`):

```vue
<v-row v-if="tasks && tasks.length" class="pa-2 mt-0">
  <taskComponent v-for="..." />
</v-row>
<v-row v-if="!tasks || !tasks.length" class="pa-2 mt-0">
  <!-- empty state -->
</v-row>
```

Without the guard, the empty populated row still consumes ~16-24px (pa-2 + default v-row margins) and pushes the empty-state card down.

### Migration for downstream projects

Most downstream projects don't write custom layouts using `PageHeader` + `CoreSurfaceTabBar` — they consume the layouts via the stack. `/update-stack` will pick up the new convention automatically.

**If your project has a custom tabbed layout** (rare):

1. Replace `<PageHeader>` + `<CoreSurfaceTabBar>` siblings with a single `<CorePageHeaderTabs>` (import from `src/modules/core/components/core.pageHeaderTabs.component.vue`).
2. Add `class="pb-0"` to the wrapping `<v-container fluid>` so the gap below tabs collapses.
3. Drop any local CSS that compensated for the 56px PageHeader height — the new primitive handles it.

**If your project uses `PageHeader` with the `#tabs` slot** (very rare):

- Remove the slot usage. Render tabs as a sibling of `PageHeader` (or use `CorePageHeaderTabs`).

### Tests touched

Stack tests updated to find `CorePageHeaderTabs` by name instead of looking for `PageHeader` + `CoreSurfaceTabBar` separately. Downstream test files that follow the same pattern will need the same update; if a downstream stub-tests `PageHeader` directly, no change needed.

---

## Account / Organization / Admin chrome convergence (2026-05-21)

**Non-breaking for default consumers.** Builds on #4183 (`corePageTabs`), #4184 (org tabs), #4185 (Account chrome), and #4187 (Admin chrome + `coreConfirmDialog` + `coreAvatarUploader`). Locks in one chrome convention across all "section + tab bar + routed children" layouts.

### The convention

Layouts (Account, Organization detail, Admin) use the same shape:

```vue
<template>
  <v-container fluid>
    <PageHeader icon="fa-solid fa-X" title="Section">
      <template #actions v-if="...">...</template>
    </PageHeader>
    <CoreSurfaceTabBar :tabs="..." :can="..." :base-path="..." />
  </v-container>
  <router-view />
</template>
```

- `PageHeader` and `CoreSurfaceTabBar` are **siblings inside the container** — NEVER pass tabs via PageHeader's `#tabs` slot. That slot replaces the icon+title row and is reserved for future cases that intentionally suppress the title (none in this codebase today).
- `<router-view />` is **outside** the layout's `<v-container fluid>` — children supply their own gutter.

Routed children wrap their primary content like this:

```vue
<template>
  <v-container fluid>
    <v-row class="pa-2 mt-0">
      <v-col cols="12">
        <v-card color="surface" :flat="config.vuetify.theme.flat" :class="config.vuetify.theme.rounded" class="pa-6">
          <!-- primary content -->
        </v-card>
        <!-- optional sibling cards (e.g. danger zone) -->
      </v-col>
    </v-row>
    <coreConfirmDialog ... />
  </v-container>
</template>
```

The `<v-card color="surface">` provides the visible pane background. Content that already provides its own surface (e.g. `coreDataTableComponent`) skips the wrap card to avoid double-surface — wrap the data table directly in `<v-col cols="12">` without an inner `<v-card>`.

### Detail-page breadcrumb (admin only)

Admin sub-views that drill into a single record publish a breadcrumb to the layout instead of carrying their own header:

```javascript
import { useAdminStore } from '../stores/admin.store';
// ...
watch: {
  user: { immediate: true, handler(u) { this.publishBreadcrumb(u); } },
},
beforeUnmount() { useAdminStore().clearBreadcrumb(); },
methods: {
  publishBreadcrumb(u) {
    if (!u || (!u.firstName && !u.lastName && !u.email)) return;
    const title = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
    useAdminStore().setBreadcrumb({ title, titleClass: 'text-capitalize' });
  },
},
```

In breadcrumb mode the layout hides `<CoreSurfaceTabBar>` (user is "drilled in") and renders `Section › <title>` via `<PageHeader>`'s `#breadcrumb` slot.

### Shared destructive-confirm dialog

`<coreConfirmDialog>` (from `src/modules/core/components/core.confirmDialog.component.vue`) replaces inline `<v-dialog>` blocks for destructive actions:

```vue
<coreConfirmDialog
  v-model="confirmDelete"
  title="Delete X"
  :confirm-text="confirmTarget"
  confirm-label="Delete"
  confirm-color="error"
  @confirm="remove"
>
  <!-- optional default slot for rich body content -->
</coreConfirmDialog>
```

Supports a simple yes/no (no `confirm-text`) OR a typed-gate (`confirm-text="DELETE"` or `:confirm-text="orgName"` — confirm button stays disabled until the user types the exact string).

### Avatar uploader

`<coreAvatarUploader>` (`src/modules/core/components/core.avatarUploader.component.vue`) replaces hand-rolled `position-absolute` camera-button overlays:

```vue
<coreAvatarUploader :user="user" :size="200" @uploaded="$emit('avatar-uploaded')" />
```

Posts to `/users/avatar` by default; `endpoint` and `field` props let it serve other upload contracts (logos, banners) without forking.

### Action for downstream projects

**Default consumers (no admin extras, no custom account chrome):** no action required. The convention is applied uniformly inside devkit.

**Projects with `config.admin.tabs` extras:** no structural change — extras are merged with the canonical `BUILT_IN_TABS` (Users, Organizations, Readiness, Activity) and passed through `CoreSurfaceTabBar`, which handles validation + CASL filtering via `resolveSurfaceTabs`. Existing tab descriptors (`{ value, label, icon, route, action?, subject? }`) work as-is.

**Projects with module-specific tabs under a page title** (e.g. a downstream project's custom dashboards): you can now adopt the homogeneous `PageHeader + CoreSurfaceTabBar` sibling pattern instead of the legacy `<v-card><v-tabs><v-window>` in-card pattern. Migration is opt-in — the legacy pattern still works, but the new pattern integrates visually with Account / Organization / Admin and gets CASL gating for free.

Before:

```vue
<v-container fluid>
  <PageHeader icon="fa-solid fa-code" title="Developers" />
  <v-row class="pa-2 mt-0">
    <v-col cols="12">
      <v-card color="surface">
        <v-tabs v-model="tab">
          <v-tab value="keys">...</v-tab>
          <v-tab value="webhooks">...</v-tab>
        </v-tabs>
        <v-divider />
        <v-window v-model="tab">
          <v-window-item value="keys"><developersKeysTab :keys="..." /></v-window-item>
          <v-window-item value="webhooks"><developersWebhooksTab :webhooks="..." /></v-window-item>
        </v-window>
      </v-card>
    </v-col>
  </v-row>
</v-container>
```

After (route-driven, homogeneous with Account / Org / Admin):

```vue
<!-- developers.layout.vue -->
<template>
  <v-container fluid>
    <PageHeader icon="fa-solid fa-code" title="Developers" />
    <CoreSurfaceTabBar
      :tabs="config.developers.tabs"
      :can="developersCan"
      :base-path="basePath"
    />
  </v-container>
  <router-view />
</template>
```

Plus `config.developers.tabs = [{ value: 'keys', label: 'API Keys', icon: 'fa-solid fa-key', route: 'keys' }, { value: 'webhooks', label: 'Webhooks', icon: 'fa-solid fa-globe', route: 'webhooks' }]`, then split the keys / webhooks tabs into routed children (`developers.keys.view.vue`, `developers.webhooks.view.vue`) each wrapping its content per the child-view shape above. Dialogs (`showCreateKeyDialog`, `showPlainKeyDialog`, etc.) move into the child views that own them.

This migration is **opt-in per module** — coordinate with the maintainer of each module before applying.

### Why

`/admin/users`, `/users/profile`, `/users/organizations` looked visually disconnected from `/developers`, `/tasks` after #4187 (no surface background on routed panes, no section title on admin, ad-hoc padding). Locking in one convention makes every "section + tabs + content" layout in the app visually identical and lets downstream projects opt their own modules in cheaply.

---

## Drop CorePageTabsComponent (2026-05-21)

The `core.pageTabs.component.vue` introduced in PR #4183 was abandoned 2h after merge in favor of `CoreSurfaceTabBar` (PR #4187). The component had zero consumers and is removed.

**Downstream action:** if you propagated the files via `/update-stack`, delete both:
- `src/modules/core/components/core.pageTabs.component.vue`
- `src/modules/core/tests/core.pageTabs.component.unit.tests.js`

Use `CoreSurfaceTabBar` (`core.surfaceTabBar.component.vue`) for any tab layouts.

---

## Legal module + cookie consent banner (2026-05-07)

**Non-breaking for default consumers.** New `modules/legal/` ships:
- Cookie consent banner gating PostHog opt-in (RGPD-compliant)
- Markdown-driven legal pages renderer (terms, privacy, refund, legal-notice, dpa, aup)
- 6 baseline templates with `{{entity.*}}` placeholders
- Footer "Legal" section + "Cookie settings" link (conditional)

Disabled by default. Enable in `modules/legal/config/legal.{env}.config.js` (or downstream override):
- `legal.cookieConsent.enabled: true` → banner mounts on every public route
- `legal.pages.enabled: true` → routes register at `/legal/{slug}`

### What changed in the stack

- NEW: `src/modules/legal/` (composables, components, view, routes, assets/templates, config, lang)
- MODIFIED: `src/lib/plugins/posthog.js` — added `opt_out_capturing_by_default: true` + `persistence: 'memory'`. PostHog now waits for explicit opt-in before storing cookies. Existing flag-based features (autocapture/replay/pageleave/etc.) unchanged.
- MODIFIED: `src/modules/core/components/core.footer.component.vue` — auto-injects a "Legal" section when `legal.cookieConsent.enabled` or any `legal.pages.items[*].enabled` is true. Also fixes a pre-existing bug where the footer was hidden on hard-load (the `$route` watcher didn't fire on initial mount); a `created()` hook now initializes `enabled` from `$route.meta.footer`.
- MODIFIED: `src/modules/app/app.vue` — global mount of `<legalCookieBanner />`.
- MODIFIED: `src/modules/app/app.router.js` — concatenates legal routes (returns empty when `pages.enabled: false`).
- ~~MODIFIED: `src/lib/plugins/i18n.js` — imports `legalEn` / `legalFr`.~~ **Superseded:** `src/lib/plugins/i18n.js` was removed entirely in PR #4169 (i18n removal). Legal strings are now hardcoded in English directly in the legal components.

### Action for downstream projects

**Default consumers** (cookieConsent off, pages off): no action required. **Behavior change to be aware of:** PostHog now defaults to opt-out — events are not captured until the user opts in via the consent banner. If you ship PostHog targeting EU users, you must enable the cookie consent flow (see below) to be GDPR-compliant. If you don't enable consent, no events will be captured at all.

**To enable cookie consent** (REQUIRED if you ship PostHog targeting EU users):
1. Override `legal.cookieConsent.enabled: true`
2. Set `legal.cookieConsent.privacyPolicyPath` to your privacy URL
3. Verify banner appears on landing, accept-all sets posthog cookies, reject keeps them clear

**To enable legal pages**:
1. Either fill `legal.pages.entity.*` (templates substitute placeholders), or
2. Override `markdownPath` per item to point at your own `.md` (full rewrite — your file under `/src/` anywhere)
3. Set `legal.pages.enabled: true`
4. Pages auto-route at `/legal/{slug}` (configurable via `routePrefix`)

**If you have an existing legal pages implementation** (e.g., a downstream project's own `modules/<name>/views/<name>.legal.view.vue`):
- At next `/update-project`, retire your local view + tests + routes
- Move (or keep) your `.md` files under `/src/` (any path)
- Override `markdownPath` per item in your config to point at them
- Remove the local route entries

### Why

Stripe KYC requires a legal compliance baseline (ToS, Privacy, Refund, Legal Notice, DPA) + cookie consent for EU. Centralizing in devkit avoids duplicating across downstream projects and gives every new project a working baseline out of the box.

---

### Polish (2026-05-07 QA)

Four follow-up fixes shipped:
- **Banner auto-hides when no posthog key** — `cookieConsent.enabled: true` without `analytics.posthog.key` is now a console-warned no-op (banner doesn't render). Previous behavior would render a banner whose Accept/Reject buttons silently did nothing.
- **Banner viewport-anchored** — overrides `--v-layout-bottom: 0px` so the snackbar isn't pushed up by `<v-footer app>`'s height (was rendering mid-page on tall pages).
- **Footer dedupes by title** — projects with a manual `footer.links` "Legal" section no longer get a duplicate column from the registry; the cookie settings link merges into the existing column.
- **PostHog site apps disabled** — `opt_in_site_apps: false` on init prevents PostHog dashboard "Cookie Consent" site apps from rendering a second banner.

## core.pageHeader — breadcrumb slot + canonical 56px height + overflow fix (2026-04-26)

**Non-breaking for default consumers.** The shared
`src/modules/core/components/core.pageHeader.component.vue` now exposes
a richer contract so downstream projects that previously needed to fork
this file can drop their custo and live on the stack version.

### What changed in the stack

- **NEW slot `#breadcrumb`** — when provided, renders **in place of** the
  `<h2>` title (and suppresses the subtitle). Use it for detail-view
  breadcrumb trails:

  ```vue
  <core-page-header icon="fa-list">
    <template #breadcrumb>
      <router-link to="/scraps">Scraps</router-link> &rsaquo; {{ current }}
    </template>
    <template #actions>...</template>
  </core-page-header>
  ```

- **Canonical 56px height** — `min-height` and `max-height` are now both
  pinned to 56px on the root row, in every mode (title, breadcrumb,
  tabs). This guarantees a jump-free transition between list view (title)
  and detail view (breadcrumb).
- **Overflow fix** — the title/breadcrumb container now uses
  `flex: 1; min-width: 0;` plus `text-truncate`, so long content
  ellipsis-truncates instead of pushing the actions cluster off-screen.
  The main row is `flex-nowrap` (actions stay on the same line). Inner
  `flex-wrap` is kept on the actions cluster as a safety net for extreme
  viewports.
- **Actions cluster** — the `#actions` slot is now rendered inside a
  `<div class="d-flex align-center flex-wrap">` wrapper (only when the
  slot has content).

### Action for downstream projects

**No config change is required.** Default consumers (header with `title`
+ optional `subtitle` + optional `actions`) keep the same DOM and look.

If your project has a **custom version** of
`src/modules/core/components/core.pageHeader.component.vue` to add a
breadcrumb, fix overflow, or impose a fixed height: **revert to the
stack file** at the next `/update-stack`:

```sh
git checkout origin/master -- src/modules/core/components/core.pageHeader.component.vue
```

Then verify your detail-view breadcrumbs still render via the new
`#breadcrumb` slot and run your usual smoke pass.

### Why

Several downstream projects had to fork this file
to support breadcrumbs + overflow + canonical height, which produced
recurring merge conflicts on every `/update-stack`. Pushing the contract
upstream lets every project drop its custo and removes a sharp edge from
stack syncs.

---

## Admin tabs flattened to a single routed row (2026-04-14)

**Breaking change (URL-level).** The admin section now exposes its four
built-in sections (Users, Organizations, Readiness, Activity) as routed
siblings of the downstream `config.admin.tabs` extras. There is no more
nested "General" tab with an internal `v-window` — every tab is a real
URL and renders through the same `<router-view>`.

### What changed in the stack

- **REMOVED:** `src/modules/admin/views/admin.content.vue` — the inner
  nested tab bar is gone. Its four window items are now dedicated views.
- **NEW:**
  - `src/modules/admin/views/admin.users.view.vue`
  - `src/modules/admin/views/admin.organizations.view.vue`
  - `src/modules/admin/views/admin.readiness.view.vue`
  - `src/modules/admin/views/admin.activity.view.vue`
- **CHANGED:** `src/modules/admin/router/admin.router.js` — the parent
  `/admin` route now has dedicated children:
  - `''` → redirect to `{ name: 'Admin Users' }`
  - `users` → `Admin Users`
  - `users/:id` → `Admin User`
  - `organizations` → `Admin Organizations`
  - `organizations/:organizationId` → `Admin Organization`
  - `readiness` → `Admin Readiness`
  - `activity` → `Admin Activity`
- **CHANGED:** `src/modules/admin/views/admin.layout.vue` — the tab bar
  now renders built-in tabs + `config.admin.tabs` extras in one flat row.
  The global error banner and the mailer warning were moved from the old
  `admin.content.vue` into the layout so they stay visible across every
  admin tab (including downstream extras).
- Readiness and Activity now fetch their data on `mounted()` (previously
  via a `watch: { tab }` inside the old nested window).

### Action for downstream projects

**No config change is required.** The mechanism for contributing extra
admin tabs via `config.admin.tabs` + `injectAdminChildren` is unchanged,
and extras continue to render inline inside the admin layout.

1. Run `/update-stack` to pull the changes.
2. Verify hard-coded links in your project. The old URL `/admin` used to
   land on the nested "General" tab; it now redirects to `/admin/users`
   (client-side via vue-router), so existing links keep working. If you
   want to point somewhere else, use one of the new stable URLs:
   - `/admin/users`
   - `/admin/organizations`
   - `/admin/readiness`
   - `/admin/activity`
   Optional check: `grep -r "/admin" src/`.
3. Downstream projects that override `admin.content.vue` must delete the
   override — the file no longer exists. Replace any such override with
   a dedicated override of `admin.users.view.vue` /
   `admin.organizations.view.vue` / `admin.readiness.view.vue` /
   `admin.activity.view.vue`, or attach a custom tab via
   `config.admin.tabs` + `injectAdminChildren`.
4. No route-name breakage for downstream extras — `injectAdminChildren`
   still mounts your routes as children of the same `/admin` parent.

### Why

Two stacked tab bars on `*/admin` (top-level General + extras, nested
Users / Organizations / Readiness / Activity) was visually noisy and
duplicated navigation. The original intent of `config.admin.tabs` was
for downstream extras to live **alongside** the built-ins — not above
them. Flattening gives every admin section a real URL, preserves
deep-linking and browser back/forward, and keeps downstream extras
config-driven with zero migration work.

---

## Admin extra tabs are now nested routes (2026-04-12)

**Breaking change.** Downstream projects that added admin tabs via
`config.admin.tabs` + sibling routes under `/admin/*` must migrate to the
new nested-route layout. Extra tabs now render **inline** inside the admin
layout (no full-page navigation, no PageHeader duplication).

### What changed in the stack

- **NEW:** `src/modules/admin/views/admin.layout.vue` — parent layout that
  renders `PageHeader` + the tab bar (General + config-driven extra tabs)
  + `<router-view>`.
- **NEW:** `src/modules/admin/views/admin.content.vue` — renamed from
  `admin.view.vue`. Contains only the built-in tabs (Users, Organizations,
  Readiness, Activity). `PageHeader` and extra-tabs logic moved to the
  layout.
- **CHANGED:** `src/modules/admin/router/admin.router.js` — now exports a
  single parent route `/admin` with `children` (`''` → `AdminContent`,
  `users/:id`, `organizations/:organizationId`).
- **NEW:** `src/lib/helpers/router.js` — exports `injectAdminChildren`.
- **UPDATED:** `src/modules/app/app.router.js` — calls `injectAdminChildren`
  before mounting the router, so downstream "admin tab" modules attach
  as children of the admin parent route.

### Action for downstream projects (per module contributing an admin tab)

1. **Router file** — change `path` from `'/admin/xxx'` to `'xxx'` (relative),
   and remove the leading slash:

   ```javascript
   // Before
   export default [
     {
       path: '/admin/knowledge',
       name: 'Admin Knowledge',
       component: adminKnowledge,
       meta: { display: false, action: 'manage', subject: 'UserAdmin' },
     },
   ];

   // After
   export default [
     {
       path: 'knowledge',
       name: 'Admin Knowledge',
       component: adminKnowledge,
       meta: { display: false, action: 'manage', subject: 'UserAdmin' },
     },
   ];
   ```

2. **`app.router.js`** — register the module via `injectAdminChildren`
   instead of adding it to `optionalModules`:

   ```javascript
   import { injectAdminChildren } from '@/lib/helpers/router';
   import { isModuleActive } from '@/lib/helpers/modules';
   import admin from '../admin/router/admin.router';
   import knowledge from '../knowledge/router/knowledge.router';
   import costs from '../costs/router/costs.router';

   const adminChildModules = [
     { name: 'knowledge', routes: knowledge },
     { name: 'costs', routes: costs },
   ];
   injectAdminChildren(admin, adminChildModules, isModuleActive);
   ```

3. **Config** — update `config.admin.tabs[].route` to a relative path:

   ```javascript
   // Before
   admin: {
     tabs: [
       { value: 'knowledge', label: 'Knowledge', icon: 'fa-solid fa-book', route: '/admin/knowledge' },
     ],
   }

   // After
   admin: {
     tabs: [
       { value: 'knowledge', label: 'Knowledge', icon: 'fa-solid fa-book', route: 'knowledge' },
     ],
   }
   ```

   Legacy absolute routes nested under `/admin/` (e.g.
   `'/admin/knowledge'`) still work during the transition and log a
   dev-mode warning to nudge you toward relative paths. Absolute
   routes outside `/admin/` are filtered out (also with a dev-mode
   warning). Migrate to relative paths when you can.

4. **View component** — remove `PageHeader` from the tab's view component:
   the admin layout now provides it. Keep the `v-container` + inner content,
   drop `<PageHeader icon="..." title="..." />`.

5. **CASL guards** — keep `meta.action` / `meta.subject` on each injected
   child route. The router guard walks `to.matched`, so parent + children
   each enforce their own CASL meta.

### Why

Previously, extra tabs used `:to="route"` to sibling `/admin/xxx` pages,
unmounting the admin view on click and showing a separate page with its
own header. Nesting them under the admin parent route means:

- The admin layout (tab bar + header) stays mounted across tab switches
- URL updates are deep-linkable (`/admin/knowledge` renders in-layout)
- Browser back/forward works between tabs
- Downstream modules register WITHOUT modifying the admin module itself

---

## homeImgComponent in about section (2026-04-10)

`src/modules/home/components/home.about.component.vue` now renders item images through the shared `homeImgComponent` instead of raw `<v-img>`. This aligns the About section with `home.features.component.vue` and enables inline SVG rendering (theme-aware via CSS custom properties).

### What changed

- About section images (both `imgBackground`-wrapped and bare) now render through `<homeImgComponent :img="item.img" :img-mode="item.imgMode || 'contain'" />`
- SVGs are inlined via `v-html` instead of loaded as `<img>` tags — they can now access Vuetify CSS custom properties and respond to theme toggling
- `imgMode` from config is respected (`contain` for background-wrapped images, defaults to `contain` for bare images too)
- No config schema change — existing `item.img` and optional `item.imgMode` keep working as before

### Action for downstream

1. Run `/update-stack` to pull the changes
2. If you use custom SVGs in `about` or `aboutFeatures` sections, verify they render correctly with theme switching (they now follow Vuetify theme, not OS `prefers-color-scheme`)
3. Downstream projects that **override** `home.about.component.vue` should review their override to keep image rendering consistent — either re-pull the file via `/update-stack` or manually swap `v-img` for `homeImgComponent` (using `:img="item.img"` and `:img-mode="item.imgMode"`) in the override
4. No config changes needed — existing `home.about` config is fully compatible

---

## OrgAvatarComponent — reusable component (2026-04-09)

New reusable `OrgAvatarComponent` for displaying organization avatars with colored initials and a tooltip. Mirrors the pattern of `UserAvatarComponent`.

### What changed

- New component: `src/modules/core/components/org.avatar.component.vue`
- Props: `org` (Object, required) + `size` (Number, default 32)
- Renders a colored `v-avatar` with the first letter of the organization name and a tooltip showing the full name
- Color is deterministic, derived from the organization name via `orgColor` helper

### Action for downstream

1. Run `/update-stack` to pull the changes
2. Replace any custom org avatar rendering with the new component:

   ```vue
   <orgAvatarComponent :org="currentOrganization" :size="40" />
   ```

3. No breaking change — this is a new component, existing code is unaffected

---

## UserAvatarComponent — Gravatar removal (2026-04-09)

Replaced Gravatar-based avatar rendering with a reusable `UserAvatarComponent` that shows an uploaded image or colored initials fallback. The Gravatar plugin has been removed entirely.

### What changed

- `UserAvatarComponent` props reduced to `user` (Object, optional) + `size` (Number, default 32)
- Removed props: `width`, `height`, `radius`, `border`, `color`, `disabled`
- Removed: `src/lib/plugins/gravatar.js` and its unit tests
- Removed: `app.use(plugins.gravatar)` from `main.js`

### Action for downstream

1. Run `/update-stack` to pull the changes
2. Replace old avatar usage:

   ```vue
   <!-- Before -->
   <userAvatarComponent :user="user" :width="'60px'" :height="'60px'" :radius="'50%'" :size="128" />

   <!-- After -->
   <userAvatarComponent :user="user" :size="60" />
   ```

3. Remove any `disabled` prop usage — the component no longer wraps in an `<a>` tag
4. If you imported or referenced the gravatar plugin directly, remove those imports

---

## Per-module project config overrides (2026-04-07)

Standardized the `{module}.{project}.config.js` pattern for per-module project overrides in downstream projects. The config loader already supported this — this note documents the standard and adds the template.

### What changed

- `src/config/defaults/myproject.config.js` — template for global project overrides (already existed, now documented)
- Per-module override files (`src/modules/{name}/config/{module}.{project}.config.js`) are discovered automatically by `generateConfig.js` when `NODE_ENV` is set to the project name

### Load order (lowest → highest priority)

1. Module defaults: `src/modules/*/config/*.development.config.js`
2. Global development defaults: `src/config/defaults/development.config.js`
3. **Per-module project overrides**: `src/modules/*/config/*.{project}.config.js`
4. **Global project overrides**: `src/config/defaults/{project}.config.js`
5. Build-time env vars: `DEVKIT_VUE_*`

### Action for downstream

No breaking change — this is a documentation and template addition only.

To adopt the pattern:

1. Name your per-module override files `{module}.{project}.config.js` inside `src/modules/{module}/config/`
2. Set `NODE_ENV={project}` when running `npm run dev` or building
3. Use per-module files for module-specific overrides (theme, sign, home sections); use the global file for app/api/cookie/header/footer

---

## Billing config rename (2026-04-07)

`billing.config.js` has been renamed to `billing.development.config.js` to align with the `{module}.development.config.js` stack convention.

### Action for downstream

If your downstream project imports or overrides `billing.config.js`, rename it:

- `src/modules/billing/config/billing.config.js` → `src/modules/billing/config/billing.development.config.js`
- Update any `import` statements from `'../config/billing.config'` to `'../config/billing.development.config'`

---

## Module Activation Config (2026-04-05)

Per-module `activated: true/false` config flag. When `activated: false`, the module's routes are not mounted and it's invisible to the app.

### What changed

- New `isModuleActive(moduleName)` helper in `src/lib/helpers/modules.js`
- `src/modules/app/app.router.js` now conditionally includes routes based on activation status
- Core modules (`home`, `auth`, `users`, `app`, `core`) are always active regardless of flag
- New `modules` config block in `development.config.js` with `activated: true` defaults for: `tasks`, `billing`, `organizations`, `admin` (originally also listed `analytics` here — removed 2026-08-03, see below)

### Action for downstream

1. Run `/update-stack` to pull the change
2. No breaking change — all modules default to `activated: true` (backward compatible)
3. To deactivate a module, override in config:
   ```js
   // src/config/defaults/development.config.js
   modules: { tasks: { activated: false } }
   ```
4. Sidenav items from deactivated modules are automatically hidden (routes not registered = no nav entries)
5. If you have custom modules, add them to the `modules` config block with `activated: true`

---

## Vite 8 / Rolldown (2026-03-26)

Vite 8 replaces Rollup with **Rolldown**. `manualChunks` as an object is no longer supported — must be a function.

**Node.js requirement:** Rolldown requires Node.js `^20.19.0` or `>=22.12.0`. Upgrading to Vite 8 will fail on older Node versions (including CI/build images) until they are updated.

**Action for downstream:** If your `vite.config.js` overrides `manualChunks`, convert the object to a function:

```js
// Before (Vite 7)
manualChunks: { 'my-chunk': ['pkg-a', 'pkg-b'] }

// After (Vite 8)
manualChunks(id) {
  if (['pkg-a', 'pkg-b'].some((p) => id.includes(`/${p}/`))) return 'my-chunk';
}
```

---

## PostHog Analytics (2026-03-26)

Client-side analytics, user/org identification, page view tracking, and feature flags via PostHog.

### Configuration

In your global config (e.g. `src/config/defaults/development.config.js`), uncomment:

```js
analytics: {
  posthog: {
    host: 'https://app.posthog.com',
    key: 'ph_your_project_api_key',
  },
}
```

Or use env vars: `DEVKIT_VUE_analytics_posthog_host`, `DEVKIT_VUE_analytics_posthog_key`.

All features are no-op when `key` is empty — safe to deploy without PostHog.

### What's included

| Feature | File | Notes |
|---------|------|-------|
| PostHog plugin | `src/lib/plugins/posthog.js` | Auto-init, conditional on config |
| Analytics helpers | `src/lib/helpers/analytics.js` | `capture()`, `capturePageview()`, `isPosthogReady()` |
| `usePostHog` composable | `src/lib/composables/analytics.usePostHog.js` | Access PostHog instance |
| `useFeatureFlag` composable | `src/lib/composables/analytics.useFeatureFlag.js` | Reactive feature flag ref |
| Page view tracking | `src/modules/app/app.router.js` | `capturePageview()` in `router.afterEach` |
| User identify | `src/modules/auth/stores/auth.store.js` | `posthog.identify()` on signin, `posthog.reset()` on signout |
| Org group | `src/modules/organizations/stores/organizations.store.js` | `posthog.group('company', ...)` on org switch |

### Action for downstream

1. Run `/update-stack` to pull the changes
2. Set config: `analytics.posthog.host` + `analytics.posthog.key`
3. No additional setup needed — identify/group/pageview are automatic

---

## Liquid Glass Sidenav & Layout (2026-03-18)

### Navigation — Glass mode (optional)

New config options in `vuetify.theme.navigation`:

```js
vuetify: {
  theme: {
    navigation: {
      glass: true,   // liquid glass effect (false = opaque, backward compatible)
      inset: true,   // Apple-style floating with margin
    }
  }
}
```

When `glass: true`, the sidenav uses `liquidGlassStyle()` instead of solid background. Content on `/` (home) becomes fullwidth; other routes keep the rail padding.

### `liquidGlassStyle()` — New defaults

| Param | Old default | New default |
|-------|------------|-------------|
| `intensity` | `0.8` | `1` |
| `opacity` | `undefined` | `0.5` |
| `variant` | `'card'` | `'pill'` |

**Action for downstream:** Remove redundant params from existing calls. Add `variant: 'card'` explicitly for non-pill elements (e.g. presentation cards).

### `liquidGlassStyle()` — Removed `glowBorder`

The `glowBorder` parameter and all related CSS/JS have been removed. Remove any `glowBorder: true` or `glowBorder: 'animated'` from existing calls.

### `liquidGlassStyle()` — Dark mode shadow

Dark mode now includes a subtle outer shadow matching the existing light mode behavior.

### Layout — Module views

Content `v-row` after `PageHeader` should use `class="pa-2 mt-0"` to reduce gap between header and cards.

### Layout — PageHeader

Margins changed from `mt-4 mb-2` to `my-1`.

### Global styles — Nav links

`app.vue`: `nav a` color changed from `rgba(var(--v-theme-onPrimary))` to `inherit` to support glass mode.

---

## Organizations & CASL (2026-03-13)

This guide walks downstream Vue projects through migrating from the legacy role-based routing (`meta.roles` / `localStorage.UserRoles`) to the new CASL ability system and the optional organizations module.

---

### Breaking Changes

| Area | What changed |
|------|-------------|
| Route meta | `meta.roles` removed from all routes, replaced by `meta.action` + `meta.subject` |
| Dependencies | New: `@casl/ability` (v6), `@casl/vue` (v2) |
| Router guard | `beforeEach` in `app.router.js` rewritten to use `ability.can()` |
| Navigation | `refreshNav()` in `core.store.js` now filters by CASL abilities instead of roles |
| localStorage | `UserRoles` is still written (backward compat) but **no longer used for routing** |
| Auth store | Imports `updateAbilities` from `src/lib/helpers/ability.js`; calls it on signin, token refresh, and signout |
| New module | `src/modules/organizations/` (store, router, views, components) |
| Signup flow | Optional organization step after registration when `serverConfig.organizations.enabled === true` |

---

### Prerequisites

1. **Update the backend first.** The Node stack must return `abilities` in its signin / token responses and expose the `/organizations` API. See the Node migration guide.
2. Install the new dependencies:

```bash
npm install @casl/ability @casl/vue
```

---

### Step-by-step Migration

#### Step 1: Install CASL

```bash
npm install @casl/ability @casl/vue
```

Verify `package.json` contains:

```json
"@casl/ability": "^6.8.0",
"@casl/vue": "^2.2.6"
```

#### Step 2: Create the ability helper

Create `src/lib/helpers/ability.js`:

```js
import { createMongoAbility } from '@casl/ability';
import { reactive } from 'vue';

export const ability = reactive(createMongoAbility([]));

export const updateAbilities = (rules) => {
  ability.update(rules);
};

export default { ability, updateAbilities };
```

Key points:
- `createMongoAbility([])` starts with an empty rule set (deny-all by default).
- Wrapping with `reactive()` keeps Vue templates reactive when rules change.
- `updateAbilities()` replaces all rules atomically.

#### Step 3: Register the CASL plugin in `main.js`

Add the following to `src/main.js`:

```js
import { abilitiesPlugin } from '@casl/vue';
import { ability } from './lib/helpers/ability';

// In the app.use() chain:
app.use(abilitiesPlugin, ability);
```

This makes `can()` and `cannot()` available in all component templates via `@casl/vue`.

#### Step 4: Update the auth store

In `src/modules/auth/stores/auth.store.js`:

1. Import the helper:

```js
import { updateAbilities } from '../../../lib/helpers/ability';
```

2. In the `signin` action, after setting user data:

```js
if (res.data.abilities) updateAbilities(res.data.abilities);
```

3. In the `token` action, same pattern:

```js
if (res.data.abilities) updateAbilities(res.data.abilities);
```

4. In the `signout` action, clear abilities:

```js
updateAbilities([]);
```

The backend sends abilities as an array of CASL rule objects, e.g.:

```json
[
  { "action": "read", "subject": "Task" },
  { "action": "manage", "subject": "User" }
]
```

#### Step 5: Migrate route definitions

For every module router file, replace `meta.roles` with `meta.action` + `meta.subject`.

##### Complete route mapping

| Module | Route | Old `meta` | New `meta` |
|--------|-------|-----------|-----------|
| **home** | `/` | _(none)_ | _(none)_ -- public, no change |
| **home** | `/changelogs`, `/team`, `/pages/:name` | _(none)_ | _(none)_ -- public, no change |
| **auth** | `/signin`, `/signup`, `/forgot`, `/reset`, `/token` | `display: false` | `display: false` -- public, no change |
| **tasks** | `/tasks` (list) | `roles: ['user']` | _(no action/subject)_ -- public list page |
| **tasks** | `/task` (create) | `roles: ['user']` | `action: 'read', subject: 'Task'` |
| **tasks** | `/tasks/:id` (detail) | `roles: ['user']` | `action: 'read', subject: 'Task'` |
| **users** | `/users` (list) | `roles: ['admin']` | `action: 'manage', subject: 'User'` |
| **users** | `/users/:id` (detail) | `roles: ['admin']` | `action: 'manage', subject: 'User'` |
| **secure** | `/secure` | `roles: ['user']` | `action: 'read', subject: 'Secure'` |
| **organizations** | `/organizations` | _(new)_ | `action: 'read', subject: 'Organization'` |
| **organizations** | `/organizations/create` | _(new)_ | `action: 'create', subject: 'Organization'` |
| **organizations** | `/organizations/:organizationId` | _(new)_ | `action: 'read', subject: 'Organization'` |

Example -- `tasks.router.js`:

```js
// Before
{
  path: '/task',
  name: 'task create',
  component: task,
  meta: {
    display: false,
    roles: ['user'],
  },
},

// After
{
  path: '/task',
  name: 'task create',
  component: task,
  meta: {
    display: false,
    action: 'read', subject: 'Task',
  },
},
```

#### Step 6: Update the router guard

Replace the `beforeEach` guard in `src/modules/app/app.router.js`:

```js
router.beforeEach(async (to) => {
  // Page title
  const pageTitle = to.meta.title || to.name;
  document.title = pageTitle ? `${pageTitle} - ${config.app.title}` : config.app.title;

  // Ability-based guard
  if (to.matched.some((record) => record.meta.action)) {
    const authStore = useAuthStore();
    if (authStore.isLoggedIn) {
      const { ability } = await import('../../lib/helpers/ability.js');
      if (ability && ability.rules && ability.rules.length > 0) {
        if (ability.can(to.meta.action, to.meta.subject)) return true;
        return '/'; // forbidden
      }
      // Fallback: no abilities loaded yet (backend not updated) -- allow if logged in
      return true;
    }
    return '/signin';
  }
});
```

The fallback to `isLoggedIn` provides cross-stack safety: if the backend has not been updated yet and does not send abilities, authenticated users can still navigate.

#### Step 7: Update navigation filtering

Replace `refreshNav()` in `src/modules/core/stores/core.store.js`:

```js
import { ability } from '../../../lib/helpers/ability';

// Inside the store actions:
refreshNav(isLoggedIn) {
  const hasAbilities = ability && ability.rules && ability.rules.length > 0;

  const nav = orderBy(
    pickBy(this.routes, (i) => {
      if (i.meta.display !== false) {
        if (!('action' in i.meta)) return i; // no guard, always show
        if (isLoggedIn) {
          if (hasAbilities) {
            if (ability.can(i.meta.action, i.meta.subject)) return i;
          } else {
            return i; // fallback: show if logged in
          }
        }
      }
      return null;
    }),
    ['meta.action'],
    ['desc'],
  );

  this.nav = nav;
},
```

#### Step 8: Template migration

Update templates that previously relied on `isLoggedIn` or role checks for conditional rendering.

```vue
<!-- Before -->
<v-btn v-if="isLoggedIn">Delete</v-btn>

<!-- After (using @casl/vue helpers in <script setup> or Options API) -->
<v-btn v-if="can('delete', subject('Task', task))">Delete</v-btn>
```

In Options API components, `can()` is available automatically through the `@casl/vue` plugin registered in `main.js`. You can use it directly in templates:

```vue
<template>
  <v-btn v-if="$can('delete', 'Task')">Delete Task</v-btn>
  <v-btn v-if="$can('manage', 'User')">Manage Users</v-btn>
</template>
```

For instance-level checks (e.g. "can this user update *this specific* task?"), use `subject()`:

```vue
<script>
import { subject } from '@casl/ability';
export default {
  methods: {
    canUpdate(task) {
      return this.$can('update', subject('Task', task));
    },
  },
};
</script>
```

#### Step 9: Add the organizations module

Copy the entire `src/modules/organizations/` directory from the stack. The module includes:

```text
src/modules/organizations/
  router/organizations.router.js       # Routes: /organizations, /organizations/create, /organizations/:id
  stores/organizations.store.js        # Pinia store: CRUD + switchOrganization + members
  views/organizations.view.vue         # List view
  views/organizations.create.view.vue  # Create view
  views/organization.view.vue          # Detail/edit view (with delete confirmation)
  components/organizations.switcher.component.vue  # Org switcher dropdown (for nav bar)
  components/organizations.members.component.vue   # Members list + invite
  components/organizations.invite.component.vue    # Invite form
  tests/organizations.store.spec.js    # Store unit tests
```

**Register the module router** in `app.router.js`:

```js
import organizations from '../organizations/router/organizations.router';

const routes = [].concat(home, auth, users, secure, tasks, organizations);
```

**Add the organization switcher** to your navigation/header component:

```vue
<script>
import OrganizationsSwitcherComponent from '../../organizations/components/organizations.switcher.component.vue';
</script>

<template>
  <OrganizationsSwitcherComponent />
</template>
```

The switcher auto-hides when organizations are disabled or the user belongs to only one organization. When the user switches organizations, the store calls `POST /organizations/:id/switch`, receives a new JWT with updated abilities, and calls `updateAbilities()`.

#### Step 10: Update the signup flow

The signup view (`src/modules/auth/local/views/signup.view.vue`) now supports a multi-step flow:

1. **Form step** -- standard email/password registration.
2. **Organization welcome** -- shown when the backend auto-created or auto-joined an organization (the response contains `result.organization`).
3. **Organization setup** -- shown when `result.organizationSetupRequired === true`; renders the `AuthOrganizationSetupComponent` which lets the user name their new org.

Add the `AuthOrganizationSetupComponent`:

```text
src/modules/auth/local/components/organizationSetup.component.vue
```

In the signup `validate()` method, handle the organization flow:

```js
const result = await authStore.signup({ email, password, firstName, lastName });

if (this.serverConfig?.organizations?.enabled) {
  if (result.organization) {
    // auto-created or auto-joined
    this.signupStep = 'organizationWelcome';
  } else if (result.organizationSetupRequired) {
    // manual creation needed
    this.signupStep = 'organizationSetup';
  } else {
    this.$router.push(this.config.sign.route);
  }
} else {
  this.$router.push(this.config.sign.route);
}
```

#### Step 11: Axios 403 handling (optional)

If your backend returns 403 when abilities are stale, you can add an interceptor in `src/lib/services/axios.js` to re-fetch abilities:

```js
let isRefreshingAbilities = false;

instance.interceptors.response.use(
  (response) => response,
  async (err) => {
    if (err?.response?.status === 403 && !isRefreshingAbilities) {
      isRefreshingAbilities = true;
      try {
        const authStore = useAuthStore();
        await authStore.token(); // re-fetches user + abilities
      } finally {
        isRefreshingAbilities = false;
      }
    }
    throw err;
  },
);
```

The `isRefreshingAbilities` flag prevents infinite loops when the token endpoint itself returns 403.

---

### Conditional Organizations (B2C Mode)

When `serverConfig.organizations.enabled === false` (or the backend does not expose organizations at all):

| Behavior | Effect |
|----------|--------|
| Organization routes | Still registered but guarded by `action: 'read', subject: 'Organization'` -- the backend will not grant this ability, so routes are inaccessible |
| Org switcher | Auto-hidden (`isVisible` returns false when no orgs or feature disabled) |
| Signup | No organization step -- proceeds directly to the app |
| Abilities | Still function normally -- the backend sends ability rules scoped to the user without an org context |
| Navigation | Org link will not appear because `ability.can('read', 'Organization')` returns false |

No code changes are needed to disable organizations. It is entirely controlled by the backend configuration.

---

### Testing Checklist

- [ ] All routes guarded by `ability.can()` -- verify in `app.router.js` `beforeEach`
- [ ] Fallback works when backend does not send abilities (logged-in users can still navigate)
- [ ] Public routes (`/`, `/signin`, `/signup`, `/forgot`, `/changelogs`, etc.) accessible without auth
- [ ] Navigation updates on login/logout (`refreshNav` called with correct `isLoggedIn`)
- [ ] 403 triggers ability refresh (if interceptor added) without infinite loop
- [ ] Org switcher visible only when enabled and user has multiple orgs
- [ ] Org switcher calls `switchOrganization` and updates abilities
- [ ] Signup org step shown only when `serverConfig.organizations.enabled === true`
- [ ] `AuthOrganizationSetupComponent` emits `created` and transitions to welcome step
- [ ] `updateAbilities([])` clears all permissions on signout
- [ ] Admin-only routes (`/users`) require `manage` + `User` ability

---

## Header "float" scroll mode (2026-03-08)

New header scroll mode: the navbar shrinks to a floating pill on scroll.

To activate, set in `src/modules/app/config/app.development.config.js` → `vuetify.theme.header`:

```js
scrollBehavior: 'float',
colorMode: null,
```

The development defaults now ship with `'float'` enabled. To restore the previous behavior, set:

```js
scrollBehavior: 'hide',
colorMode: 'light',
opacity: undefined,
```

---

## Config file naming convention (2026-03-13)

All config files now follow the `module.env.kind.js` naming convention consistently.

### What changed

- **Global defaults renamed**: `config.{env}.js` → `{env}.config.js` (e.g. `development.config.js`)
- **Module defaults renamed**: `config.{module}.js` → `{module}.development.config.js` (e.g. `auth.development.config.js`)
- **Generator updated**: `scripts/generateConfig.js` matches `*.development.config.js` for module defaults
- **Template renamed**: `src/config/defaults/myproject.config.js`

### Naming convention

| File type | Pattern | Example |
|-----------|---------|---------|
| Global default | `{env}.config.js` | `development.config.js` |
| Global override | `{env}.config.js` | `production.config.js` |
| Module default | `{module}.development.config.js` | `app.development.config.js` |
| Module env override | `{module}.{env}.config.js` | `app.test.config.js` |
| Downstream project | `{project}.config.js` | `myproject.config.js` |

### Placement strategy: semantic ownership

Config belongs to the module that **semantically owns** the data, even if other modules read it. Global keeps only pure infrastructure (app metadata, api, port, cookie, analytics). This enables autonomous, pluggable modules.

| Key | Owner | Why |
|-----|-------|-----|
| `vuetify`, `header`, `footer`, `pages` | `app` | App module owns the UI framework and layout |
| `sign`, `oAuth` | `auth` | Auth defines how users authenticate |
| `whitelists` | `users` | Users defines its own field visibility |
| `organizations` | `organizations` | Orgs defines its own settings |
| home sections | `home` | Home defines its own page content |
| `app`, `port`, `api`, `cookie`, `analytics` | global | Pure infrastructure, no module owns them |

### File layout

```text
src/config/defaults/
  development.config.js          ← infra only (app, port, api, cookie, analytics)
  production.config.js           ← production overrides (standalone)
  test.config.js                 ← test overrides (standalone)
  myproject.config.js            ← template for downstream projects

src/modules/app/config/
  app.development.config.js      ← vuetify, header, footer, pages

src/modules/auth/config/
  auth.development.config.js     ← sign, oAuth

src/modules/users/config/
  users.development.config.js    ← whitelists

src/modules/home/config/
  home.development.config.js     ← home sections (hero, features, gallery, etc.)

src/modules/organizations/config/
  organizations.development.config.js  ← organizations settings
```

### Merge order (priority ascending)

1. Module defaults — `src/modules/*/config/*.development.config.js`
2. Global defaults — `src/config/defaults/development.config.js`
3. Global env overrides — `src/config/defaults/${NODE_ENV}.config.js` (if NODE_ENV ≠ development)
4. `DEVKIT_VUE_*` environment variables

### Custom environments

Create `NODE_ENV=staging` by adding:
- `src/config/defaults/staging.config.js` (global overrides)

### Downstream project config files

Files must be named `{projectname}.config.js`. A template is provided at `src/config/defaults/myproject.config.js`.

### Steps for downstream projects

1. Rename global config files: `config.{env}.js` → `{env}.config.js`
2. Rename module config files: `config.{module}.js` → `{module}.development.config.js`
3. Rename project config files: `config.{project}.js` → `{project}.config.js`
4. Run `npm run dev` to verify the generated `src/config/index.js` is correct.

---

## Configuration split by module (2026-03-07)

The monolithic `src/config/defaults/development.js` has been split into per-module config files.

See "Config file naming convention (2026-03-13)" above for the current naming standard.

Additional changes from this migration:
- **Typo fixes**: `sucessColor` → `successColor` (app config), `Ressources` → `Resources` (home config) — a backward-compatible fallback is provided in `axios.js`
- **Env var prefix**: `WAOS_VUE_*` → `DEVKIT_VUE_*`
8. Run `npm run lint && npm run test:unit && npm run build` to confirm everything works.
