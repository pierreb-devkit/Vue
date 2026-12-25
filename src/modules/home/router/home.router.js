/**
 * Module dependencies.
 */
import config from '@/config';
import home from '../views/home.view.vue';
import notFound from '../views/home.notfound.view.vue';

// Loaded on first visit
const pages = () => import('../views/home.pages.view.vue');
const team = () => import('../views/home.team.view.vue');

/**
 * `home` is a core module (always mounted), but `/team` and `/pages/:name`
 * are optional stack routes a downstream project may not use — the only way
 * to remove them used to be patching the instantiated router at runtime
 * (`removeRoute` after creation), which is fragile across stack updates.
 *
 * Each switches off independently via `config.home.routes.{team,pages}.activated`
 * (both default `true` — unset behaves exactly like today). When off, the
 * route is not registered at all, so it falls through to the `NotFound`
 * catch-all like any other unknown path — no extra redirect logic needed.
 *
 * `/` itself switches off via `config.home.routes.home.activated` (default
 * `true`) so a downstream can serve its own home page: register a `/` route
 * through `registerDownstreamRoutes({ coreModules })` from its `*.app.js`
 * entry (see MIGRATIONS.md).
 */
const homeActivated = config?.home?.routes?.home?.activated !== false;
const teamActivated = config?.home?.routes?.team?.activated !== false;
const pagesActivated = config?.home?.routes?.pages?.activated !== false;

/**
 * Router configuration.
 */
export default [
  homeActivated && {
    path: '/',
    name: 'Home', // todo: get from config
    component: home,
    meta: {
      icon: 'fa-solid fa-house',
      order: 10, // sidenav sort order (lower = first)
      footer: true, // display footer
    },
  },
  teamActivated && {
    path: '/team',
    name: 'Team',
    component: team,
    meta: {
      display: false, // hide from drawer any time
      title: 'Team',
      footer: true, // display footer
    },
  },
  pagesActivated && {
    path: '/pages/:name',
    name: 'Pages',
    component: pages,
    meta: {
      display: false, // hide from drawer any time
      data: 'getPages', // array of {title: ..., markdown: ...}
      footer: true, // display footer
    },
  },
  {
    path: '/:catchAll(.*)',
    name: 'NotFound',
    component: notFound,
    meta: {
      display: false, // hide from drawer any time
      title: 'Page Not Found',
    },
  },
].filter(Boolean);

/**
 * Exports.
 */
