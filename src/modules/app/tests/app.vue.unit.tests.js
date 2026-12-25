import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import testConfig from '../../../config/defaults/test.config.js';
import { useCoreStore } from '../../core/stores/core.store';

// Mock @unhead/vue to capture useHead calls
const useHeadMock = vi.hoisted(() => vi.fn());
vi.mock('@unhead/vue', () => ({ useHead: useHeadMock }));

// Mock vuetify composables. `global.name` mirrors real Vuetify's useTheme()
// shape (a mutable ref-like holder); `change()` mirrors the sanctioned
// Vuetify 4 API the app.vue theme watch calls, updating `global.name.value`
// as its real counterpart does — see the "theme wiring" describe block below
// (#4462).
vi.mock('vuetify', () => ({
  useTheme: () => ({
    name: 'light',
    current: { colors: { background: '#ffffff' } },
    global: { name: { value: 'light' } },
    change(v) {
      this.global.name.value = v;
    },
  }),
}));

// Mock auth store — `authState.isLoggedIn` is flipped per test, reset in beforeEach
const authState = vi.hoisted(() => ({ isLoggedIn: false }));
vi.mock('../../auth/stores/auth.store', () => ({
  useAuthStore: () => authState,
}));

// Mock axios interceptors
vi.mock('../../../lib/services/axios', () => ({
  setupInterceptors: vi.fn(),
}));

// Mock child components
vi.mock('../../core/components/core.header.component.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../../core/components/core.navigation.component.vue', () => ({ default: { template: '<div />' } }));
vi.mock('../../core/components/core.footer.component.vue', () => ({ default: { template: '<div />' } }));

import App from '../app.vue';

const makeConfig = (overrides = {}) => ({
  ...testConfig,
  app: {
    ...testConfig.app,
    ...overrides,
    seo: {
      ...testConfig.app.seo,
      ...(overrides.seo || {}),
      og: { ...testConfig.app.seo.og, ...(overrides.seo?.og || {}) },
      schema: { ...testConfig.app.seo.schema, ...(overrides.seo?.schema || {}) },
    },
  },
});

describe('App.vue — mainStyle', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useHeadMock.mockClear();
    authState.isLoggedIn = false;
  });

  /**
   * @desc Mount App component with a mocked route and optional config overrides.
   * @param {String} path - Route path to mock (e.g. '/', '/tasks')
   * @param {Object} configOverrides - Navigation config overrides (merged into navigation)
   * @param {Array} matched - Mocked $route.matched (default: one record, a resolved route)
   * @returns {import('@vue/test-utils').VueWrapper} Mounted wrapper
   */
  const mountWithRoute = (path, configOverrides = {}, matched = [{ path }]) => {
    const config = {
      ...makeConfig(),
      vuetify: {
        theme: {
          snackbar: { status: false },
          navigation: { glass: true, ...configOverrides },
        },
      },
      header: { display: false },
      footer: { links: [], variant: 'default' },
    };
    return mount(App, {
      global: {
        mocks: { config, $route: { path, matched } },
        stubs: { RouterView: true, 'v-app': true, 'v-snackbar': true, 'v-main': true },
      },
    });
  };

  it('does not remove padding-left when user is not logged in', () => {
    const wrapper = mountWithRoute('/');
    const style = wrapper.vm.mainStyle;
    // Auth mock returns isLoggedIn: false, so no padding override even on home
    expect(style['padding-left']).toBeUndefined();
    expect(style.background).toBe('#ffffff');
  });

  it('keeps default padding on non-home routes', () => {
    const wrapper = mountWithRoute('/tasks');
    const style = wrapper.vm.mainStyle;
    expect(style['padding-left']).toBeUndefined();
  });

  it('keeps default padding when glass is false', () => {
    const wrapper = mountWithRoute('/', { glass: false });
    const style = wrapper.vm.mainStyle;
    expect(style['padding-left']).toBeUndefined();
  });

  it('removes padding-left on the resolved home route when logged in', () => {
    authState.isLoggedIn = true;
    const wrapper = mountWithRoute('/');
    expect(wrapper.vm.mainStyle['padding-left']).toBe('0px');
  });

  it('keeps default padding on the start location before the first route resolves (#4787)', () => {
    // vue-router's START_LOCATION reads path '/' with no matched record
    authState.isLoggedIn = true;
    const wrapper = mountWithRoute('/', {}, []);
    expect(wrapper.vm.mainStyle['padding-left']).toBeUndefined();
  });
});

