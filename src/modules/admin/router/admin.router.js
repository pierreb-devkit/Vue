/**
 * Module dependencies.
 */
// Loaded on first visit
const adminLayout = () => import('../views/admin.layout.vue');
const adminOverview = () => import('../views/admin.overview.view.vue');
const adminUsers = () => import('../views/admin.users.view.vue');
const adminOrganizations = () => import('../views/admin.organizations.view.vue');
const adminReadiness = () => import('../views/admin.readiness.view.vue');
const adminActivity = () => import('../views/admin.activity.view.vue');
const adminUser = () => import('../views/admin.user.view.vue');
const organizationLayout = () => import('../../organizations/components/organization.detail.component.vue');
const organizationGeneralTab = () => import('../../organizations/components/organization.general.tab.vue');

/**
 * Router configuration.
 *
 * The admin module exports a **parent route** (`/admin`) whose component
 * is the admin layout (page header + tab bar + `<router-view>`). Each
 * built-in section (Overview, Users, Organizations, Readiness, Activity) is a
 * routed child so that the tab bar and the downstream-contributed extras
 * (`config.admin.tabs`) live in one flat navigation row.
 *
 * Detail views (`users/:id`, `organizations/:organizationId`) are also
 * children of the same parent — they deep-link inside the layout.
 *
 * Downstream modules that contribute an "admin tab" must register their
 * routes via the `injectModuleChildren` helper in `@/lib/helpers/router`
 * with **relative** paths (e.g. `'knowledge'`, not `'/admin/knowledge'`).
 *
 * C3 note: Admin Organization reuses the shared `organizationLayout` +
 * `organizationGeneralTab` components. The layout receives `backRoute="/admin"`
 * via route props so the delete action redirects back to the admin section.
 */
export default [
  {
    path: '/admin',
    name: 'Admin',
    component: adminLayout,
    meta: {
      icon: 'fa-solid fa-user-tie',
      order: 20, // sidenav sort order within bottom section (lower = first)
      position: 'bottom',
      action: 'manage', subject: 'UserAdmin',
    },
    children: [
      {
        path: '',
        redirect: { name: 'Admin Overview' },
      },
      {
        path: 'overview',
        name: 'Admin Overview',
        component: adminOverview,
        meta: {
          action: 'manage', subject: 'UserAdmin',
        },
      },
      {
        path: 'users',
        name: 'Admin Users',
        component: adminUsers,
        meta: {
          action: 'manage', subject: 'UserAdmin',
        },
      },
      {
        path: 'users/:id',
        name: 'Admin User',
        component: adminUser,
        meta: {
          display: false,
          action: 'manage', subject: 'UserAdmin',
        },
      },
      {
        path: 'organizations',
        name: 'Admin Organizations',
        component: adminOrganizations,
        meta: {
          action: 'manage', subject: 'UserAdmin',
        },
      },
      {
        path: 'organizations/:organizationId',
        name: 'Admin Organization',
        component: organizationLayout,
        props: { backRoute: '/admin' },
        meta: {
          display: false,
          action: 'manage', subject: 'UserAdmin',
        },
        // Default child: reuses the shared general-tab so admin org detail
        // renders the same sections (Details, Roles, Members, Pending).
        children: [
          {
            path: '',
            name: 'Admin Organization General',
            component: organizationGeneralTab,
            /**
             * Maps route params to props for the admin organization general tab.
             * @param {import('vue-router').RouteLocationNormalizedLoaded} route
             * @returns {{ organizationId: string | string[] }}
             */
            props: (route) => ({
              organizationId: route.params.organizationId,
            }),
            meta: {
              display: false,
              action: 'manage', subject: 'UserAdmin',
            },
          },
        ],
      },
      {
        path: 'readiness',
        name: 'Admin Readiness',
        component: adminReadiness,
        meta: {
          action: 'manage', subject: 'UserAdmin',
        },
      },
      {
        path: 'activity',
        name: 'Admin Activity',
        component: adminActivity,
        meta: {
          action: 'manage', subject: 'UserAdmin',
        },
      },
    ],
  },
];

/**
 * Exports.
 */
