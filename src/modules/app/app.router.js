/**
 * Module dependencies.
 */
import { createRouter, createWebHistory, isNavigationFailure, NavigationFailureType } from 'vue-router';
import { useAuthStore } from '../auth/stores/auth.store';
import { isSafeRedirect } from '../auth/lib/postAuthRedirect';
import { ability } from '../../lib/helpers/ability';
import { capturePageview } from '../../lib/helpers/analytics';
import { isModuleActive, warnUnknownModuleKeys } from '../../lib/helpers/modules';
import { injectModuleChildren } from '../../lib/helpers/router';
import config from '../../lib/services/config';
import { createLogger } from '../../lib/helpers/logger';

const logger = createLogger('router');

// Vite reports a page file it could not load through this event, with the error the router then gets.
const missingFileErrors = new WeakSet();
window.addEventListener('vite:preloadError', (event) => missingFileErrors.add(event.payload));

import home from '../home/router/home.router';
import auth from '../auth/router/auth.router';
import organizations, { ORG_PARENT_PATH, organizationsAccountRoutes } from '../organizations/router/organizations.router';
import admin from '../admin/router/admin.router';
import users, { ACCOUNT_PARENT_PATH } from '../users/router/users.router';
import tasks from '../tasks/router/tasks.router';
import billing, { organizationRoutes as billingOrganizationRoutes } from '../billing/router/billing.router';
import legal from '../legal/router/legal.router';
import docs from '../docs/router/docs.router';
import { invitationsAdminRoutes, invitationsAccountRoutes } from '../invitations/router/invitations.router';

/**
 * Downstream route registries — mutated by `registerDownstreamRoutes` before
 * the router is instantiated. Module-load order guarantees downstream code
 * (imported before this file's composition runs) populates these arrays first.
 *
 * @type {Array}
 */
const _downstreamCoreModules = [];
const _downstreamAdminChildModules = [];
const _downstreamAccountChildModules = [];
const _downstreamOptionalModules = [];

/**
 * Register downstream-specific route extensions.
 *
 * Call this from your downstream entry `src/modules/<project>/<project>.app.js`
 * (eager-imported by `main.js` BEFORE the router is instantiated).  Calling it mutates the internal registry
 * arrays in place; the router composition picks up the additions automatically.
 *
 * @param {object}   [options={}]
 * @param {Array}    [options.coreModules]          Routes spread into `coreRoutes` (always mounted, no activation gate).
 * @param {Array}    [options.adminChildModules]    Added to `adminChildModules` (injected under `/admin`).
 * @param {Array}    [options.accountChildModules]  Added to `accountChildModules` (injected under `/users`).
 * @param {Array}    [options.optionalModules]      Added to `optionalModules` (gated by `isModuleActive`).
 * @returns {void}
 */
export function registerDownstreamRoutes(options = {}) {
  if (options.coreModules) _downstreamCoreModules.push(...options.coreModules);
  if (options.adminChildModules) _downstreamAdminChildModules.push(...options.adminChildModules);
  if (options.accountChildModules) _downstreamAccountChildModules.push(...options.accountChildModules);
  if (options.optionalModules) _downstreamOptionalModules.push(...options.optionalModules);
}

/**
 * Router configuration.
 *
 * Route composition is deferred inside `getRouter()` so that
 * `registerDownstreamRoutes` calls made during module initialisation (before
 * `getRouter` is invoked from `main.js`) are always visible to the composition.
 */