describe('App.vue — SEO (useHead)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useHeadMock.mockClear();
  });

  /**
   * @desc Mount App with a mocked config + route. The component now passes a
   * getter to useHead (so canonical/og:url recompute per route), so tests must
   * invoke the captured getter to read the resolved head object.
   * @param {Object} config - app config (from makeConfig)
   * @param {String} path - mocked $route.path (default '/')
   * @returns {import('@vue/test-utils').VueWrapper} Mounted wrapper
   */
  const mountApp = (config, path = '/') =>
    mount(App, {
      global: {
        mocks: { config, $route: { path, matched: [{ path }] } },
        stubs: { RouterView: true, 'v-app': true, 'v-snackbar': true, 'v-main': true },
      },
    });

  /**
   * @desc Resolve the head object from the last useHead call. The component
   * passes a getter, so this invokes it (binding does not matter — the getter
   * closes over `this` via an arrow function inside created()).
   * @returns {Object} resolved head object ({ title, htmlAttrs, meta, link })
   */
  const resolveHead = () => {
    const arg = useHeadMock.mock.calls[0][0];
    return typeof arg === 'function' ? arg() : arg;
  };

  it('passes a getter to useHead (per-route reactivity)', () => {
    mountApp(makeConfig());
    expect(typeof useHeadMock.mock.calls[0][0]).toBe('function');
  });

  it('sets title from config', () => {
    mountApp(makeConfig());
    expect(resolveHead().title).toBe('Test App');
  });

  it('sets lang from config.app.lang', () => {
    mountApp(makeConfig());
    expect(resolveHead().htmlAttrs.lang).toBe('fr');
  });

  it('defaults lang to "en" when not set', () => {
    const config = makeConfig({ lang: undefined });
    mountApp(config);
    expect(resolveHead().htmlAttrs.lang).toBe('en');
  });

  it('sets the app font variables on <html> from config.vuetify.theme.font', () => {
    const config = { ...makeConfig(), vuetify: { ...testConfig.vuetify, theme: { ...testConfig.vuetify.theme, font: { body: 'Inter, sans-serif', heading: 'Lora, serif' } } } };
    mountApp(config);
    expect(resolveHead().htmlAttrs.style).toBe('--v-font-body: Inter, sans-serif; --v-font-heading: Lora, serif');
  });

  it('sets no html style when no font is configured', () => {
    const config = { ...makeConfig(), vuetify: { ...testConfig.vuetify, theme: { ...testConfig.vuetify.theme, font: undefined } } };
    mountApp(config);
    expect(resolveHead().htmlAttrs.style).toBeUndefined();
  });

  it('includes description meta', () => {
    mountApp(makeConfig());
    const { meta } = resolveHead();
    expect(meta).toContainEqual({ name: 'description', content: 'Test description' });
  });

  it('includes Open Graph tags', () => {
    mountApp(makeConfig());
    const { meta } = resolveHead();
    expect(meta).toContainEqual({ property: 'og:title', content: 'Test App' });
    expect(meta).toContainEqual({ property: 'og:description', content: 'Test description' });
    expect(meta).toContainEqual({ property: 'og:type', content: 'website' });
    expect(meta).toContainEqual({ property: 'og:image', content: 'https://example.com/og.jpg' });
  });

  it('omits og:url and og:image when not configured', () => {
    const config = makeConfig({ url: '', seo: { og: { image: '' } } });
    mountApp(config);
    const { meta } = resolveHead();
    expect(meta.find((m) => m.property === 'og:url')).toBeUndefined();
    expect(meta.find((m) => m.property === 'og:image')).toBeUndefined();
  });

  it('includes Twitter Card tags', () => {
    mountApp(makeConfig());
    const { meta } = resolveHead();
    expect(meta).toContainEqual({ name: 'twitter:card', content: 'summary_large_image' });
    expect(meta).toContainEqual({ name: 'twitter:title', content: 'Test App' });
    expect(meta).toContainEqual({ name: 'twitter:site', content: '@testhandle' });
  });

  it('omits twitter:site when not configured', () => {
    const config = makeConfig({ seo: { og: { twitterSite: '' } } });
    mountApp(config);
    const { meta } = resolveHead();
    expect(meta.find((m) => m.name === 'twitter:site')).toBeUndefined();
  });

  describe('per-route canonical + og:url (self-referential)', () => {
    it('sets a self-referential canonical for a nested route', () => {
      mountApp(makeConfig(), '/docs/x');
      const { link } = resolveHead();
      expect(link).toContainEqual({ rel: 'canonical', href: 'https://example.com/docs/x' });
    });

    it('emits og:url matching the per-route canonical', () => {
      mountApp(makeConfig(), '/docs/x');
      const { meta } = resolveHead();
      expect(meta).toContainEqual({ property: 'og:url', content: 'https://example.com/docs/x' });
    });

    it('canonicalises the root route to the bare base url', () => {
      mountApp(makeConfig(), '/');
      const { link, meta } = resolveHead();
      expect(link).toContainEqual({ rel: 'canonical', href: 'https://example.com' });
      expect(meta).toContainEqual({ property: 'og:url', content: 'https://example.com' });
    });

    it('produces a different canonical per route (proves it is not the static homepage)', () => {
      mountApp(makeConfig(), '/pricing');
      const pricing = resolveHead().link.find((l) => l.rel === 'canonical')?.href;
      useHeadMock.mockClear();
      mountApp(makeConfig(), '/docs/x');
      const docs = resolveHead().link.find((l) => l.rel === 'canonical')?.href;
      expect(pricing).toBe('https://example.com/pricing');
      expect(docs).toBe('https://example.com/docs/x');
      expect(pricing).not.toBe(docs);
    });

    it('sets no canonical link when url is empty', () => {
      const config = makeConfig({ url: '' });
      mountApp(config, '/docs/x');
      const { link } = resolveHead();
      expect(link).toHaveLength(0);
    });
  });

  describe('Schema.org JSON-LD', () => {
    it('does not inject runtime JSON-LD (handled by seo-inject at build time)', () => {
      const config = makeConfig({ seo: { schema: { enabled: true, type: 'Person', name: 'Test App', sameAs: ['https://github.com/test-user'] } } });
      mountApp(config);
      expect(resolveHead().script).toBeUndefined();
    });
  });
});

