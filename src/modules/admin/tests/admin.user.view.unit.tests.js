import { describe, it, expect, vi, afterEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { shallowMount, flushPromises } from '@vue/test-utils';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { createRouter, createMemoryHistory } from 'vue-router';
import axios from '../../../lib/services/axios';
import { useAdminStore } from '../stores/admin.store';
import AdminUserView from '../views/admin.user.view.vue';

// Mock axios
vi.mock('../../../lib/services/axios', () => ({
  default: { get: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

// Mock config helper
vi.mock('../../../lib/services/config', () => ({
  apiBase: () => 'http://localhost:3000/api',
  default: {
    api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api' },
    cookie: { prefix: 'devkit' },
    vuetify: { theme: { flat: true, rounded: 'rounded-lg' } },
  },
}));

const vuetifyStubs = {
  'v-container': { template: '<div><slot /></div>' },
  'v-row': { template: '<div><slot /></div>' },
  'v-col': { template: '<div><slot /></div>' },
  'v-card': { template: '<div><slot /></div>' },
  'v-btn': { template: '<button><slot /></button>' },
  'v-icon': { template: '<i />' },
  PageHeader: true,
  accountUserProfileComponent: true,
  coreConfirmDialog: true,
};

/**
 * Shallow-mount AdminUserView with a fresh Pinia instance and standard stubs.
 * Pre-seeds the admin store's user record when `initialUser` is provided so the
 * `user` watcher fires on mount (triggering breadcrumb publishing).
 * @param {string} [routeId='u1'] - The `:id` param to expose via mocked `$route`.
 * @param {object|null} [initialUser=null] - Optional user record to pre-seed in the store.
 * @returns {import('@vue/test-utils').VueWrapper} Shallow-mounted wrapper.
 */
const mountView = (routeId = 'u1', initialUser = null) => {
  setActivePinia(createPinia());
  const store = useAdminStore();
  // pre-seed the store user when the test wants the breadcrumb to fire on mount
  if (initialUser) store.user = initialUser;
  store.resetUser = vi.fn();
  store.getUser = vi.fn().mockResolvedValue();
  store.updateUser = vi.fn().mockResolvedValue();
  store.deleteUser = vi.fn().mockResolvedValue();
  return shallowMount(AdminUserView, {
    global: {
      mocks: {
        $route: { params: { id: routeId } },
        $router: { push: vi.fn() },
        config: { vuetify: { theme: { flat: true, rounded: 'rounded-lg' } } },
      },
      stubs: vuetifyStubs,
    },
  });
};

describe('admin.user.view — template chrome', () => {
  it('wraps its template in <v-container fluid> + <v-row class="pa-2 mt-0"> + <v-col cols="12">', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const sfc = readFileSync(resolve(here, '../views/admin.user.view.vue'), 'utf8');
    const tmpl = sfc.split('<script>')[0];
    expect(tmpl).toMatch(/<v-container\s+fluid/);
    expect(tmpl).toMatch(/<v-row[^>]*class="[^"]*pa-2\s+mt-0/);
    expect(tmpl).toMatch(/<v-col\s+cols="12"/);
  });

  it('does NOT render its own <PageHeader> (admin layout supplies breadcrumb)', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const sfc = readFileSync(resolve(here, '../views/admin.user.view.vue'), 'utf8');
    const tmpl = sfc.split('<script>')[0];
    expect(tmpl).not.toMatch(/<PageHeader/);
  });

  it('uses coreConfirmDialog (no inline <v-dialog>)', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const sfc = readFileSync(resolve(here, '../views/admin.user.view.vue'), 'utf8');
    const tmpl = sfc.split('<script>')[0];
    expect(tmpl).toMatch(/<coreConfirmDialog/);
    expect(tmpl).not.toMatch(/<v-dialog/);
  });
});

describe('admin.user.view — breadcrumb publishing', () => {
  let wrapper;
  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  it('publishes the breadcrumb to the admin store when user data arrives', async () => {
    wrapper = mountView('u1', { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' });
    await flushPromises();
    const store = useAdminStore();
    expect(store.currentBreadcrumb).toBeTruthy();
    expect(store.currentBreadcrumb.title).toMatch(/Jane\s+Doe/);
    expect(store.currentBreadcrumb.titleClass).toBe('text-capitalize');
  });

  it('falls back to email when first/last name are missing', async () => {
    wrapper = mountView('u1', { email: 'noname@example.com' });
    await flushPromises();
    const store = useAdminStore();
    expect(store.currentBreadcrumb.title).toBe('noname@example.com');
  });

  it('clears the breadcrumb on unmount', async () => {
    wrapper = mountView('u1', { firstName: 'Jane', lastName: 'Doe' });
    await flushPromises();
    const store = useAdminStore();
    expect(store.currentBreadcrumb).toBeTruthy();
    wrapper.unmount();
    wrapper = null;
    expect(store.currentBreadcrumb).toBeNull();
  });

  it('clears the breadcrumb when user resets to a blank record (stale nav guard)', async () => {
    // Simulate component instance reuse: user starts populated, then store resets to empty
    wrapper = mountView('u1', { firstName: 'Jane', lastName: 'Doe' });
    await flushPromises();
    const store = useAdminStore();
    expect(store.currentBreadcrumb).toBeTruthy();
    // Simulate store.resetUser() wiping the record
    store.user = {};
    await flushPromises();
    expect(store.currentBreadcrumb).toBeNull();
  });
});

describe('admin.user.view — delete flow', () => {
  let wrapper;
  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  it('calls deleteUser and navigates to /admin/users on remove()', async () => {
    wrapper = mountView('u1', { id: 'u1', firstName: 'Jane' });
    await flushPromises();
    await wrapper.vm.remove();
    const store = useAdminStore();
    expect(store.deleteUser).toHaveBeenCalledWith({ id: 'u1' });
    expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/admin/users');
  });
});

describe('admin.user.view — actions need the loaded user', () => {
  let wrapper;
  afterEach(() => {
    if (wrapper) wrapper.unmount();
  });

  /**
   * @param {import('@vue/test-utils').VueWrapper} w - Mounted view.
   * @returns {boolean} Whether the Delete button is on screen.
   */
  const hasDelete = (w) => w.findAll('button').some((b) => b.text().includes('Delete'));

  it('shows the form and Delete for the user named by the route, and names it in the dialog', async () => {
    wrapper = mountView('u1', { id: 'u1', firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' });
    await flushPromises();
    expect(hasDelete(wrapper)).toBe(true);
    expect(wrapper.find('account-user-profile-component-stub').exists()).toBe(true);
    expect(wrapper.vm.userLabel).toBe('Jane Doe (jane@example.com)');
    expect(wrapper.html()).toContain('Jane Doe (jane@example.com)');
  });

  it.each([
    ['no user is loaded', {}],
    ['another user is loaded', { id: 'u2', firstName: 'Jane' }],
  ])('hides both and sends nothing when %s', async (_, user) => {
    wrapper = mountView('u1', user);
    await flushPromises();
    expect(hasDelete(wrapper)).toBe(false);
    expect(wrapper.find('account-user-profile-component-stub').exists()).toBe(false);
    await wrapper.vm.update({ firstName: 'X' });
    await wrapper.vm.remove();
    expect(useAdminStore().updateUser).not.toHaveBeenCalled();
    expect(useAdminStore().deleteUser).not.toHaveBeenCalled();
  });

  it('sends no request when the id in the address is not a single id', async () => {
    setActivePinia(createPinia());
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/admin/users/:id', component: AdminUserView }],
    });
    await router.push('/admin/users/a%2Fb');
    expect(router.currentRoute.value.params.id).toBe('a/b');
    wrapper = shallowMount(AdminUserView, {
      global: { plugins: [router], mocks: { config: { vuetify: { theme: { rounded: '' } } } }, stubs: vuetifyStubs },
    });
    await flushPromises();
    await wrapper.vm.remove();
    expect(hasDelete(wrapper)).toBe(false);
    expect(axios.get).not.toHaveBeenCalled();
    expect(axios.delete).not.toHaveBeenCalled();
  });
});