const getRouter = () => {
  // Core modules — always mounted
  const coreRoutes = [].concat(home, auth, users, ..._downstreamCoreModules);

  // Dev-only: home switched off but no downstream registered a `/` route.
  if (import.meta.env?.DEV && config?.home?.routes?.home?.activated === false
    && !coreRoutes.some((r) => r?.path === '/')) {
    logger.warn('home.routes.home.activated is false but no "/" route was registered via registerDownstreamRoutes().');
  }

  /**
   * Admin child modules — routes injected as children of the `/admin` parent
   * route via `injectModuleChildren`. Downstream projects should register any
   * module that contributes an admin tab here (see MIGRATIONS.md).
   *
   * Each module's router file should export routes with **relative** paths
   * (e.g. `'my-tab'` rather than `'/admin/my-tab'`) so they resolve under
   * the `/admin/` parent.
   *
   * @example
   *   import myTabRoutes from '../my-tab/router/my-tab.router';
   *   const adminChildModules = [
   *     { name: 'my-tab', routes: myTabRoutes },
   *   ];
   */
  const adminChildModules = [
    { name: 'invitations', routes: invitationsAdminRoutes },
    ..._downstreamAdminChildModules,
  ];
  injectModuleChildren(admin, adminChildModules, isModuleActive, '/admin');

  /**
   * Account child modules — routes injected as children of the `/users` parent
   * route (the account surface) via `injectModuleChildren`, gated by
   * `isModuleActive`. Net-new seam (mirrors the org-settings injection): the
   * standalone `invitations` module contributes its "Referrals" tab here so the
   * account layout renders `/users/invitations` inline. The matching tab
   * descriptor lives in `config.users.extraTabs` (merged by `user.view.vue`).
   *
   * Each module's router exports routes with **relative** paths (e.g.
   * `'invitations'`) so they resolve under the `/users` parent.
   */
  const accountChildModules = [
    { name: 'organizations', routes: organizationsAccountRoutes },
    { name: 'invitations', routes: invitationsAccountRoutes },
    ..._downstreamAccountChildModules,
  ];
  injectModuleChildren(users, accountChildModules, isModuleActive, ACCOUNT_PARENT_PATH);

  /**
   * Organization-settings child modules — routes injected as children of the
   * `/users/organizations/:organizationId` parent route via `injectModuleChildren`.
   * Base devkit ships this empty; PR (c) and downstream projects populate it
   * (e.g. a billing-settings tab rendered inside the org detail layout).
   *
   * Each module's router file should export routes with **relative** paths
   * (e.g. `'billing'` rather than `'/users/organizations/:organizationId/billing'`)
   * so they resolve under the org parent.
   */
  const organizationChildModules = [
    { name: 'billing', routes: billingOrganizationRoutes },
  ];
  injectModuleChildren(organizations, organizationChildModules, isModuleActive, ORG_PARENT_PATH);

  // Optional modules — mounted only when activated
  const optionalModules = [
    { name: 'organizations', routes: organizations },
    { name: 'admin', routes: admin },
    { name: 'tasks', routes: tasks },
    { name: 'billing', routes: billing },
    { name: 'legal', routes: legal },
    { name: 'docs', routes: docs },
    ..._downstreamOptionalModules,
  ];

  /**
   * @desc Lazily collect every name isModuleActive is ever called with across
   * this composition — optionalModules PLUS the admin/account/organization
   * child-module registries (e.g. `invitations` is only gated via
   * adminChildModules/accountChildModules, never optionalModules). Built on
   * demand so the map/spread work only happens on warnUnknownModuleKeys's
   * single (dev-mode, once-per-load) call, never on a no-op call after.
   * @returns {string[]} Registered module names for this composition.
   */
  const registeredModuleNames = () => [
    ...optionalModules.map((mod) => mod.name),
    ...adminChildModules.map((mod) => mod.name),
    ...accountChildModules.map((mod) => mod.name),
    ...organizationChildModules.map((mod) => mod.name),
  ];

  const routes = optionalModules.reduce(
    (acc, mod) => (isModuleActive(mod.name) ? acc.concat(mod.routes) : acc),
    coreRoutes,
  );

  /**
   * @desc Lazily collect the `name` of every route this composition actually
   * mounts — the exact same array `useCoreStore.refreshNav` consults (set via
   * `coreStore.init(router.options.routes)` in `main.js`), so the dev-mode
   * unknown-key check can recognize a `config.modules.<RouteName>.display`
   * nav-hide override without mistaking it for an unregistered module.
   * @returns {string[]} Mounted route names for this composition.
   */
  const registeredRouteNames = () => routes.map((route) => route.name).filter(Boolean);

  warnUnknownModuleKeys(registeredModuleNames, registeredRouteNames);

  const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
  });
  // Routes that don't require an organization
  const orgExemptPrefixes = ['/users', '/admin'];
  const orgExemptExact = ['/signin', '/signup', '/forgot', '/reset', '/token', '/verify-email', '/organization-required', '/pricing'];
  // Config-provided additions to the exact-match list above (config.app.orgExemptRoutes,
  // default []) — lets a downstream project exempt an extra public route without
  // editing this stack file. Same matching semantics: exact path or `path + '/'` prefix.
  // Sanitized: a non-array value would crash `.some` below, and an empty-string entry
  // would make `'' + '/' === '/'` match every path, silently disabling the org guard.
  // Trailing slashes are stripped BEFORE validating, so `'//'` normalizes to `''` and is
  // rejected (not `'/'`, which would exempt the home page).
  const orgExemptConfigured = (Array.isArray(config.app.orgExemptRoutes) ? config.app.orgExemptRoutes : [])
    .filter((p) => typeof p === 'string')
    .map((p) => p.replace(/\/+$/, ''))
    .filter((p) => p.startsWith('/') && p.length > 1);

  // First of the guards: the next ones can wait for the API
  let lastAsked;
  router.beforeEach((to) => {
    lastAsked = to;
  });
  // A link to the page on screen runs no guard
  router.afterEach((to, from, failure) => {
    if (isNavigationFailure(failure, NavigationFailureType.duplicated)) lastAsked = to;
  });

  /**
   * Handle global navigation checks (title, auth, org requirement, CASL access).
   * @param {import('vue-router').RouteLocationNormalized} to Target route.
   * @returns {Promise<boolean|string|void>} Navigation resolution.
   */
  router.beforeEach(async (to) => {
    // meta
    const pageTitle = to.meta.title || to.name;
    document.title = pageTitle ? `${pageTitle} - ${config.app.title}` : config.app.title;

    const authStore = useAuthStore();

    // Ensure server config and user are loaded (needed for org-required check)
    try {
      if (authStore.isLoggedIn && authStore.serverConfig === null) {
        await authStore.fetchServerConfig();
      }
      if (authStore.isLoggedIn && !authStore.user) {
        await authStore.refreshAbilities();
      }
    } catch (err) {
      logger.error('Router guard: failed to load server config or abilities, proceeding anyway', err);
    }

    // A user was signed out in this tab: load the page for real, so every store and
    // every request still in flight goes away before someone else signs in. Not done at
    // sign-out itself: an expired session must not wipe what the user was typing.
    // replaceState + reload, because assign() to a URL that differs only by its hash
    // does not load the page. The promise never settles: the page is going away.
    if (authStore.reloadOnNextNavigation) {
      window.history.replaceState(null, '', router.resolve(to.fullPath).href);
      window.location.reload();
      return new Promise(() => {});
    }

    // Redirect authenticated users away from auth pages (signin, signup, etc.)
    const authPages = ['/signin', '/signup', '/forgot', '/reset', '/token'];
    if (authStore.isLoggedIn && authPages.some((p) => to.path === p || to.path.startsWith(`${p}/`))) {
      if (authStore.serverConfig?.organizations?.enabled && isModuleActive('organizations') && !authStore.user?.currentOrganization) {
        return '/organization-required';
      }
      return config.sign.route;
    }

    /**
     * @desc Redirect target for a route that requires login. Carries
     * `?redirect=<to.fullPath>` back to the originally-requested page so the
     * sign-in view can restore it after auth (see postAuthRedirect.js) — but
     * only when that target is safe (`isSafeRedirect`) and worth restoring:
     * not the home page, and not an auth page itself (bouncing back to
     * sign-in would just loop). Otherwise the bare page, same as before.
     * @returns {string|{ path: string, query: Object }}
     */
    const signinRedirectTarget = () => (
      isSafeRedirect(to.fullPath)
        && to.path !== '/'
        && !authPages.some((p) => to.path === p || to.path.startsWith(`${p}/`))
        ? { path: '/signin', query: { redirect: to.fullPath } }
        : '/signin'
    );

    // Organization membership required: if orgs enabled, user logged in, no org, and not on an exempt page → block
    if (
      authStore.isLoggedIn
      && authStore.serverConfig?.organizations?.enabled
      && isModuleActive('organizations')
      && !authStore.user?.currentOrganization
      && !orgExemptPrefixes.some((p) => to.path === p || to.path.startsWith(`${p}/`))
      && !orgExemptExact.some((p) => to.path === p || to.path.startsWith(p + '/'))
      && !orgExemptConfigured.some((p) => to.path === p || to.path.startsWith(p + '/'))
    ) {
      return '/organization-required';
    }

    // Auth-only routes (no CASL check, just require login)
    if (to.matched.some((record) => record.meta.requiresAuth && !record.meta.action)) {
      if (!authStore.isLoggedIn) return signinRedirectTarget();
    }

    // billing plan gate
    if (to.meta.requiredPlan) {
      const { useBillingStore } = await import('../billing/stores/billing.store');
      const billingStore = useBillingStore();
      if (!billingStore.subscription) {
        try {
          await billingStore.fetchSubscription();
        } catch {
          // best-effort — if fetch fails, allow navigation to avoid blocking paid users
        }
      }
      // If subscription is unknown (e.g. API failure), skip the gate to avoid blocking paid users
      if (billingStore.subscription) {
        const planRanks = { free: 0, starter: 1, pro: 2 };
        const currentPlan = billingStore.subscription.plan || 'free';
        const currentRank = planRanks[currentPlan] ?? 0;
        const requiredRank = planRanks[to.meta.requiredPlan] ?? 0;
        if (currentRank < requiredRank) return '/pricing';
      }
    }

    // secu
    if (to.matched.some((record) => record.meta.action)) {
      if (authStore.isLoggedIn) {
        // If abilities not loaded yet, fetch them before checking
        if (!ability || !ability.rules || ability.rules.length === 0) {
          try {
            await authStore.refreshAbilities();
          } catch (err) {
            logger.error('Router guard: failed to refresh abilities, proceeding anyway', err);
          }
        }
        if (ability && ability.rules && ability.rules.length > 0) {
          if (ability.can(to.meta.action, to.meta.subject)) return true;
          return '/'; // forbidden — redirect home
        }
        // Fallback: abilities still empty after refresh, deny access
        return '/';
      }
      return signinRedirectTarget();
    }
  });

  // Block direct URL access to disabled modules
  const disabledModulePaths = optionalModules
    .filter((mod) => !isModuleActive(mod.name))
    .flatMap((mod) => mod.routes.map((r) => r.path.split('/:')[0]));

  // Paths exempt from the disabled-module guard (e.g. org-required must remain reachable regardless)
  const disabledModuleExempt = ['/organization-required'];

  /**
   * Redirect navigation attempts to disabled module paths back to home.
   * @param {import('vue-router').RouteLocationNormalized} to - Target route.
   * @returns {{ path: string } | undefined} Redirect to / when path is disabled, otherwise undefined.
   */
  router.beforeEach((to) => {
    if (disabledModuleExempt.includes(to.path)) return;
    const isDisabled = disabledModulePaths.some((p) => to.path === p || to.path.startsWith(p + '/'));
    if (isDisabled) return { path: '/' };
  });

  /**
   * A tab opened before a release asks for page files that no longer exist: load the page
   * for real, with the new files. Not on the first page of a load, or a file that stays
   * missing would reload forever. Not either when the person has gone to another page meanwhile.
   */
  router.onError((err, to, from) => {
    if (missingFileErrors.has(err) && from.matched.length > 0 && to === lastAsked) window.location.assign(router.resolve(to.fullPath).href);
  });

  // Automatic page-view tracking
  router.afterEach((to) => {
    capturePageview(to);
  });

  return router;
};

/**
 * Exports.
 */
export default getRouter;
