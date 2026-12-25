/**
 * Module dependencies.
 */
// Loaded on first visit
const organizationRequired = () => import('../views/organizations.required.view.vue');
const organizationCreate = () => import('../views/organization.create.view.vue');
const organizationLayout = () => import('../components/organization.detail.component.vue');
const organizationGeneralTab = () => import('../components/organization.general.tab.vue');

/**
 * Parent route path for the organization detail page.
 * Used as the injection point for downstream child modules (e.g. billing
 * settings tab) via `injectModuleChildren`. Exported as a constant so
 * app.router.js and tests share a single source of truth — no silent drift.
 */
export const ORG_PARENT_PATH = '/users/organizations/:organizationId';

/**
 * Account-surface child route — the user's organizations list, injected by
 * `app.router.js` under the `/users` parent via `injectModuleChildren`, gated by
 * `isModuleActive('organizations')`. Relative path so it resolves under `/users`.
 * The matching tab descriptor lives in `config.users.tabs` (`module: 'organizations'`).
 * @type {Array<object>}
 */
export const organizationsAccountRoutes = [
  {
    path: 'organizations',
    name: 'Account Organizations',
    component: () => import('../views/organizations.account.view.vue'),
    meta: {
      display: false,
      requiresAuth: true,
    },
  },
];

/**
 * Router configuration.
 */
export default [
  {
    path: '/organization-required',
    name: 'Organization Required',
    component: organizationRequired,
    meta: {
      display: false,
      requiresAuth: true,
      // Consumed by core.header.component.vue's showOnOrgRequired computed —
      // lets core force-show the header on this page without hardcoding the
      // route path (core must not know module route literals).
      orgGate: true,
    },
  },
  {
    path: '/users/organizations/create',
    name: 'Account Organization Create',
    component: organizationCreate,
    meta: {
      display: false,
      action: 'create',
      subject: 'Organization',
    },
  },
  {
    path: ORG_PARENT_PATH,
    name: 'Account Organization',
    component: organizationLayout,
    meta: {
      display: false,
      action: 'read',
      subject: 'Organization',
    },
    // Default child: native org-settings sections (Details, Roles, Members,
    // Pending Requests). Downstream child modules (e.g. billing)
    // are injected via organizationChildModules in app.router.js.
    children: [
      {
        // Redirect bare /users/organizations/:id → :id/general so SurfaceTabBar
        // descriptors with `route: 'general'` resolve correctly.
        path: '',
        redirect: { name: 'Account Organization General' },
      },
      {
        path: 'general',
        name: 'Account Organization General',
        component: organizationGeneralTab,
        props: (route) => ({ organizationId: route.params.organizationId }),
        meta: {
          display: false,
          action: 'read',
          subject: 'Organization',
        },
      },
    ],
  },
];

/**
 * Exports.
 */