describe('App.vue — theme wiring (#4462)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useHeadMock.mockClear();
  });

  /**
   * @desc Mount App with a minimal config. Uses the real (un-mocked)
   * `useCoreStore` so `coreStore.theme` is genuinely reactive — assigning
   * `coreStore.theme` directly exercises the same reactivity path
   * `syncOsTheme()` / `init()` use at runtime, without pulling in the config
   * plumbing those actions depend on (already covered by
   * `core.store.unit.tests.js`). This suite only proves the wiring: does
   * app.vue's watch push `coreStore.theme` into Vuetify's global theme.
   * @returns {import('@vue/test-utils').VueWrapper} Mounted wrapper
   */
  const mountApp = () => {
    const config = {
      ...makeConfig(),
      vuetify: { theme: { snackbar: { status: false }, navigation: {} } },
      header: { display: false },
      footer: { links: [], variant: 'default' },
    };
    return mount(App, {
      global: {
        mocks: { config, $route: { path: '/', matched: [{ path: '/' }] } },
        stubs: { RouterView: true, 'v-app': true, 'v-snackbar': true, 'v-main': true },
      },
    });
  };

  it('applies coreStore.theme to the Vuetify global theme on mount (immediate)', () => {
    const coreStore = useCoreStore();
    coreStore.theme = 'dark';

    const wrapper = mountApp();

    expect(wrapper.vm.theme.global.name.value).toBe('dark');
  });

  it('defaults to the light Vuetify theme on mount when coreStore.theme is light', () => {
    const coreStore = useCoreStore();
    coreStore.theme = 'light';

    const wrapper = mountApp();

    expect(wrapper.vm.theme.global.name.value).toBe('light');
  });

  it('flips the Vuetify theme when coreStore.theme changes after mount', async () => {
    const coreStore = useCoreStore();
    coreStore.theme = 'light';

    const wrapper = mountApp();
    expect(wrapper.vm.theme.global.name.value).toBe('light');

    coreStore.theme = 'dark';
    await nextTick();

    expect(wrapper.vm.theme.global.name.value).toBe('dark');
  });
});

describe('App.vue — optional module shell parts', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useHeadMock.mockClear();
  });

  /**
   * @desc Mount App with a slot-rendering v-app so shell parts are reachable.
   * @returns {import('@vue/test-utils').VueWrapper} Mounted wrapper
   */
  const mountShell = () => {
    const config = {
      ...makeConfig(),
      vuetify: { theme: { snackbar: { status: false }, navigation: {} } },
      header: { display: false },
      footer: { links: [], variant: 'default' },
    };
    return mount(App, {
      global: {
        mocks: { config, $route: { path: '/', matched: [{ path: '/' }], meta: {} } },
        stubs: {
          RouterView: true,
          'v-app': { template: '<div><slot /></div>' },
          'v-snackbar': true,
          'v-main': true,
          authEmailBanner: true,
          authPendingRequestBanner: true,
        },
      },
    });
  };

  it('imports no optional module (billing, organizations, legal, tasks, docs, invitations)', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const sfc = readFileSync(resolve(process.cwd(), 'src/modules/app/app.vue'), 'utf8');
    expect(sfc).not.toMatch(/from '\.\.\/(billing|organizations|legal|tasks|docs|invitations)\//);
  });

  it('renders every part registered in the shell registry, and drops it once unregistered', async () => {
    const { useShellExtras } = await import('../../../lib/composables/useShellExtras');
    const { register, unregister } = useShellExtras();
    register('test-shell-part', { name: 'TestShellPart', template: '<div class="test-shell-part" />' });
    try {
      const wrapper = mountShell();
      expect(wrapper.find('.test-shell-part').exists()).toBe(true);
      unregister('test-shell-part');
      await nextTick();
      expect(wrapper.find('.test-shell-part').exists()).toBe(false);
    } finally {
      unregister('test-shell-part');
    }
  });

  it('mounts every shell part, all modules on, in the historical DOM order', async () => {
    // All modules on, whatever the project's own config turns off.
    vi.doMock('../../../lib/helpers/modules', async (importOriginal) => ({ ...(await importOriginal()), isModuleActive: () => true }));
    // Marker stubs for each part, so the test reads the order, not the parts' internals.
    const marker = (cls) => ({ default: { name: cls, template: `<i class="${cls}" />` } });
    vi.doMock('../../billing/components/billing.meterAlert.component.vue', () => marker('billing-meter-alert'));
    vi.doMock('../../billing/components/billing.navExtras.component.vue', () => marker('billing-nav-extras'));
    vi.doMock('../../organizations/components/organizations.adminPendingBanner.component.vue', () => marker('org-admin-pending'));
    vi.doMock('../../organizations/components/organizations.loginNotices.component.vue', () => marker('org-login-notices'));
    vi.doMock('../../organizations/components/organizations.headerAction.component.vue', () => marker('org-header-action'));
    vi.doMock('../../organizations/components/organizations.signupSetup.component.vue', () => marker('org-signup-setup'));
    vi.doMock('../../legal/components/legal.cookieBanner.component.vue', () => marker('legal-cookie-banner'));
    vi.doMock('../../legal/components/legal.footerSection.component.vue', () => marker('legal-footer-section'));
    const { useShellExtras } = await import('../../../lib/composables/useShellExtras');
    const { extras } = useShellExtras();
    const before = extras.value.slice();
    try {
      // Import order of main.js's glob (alphabetical): billing, legal, organizations.
      for (const entry of ['../../billing/billing.app.js', '../../legal/legal.app.js', '../../organizations/organizations.app.js']) {
        (await import(entry)).register();
      }
      authState.isLoggedIn = true;
      const config = {
        ...makeConfig(),
        vuetify: { theme: { snackbar: { status: false }, navigation: {} } },
        header: { display: false },
        footer: { links: [], variant: 'default' },
      };
      const wrapper = mount(App, {
        global: {
          mocks: { config, $route: { path: '/', matched: [{ path: '/' }], meta: {} } },
          stubs: {
            RouterView: true,
            'v-app': { template: '<div><slot /></div>' },
            'v-snackbar': true,
            'v-main': true,
            devkitNav: { template: '<i class="core-nav" />' },
            authEmailBanner: { template: '<i class="auth-email-banner" />' },
            authPendingRequestBanner: { template: '<i class="auth-pending-banner" />' },
          },
        },
      });
      const order = wrapper.findAll('i').map((n) => n.classes()[0]);
      // Same order as the hard-coded shell before #4877.
      expect(order).toEqual([
        'billing-meter-alert',
        'billing-nav-extras',
        'core-nav',
        'auth-email-banner',
        'auth-pending-banner',
        'org-admin-pending',
        'org-login-notices',
        'org-header-action',
        'legal-cookie-banner',
        'legal-footer-section',
      ]);
    } finally {
      extras.value = before;
      authState.isLoggedIn = false;
    }
  });

  it('renders no optional part when no module registered one', () => {
    const wrapper = mountShell();
    expect(wrapper.find('.test-shell-part').exists()).toBe(false);
  });
});

describe('bare link rule', () => {
  it('matches class-less anchors and RouterLink output, never Vuetify components', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const { createRouter, createMemoryHistory, RouterLink } = await import('vue-router');
    const src = readFileSync(resolve(process.cwd(), 'src/modules/app/app.vue'), 'utf8');
    const selector = src.match(/^ {2}(a:is\(.*\)) \{$/m)[1];
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { template: '<i />' } }, { path: '/x', component: { template: '<i />' } }] });
    await router.push('/');
    const wrapper = mount({ components: { RouterLink }, template: '<div><RouterLink id="on" to="/" /><RouterLink id="off" to="/x" /></div>' }, { global: { plugins: [router] }, attachTo: document.body });
    expect(wrapper.find('#on').element.matches(selector)).toBe(true);
    expect(wrapper.find('#off').element.matches(selector)).toBe(true);
    for (const cls of ['', 'v-btn', 'v-card v-card--link', 'v-list-item', 'v-chip', 'text-primary']) {
      const a = document.createElement('a');
      if (cls) a.className = cls;
      expect(a.matches(selector)).toBe(!cls);
    }
    wrapper.unmount();
  });
});

describe('App.vue — message across the page load after a sign-out', () => {
  let wrapper;
  const mountApp = () => {
    const config = { ...makeConfig(), header: { display: false }, footer: { links: [], variant: 'default' } };
    wrapper = mount(App, {
      global: {
        mocks: { config, $route: { path: '/', matched: [] } },
        stubs: { RouterView: true, 'v-app': true, 'v-snackbar': true, 'v-main': true },
      },
    });
    return wrapper;
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    sessionStorage.clear();
  });

  afterEach(() => {
    wrapper?.unmount();
    delete authState.reloadOnNextNavigation;
    sessionStorage.clear();
  });

  it('shows the message again after the reload, once', () => {
    authState.reloadOnNextNavigation = true;
    Object.assign(mountApp().vm.snackbar, { text: 'Sign-out refused', color: 'error', status: true });
    window.dispatchEvent(new Event('pagehide'));
    wrapper.unmount();

    authState.reloadOnNextNavigation = false;
    expect(mountApp().vm.snackbar).toMatchObject({ text: 'Sign-out refused', color: 'error', status: true });
    wrapper.unmount();
    expect(mountApp().vm.snackbar.status).toBe(false);
  });

  it('keeps nothing on a normal page load, a page frozen for « back », or a closed message', () => {
    Object.assign(mountApp().vm.snackbar, { text: 'Saved', status: true });
    window.dispatchEvent(new Event('pagehide'));
    expect(sessionStorage).toHaveLength(0);

    authState.reloadOnNextNavigation = true;
    window.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
    expect(sessionStorage).toHaveLength(0);

    wrapper.vm.snackbar.status = false;
    window.dispatchEvent(new Event('pagehide'));
    expect(sessionStorage).toHaveLength(0);
  });

  it('ignores an unreadable value', () => {
    sessionStorage.setItem('snackbarAfterSignout', '{');
    expect(mountApp().vm.snackbar.status).toBe(false);
  });
});
