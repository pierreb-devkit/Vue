import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';
import { computed } from 'vue';

// ─── Prevent real HTTP calls ────────────────────────────────────────────────

vi.mock('../../../lib/services/axios', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

vi.mock('../../../lib/helpers/analytics', () => ({
  capture: vi.fn(),
}));

// ─── Mutable auth store state ───────────────────────────────────────────────

const authState = vi.hoisted(() => ({
  isLoggedIn: true,
  user: null,
  serverConfig: null,
}));

vi.mock('../../auth/stores/auth.store', () => ({
  useAuthStore: () => authState,
}));

// ─── Mutable usePricing state (controls mode-layout tests) ──────────────────

const pricingState = vi.hoisted(() => ({
  mode: 'subscription',
  // V4 schema — title/subtitle/highlight (matches static-content & BillingCardComponent contract).
  plans: [
    { id: 'free', title: 'Free', subtitle: 'For starters', highlight: false, badge: null, cta: 'Get started', features: [] },
    { id: 'pro', title: 'Pro', subtitle: 'For pros', highlight: false, badge: null, cta: 'Upgrade', features: [] },
  ],
  packs: [],
  faqs: { title: '', subtitle: null, content: [] },
  // `null` means "synthesize tabs from plans/packs below" — a suite that cares about
  // the tab shape itself assigns an explicit ARRAY here. It must never be `{}`: the
  // view maps over tabs, and an object would throw `.map is not a function`.
  tabs: null,
  header: {},
  halo: null,
  maxAnnualSavingsPct: 0,
  hasPlans: true,
  hasPacks: false,
  hasFaqs: false,
}));

vi.mock('../composables/billing.usePricing.js', () => {
  /**
   * @desc Resolve the tabs the view sees.
   * A suite that sets `pricingState.tabs` to an ARRAY owns the tab shape outright.
   * Otherwise tabs are synthesized from plans/packs, so the many single-grid suites
   * keep expressing their intent as "these plans" without restating a tab wrapper.
   * @returns {Array<Object>}
   */
  function resolveTabs() {
    if (Array.isArray(pricingState.tabs)) return pricingState.tabs;
    const synthesized = [];
    if (pricingState.plans?.length) {
      synthesized.push({ id: 'plans', label: 'Plans', annualToggle: true, plans: pricingState.plans, packs: null });
    }
    if (pricingState.packs?.length) {
      synthesized.push({ id: 'units', label: 'Extras', annualToggle: false, plans: null, packs: pricingState.packs });
    }
    return synthesized;
  }

  /**
   * Shared factory — builds the mocked usePricing return shape from pricingState.
   * @returns {Object} The mocked usePricing() return object.
   */
  function buildPricingMock() {
    // Note: `computed` is imported at module scope; `pricingState` is from vi.hoisted().
    // Both are safely accessible inside the factory because vi.mock runs lazily.
    // These keys must match usePricing's real return shape exactly — a key the view
    // reads but the mock omits is silently `undefined`.
    return {
      mode: computed(() => pricingState.mode),
      tabs: computed(() => resolveTabs()),
      allPlans: computed(() => resolveTabs().flatMap((t) => t.plans ?? [])),
      allPacks: computed(() => resolveTabs().flatMap((t) => t.packs ?? [])),
      faqs: computed(() => pricingState.faqs),
      header: computed(() => pricingState.header),
      halo: computed(() => pricingState.halo),
      maxAnnualSavingsPct: computed(() => pricingState.maxAnnualSavingsPct),
      hasPlans: computed(() => pricingState.hasPlans),
      hasPacks: computed(() => pricingState.hasPacks),
      hasFaqs: computed(() => pricingState.hasFaqs),
    };
  }
  return {
    usePricing: () => buildPricingMock(),
    default: () => buildPricingMock(),
  };
});

// ─── useCurrencyFormat mock (new view uses formatPrice) ─────────────────────

vi.mock('../composables/billing.useCurrencyFormat.js', () => ({
  useCurrencyFormat: () => ({
    formatPrice: (amount) => `$${amount}`,
  }),
}));

// ─── Imports (after mocks) ──────────────────────────────────────────────────

import { useBillingStore } from '../stores/billing.store';
import BillingPricingView from '../views/billing.pricing.view.vue';

// ─── Constants ──────────────────────────────────────────────────────────────

const mockConfig = {
  api: {
    protocol: 'http',
    host: 'localhost',
    port: '3000',
    base: 'api',
    endPoints: { billing: 'billing' },
  },
  vuetify: { theme: { rounded: '', flat: true, maxWidth: '1200px' } },
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const vuetify = createVuetify();

const componentStubs = {
  RouterLink: true,
  BillingPricingToggleComponent: true,
  BillingCardComponent: true,
  BillingPacksComponent: true,
  HomeTabsComponent: true,
  // homeBlurBackgroundComponent is intentionally NOT stubbed so .blur-background renders
  // VSnackbar uses VOverlay → locationStrategies → visualViewport which is undefined in jsdom
  VSnackbar: { name: 'VSnackbar', template: '<div />', props: ['modelValue', 'color', 'timeout', 'location'] },
};

/**
 * @desc Mount BillingPricingView with Vuetify + Pinia + custom $route.
 * @param {Object} [opts]
 * @returns {import('@vue/test-utils').VueWrapper}
 */
function mountPricing({
  serverConfig = { billing: { meterMode: true } },
  isLoggedIn = true,
  routeQuery = {},
  routeHash = '',
  router = { replace: vi.fn(), push: vi.fn() },
} = {}) {
  authState.serverConfig = serverConfig;
  authState.isLoggedIn = isLoggedIn;
  return mount(BillingPricingView, {
    global: {
      plugins: [vuetify],
      mocks: {
        config: mockConfig,
        $route: { path: '/pricing', hash: routeHash, query: routeQuery },
        $router: router,
      },
      stubs: componentStubs,
    },
  });
}

/**
 * @desc Seed the billing store with no-op mocks so mounted views don't issue real fetches.
 * @param {ReturnType<typeof useBillingStore>} store - Billing store instance from useBillingStore()
 * @returns {void}
 */
function seedStore(store) {
  vi.spyOn(store, 'fetchPlans').mockResolvedValue([]);
  vi.spyOn(store, 'fetchSubscription').mockResolvedValue(null);
}

// ─── Suite: Stripe cancel-redirect — intentId cleanup ───────────────────────

describe('BillingPricingView — Stripe cancel-redirect intentId cleanup', () => {
  let wrapper;
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    // Explicit baseline — this file shares one hoisted pricingState across suites.
    pricingState.tabs = null;
    pricingState.packs = [];
    pricingState.hasPacks = false;
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('clears the per-pack intentId when ?canceled=true&type=extras&pack=pack_500', async () => {
    sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-stale');
    sessionStorage.setItem('billing.extras.intentId.pack_2000', 'uuid-other');
    const router = { replace: vi.fn(), push: vi.fn() };

    wrapper = mountPricing({
      routeQuery: { canceled: 'true', type: 'extras', pack: 'pack_500' },
      routeHash: '#units',
      router,
    });
    await flushPromises();

    // Targeted pack key cleared, sibling preserved
    expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBeNull();
    expect(sessionStorage.getItem('billing.extras.intentId.pack_2000')).toBe('uuid-other');
    // Cancel alert still shown
    expect(wrapper.vm.checkoutCanceled).toBe(true);
    // URL stripped of type/pack, canceled + hash preserved
    expect(router.replace).toHaveBeenCalledWith({
      path: '/pricing',
      hash: '#units',
      query: { canceled: 'true' },
    });
  });

  it('falls back to clearing all extras intentIds when pack is missing', async () => {
    sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
    sessionStorage.setItem('billing.extras.intentId.pack_2000', 'uuid-b');
    sessionStorage.setItem('unrelated', 'keep-me');
    const router = { replace: vi.fn(), push: vi.fn() };

    wrapper = mountPricing({
      routeQuery: { canceled: 'true', type: 'extras' },
      routeHash: '#units',
      router,
    });
    await flushPromises();

    expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBeNull();
    expect(sessionStorage.getItem('billing.extras.intentId.pack_2000')).toBeNull();
    expect(sessionStorage.getItem('unrelated')).toBe('keep-me');
    // URL stripped of type, canceled + hash preserved
    expect(router.replace).toHaveBeenCalledWith({
      path: '/pricing',
      hash: '#units',
      query: { canceled: 'true' },
    });
    expect(wrapper.vm.checkoutCanceled).toBe(true);
  });

  it('does NOT clear intentIds when type is not extras (subscription cancel)', async () => {
    sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
    const router = { replace: vi.fn(), push: vi.fn() };

    wrapper = mountPricing({
      routeQuery: { canceled: 'true' },
      router,
    });
    await flushPromises();

    expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBe('uuid-a');
    expect(wrapper.vm.checkoutCanceled).toBe(true);
    // No URL rewrite for the subscription-cancel path (legacy behaviour preserved)
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('does NOT clear intentIds and does NOT show cancel banner when canceled is absent', async () => {
    sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
    const router = { replace: vi.fn(), push: vi.fn() };

    wrapper = mountPricing({ routeQuery: {}, router });
    await flushPromises();

    expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBe('uuid-a');
    expect(wrapper.vm.checkoutCanceled).toBe(false);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('selects the packs tab when hash is #units (legacy alias, regression check)', async () => {
    // The alias only means something once a packs tab exists, so the fixture declares one.
    pricingState.mode = 'both-tabs';
    pricingState.packs = [{ id: 'p1' }];
    pricingState.hasPacks = true;
    wrapper = mountPricing({ routeQuery: {}, routeHash: '#units' });
    await flushPromises();
    expect(wrapper.vm.activeTab).toBe(1);
  });
});

// ─── Suite: Mode-aware layout ────────────────────────────────────────────────

describe('BillingPricingView — mode-aware layout', () => {
  let wrapper;
  let store;

  const componentStubsWithFAQ = {
    RouterLink: true,
    BillingPricingToggleComponent: true,
    BillingCardComponent: true,
    BillingPacksComponent: true,
    HomeTabsComponent: true,
    homeFaqComponent: true,
    // homeBlurBackgroundComponent is intentionally NOT stubbed so .blur-background renders
    // VSnackbar uses VOverlay → locationStrategies → visualViewport which is undefined in jsdom
    VSnackbar: { name: 'VSnackbar', template: '<div />', props: ['modelValue', 'color', 'timeout', 'location'] },
  };

  /**
   * @desc Mount the view with a given pricingState override.
   * @param {Object} opts
   * @param {string} opts.pricingMode - 'subscription' | 'packs' | 'both-tabs'
   * @param {Array} [opts.faqs] - FAQ entries (controls hasFaqs)
   * @param {Array} [opts.plans] - Plans array override
   * @returns {Promise<import('@vue/test-utils').VueWrapper>}
   */
  async function mountPricingView({ pricingMode, faqs = [], plans } = {}) {
    pricingState.mode = pricingMode;
    pricingState.tabs = null; // synthesize from plans/packs below
    pricingState.faqs = { title: '', subtitle: null, content: faqs };
    pricingState.hasFaqs = faqs.length > 0;
    if (plans !== undefined) {
      pricingState.plans = plans;
      pricingState.hasPlans = plans.length > 0;
    } else if (pricingMode === 'packs') {
      // A packs-mode page sells no subscriptions — it has no plans tab at all.
      pricingState.plans = [];
      pricingState.hasPlans = false;
    } else {
      // V4 schema — title/subtitle/highlight (matches static-content & BillingCardComponent contract).
      pricingState.plans = [
        { id: 'free', title: 'Free', subtitle: 'For starters', highlight: false, badge: null, cta: 'Get started', features: [] },
        { id: 'pro', title: 'Pro', subtitle: 'For pros', highlight: false, badge: null, cta: 'Upgrade', features: [] },
      ];
      pricingState.hasPlans = true;
    }
    pricingState.packs = pricingMode === 'packs' ? [{ id: 'p1', name: 'Pack 500' }] : [];
    pricingState.hasPacks = pricingState.packs.length > 0;

    authState.serverConfig = { billing: { meterMode: false } };
    authState.isLoggedIn = true;

    const w = mount(BillingPricingView, {
      global: {
        plugins: [vuetify],
        mocks: {
          config: mockConfig,
          $route: { path: '/pricing', hash: '', query: {} },
          $router: { replace: vi.fn(), push: vi.fn() },
        },
        stubs: componentStubsWithFAQ,
      },
    });
    await flushPromises();
    return w;
  }

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('subscription mode: renders plans grid + toggle, NO packs grid, NO tabs', async () => {
    wrapper = await mountPricingView({ pricingMode: 'subscription' });
    expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-toggle"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-packs-grid"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="pricing-tabs"]').exists()).toBe(false);
  });

  it('packs mode: renders packs grid only, NO plans, NO toggle, NO tabs', async () => {
    wrapper = await mountPricingView({ pricingMode: 'packs' });
    expect(wrapper.find('[data-test="pricing-packs-grid"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="pricing-toggle"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="pricing-tabs"]').exists()).toBe(false);
  });

  it('both-tabs mode: renders glass tabs + plans tab default', async () => {
    wrapper = await mountPricingView({ pricingMode: 'both-tabs' });
    expect(wrapper.find('[data-test="pricing-tabs"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(true);
  });

  it('renders FAQ component when faqs are present', async () => {
    wrapper = await mountPricingView({
      pricingMode: 'subscription',
      faqs: [{ id: 'q1', question: 'Q?', answer: 'A.' }],
    });
    expect(wrapper.find('[data-test="pricing-faq"]').exists()).toBe(true);
  });

  it('does not render FAQ when faqs is empty', async () => {
    wrapper = await mountPricingView({ pricingMode: 'subscription', faqs: [] });
    expect(wrapper.find('[data-test="pricing-faq"]').exists()).toBe(false);
  });

  it('renders the halo background wrapper around the pricing section', async () => {
    wrapper = await mountPricingView({ pricingMode: 'subscription' });
    expect(wrapper.find('.blur-background').exists()).toBe(true);
  });
});

// ─── Suite: currentPlanId guest guard ────────────────────────────────────────

describe('BillingPricingView — currentPlanId guest guard', () => {
  let wrapper;
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('returns null when not logged in', async () => {
    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();
    expect(wrapper.vm.currentPlanId).toBeNull();
    expect(wrapper.vm.isCurrentPlan('free')).toBe(false);
  });

  it('returns subscription.plan when logged in with a subscription', async () => {
    wrapper = mountPricing({ isLoggedIn: true });
    await flushPromises();
    store.subscription = { plan: 'growth' };
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.currentPlanId).toBe('growth');
    expect(wrapper.vm.isCurrentPlan('growth')).toBe(true);
  });

  it('returns "free" when logged in but subscription has no plan', async () => {
    wrapper = mountPricing({ isLoggedIn: true });
    await flushPromises();
    store.subscription = undefined;
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.currentPlanId).toBe('free');
    expect(wrapper.vm.isCurrentPlan('free')).toBe(true);
  });
});

// ─── Suite: resolvedPlanItems — BillingCardComponent unified schema ───────────

describe('BillingPricingView — resolvedPlanItems (V4 unified schema)', () => {
  let wrapper;
  let store;

  const plansWithPrices = [
    {
      id: 'free',
      title: 'Free',
      subtitle: 'For starters',
      price: { amount: 'FREE', period: null },
      highlight: false,
      badge: null,
      cta: 'Get started',
      features: [],
      info: null,
    },
    {
      id: 'growth',
      title: 'Growth',
      subtitle: 'For growing teams',
      price: { amount: '$39', period: '/month' },
      highlight: true,
      badge: 'MOST POPULAR',
      cta: 'Upgrade',
      features: [{ icon: 'fa-solid fa-check', color: 'primary', text: 'Unlimited operations' }],
      info: null,
      meta: { monthlyPrice: 39, annualPrice: 390 },
    },
  ];

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'subscription';
    pricingState.plans = plansWithPrices;
    pricingState.hasPlans = true;
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('resolvedPlanItems uses BillingCardComponent schema (id, title, subtitle, price, cta, features, badge)', async () => {
    wrapper = mountPricing();
    await flushPromises();
    const items = wrapper.vm.resolvedPlanItems;
    expect(items).toHaveLength(2);
    const growth = items.find((i) => i.id === 'growth');
    expect(growth).toBeDefined();
    expect(growth.title).toBe('Growth');
    expect(growth.subtitle).toBe('For growing teams');
    expect(growth.badge).toBe('MOST POPULAR');
    expect(growth.cta).toBeDefined();
    expect(growth.price).toBeDefined();
    expect(Array.isArray(growth.features)).toBe(true);
  });

  it('price.chip is set when annual=true and annualSavingsPct > 0', async () => {
    wrapper = mountPricing();
    await flushPromises();
    // Activate annual toggle
    wrapper.vm.annual = true;
    await wrapper.vm.$nextTick();
    const items = wrapper.vm.resolvedPlanItems;
    const growth = items.find((i) => i.id === 'growth');
    // meta.monthlyPrice=39, meta.annualPrice=390 → savings pct = round((39-390/12)/39*100) = round((39-32.5)/39*100) ≈ 17
    expect(growth.price.chip).not.toBeNull();
    expect(growth.price.chip.color).toBe('success');
    expect(growth.price.chip.text).toMatch(/Save \d+%/);
  });

  it('price.chip is null when annual=false', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.annual = false;
    await wrapper.vm.$nextTick();
    const items = wrapper.vm.resolvedPlanItems;
    const growth = items.find((i) => i.id === 'growth');
    expect(growth.price.chip).toBeNull();
  });

  it('free plan always has price.chip null (no annual savings)', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.annual = true;
    await wrapper.vm.$nextTick();
    const items = wrapper.vm.resolvedPlanItems;
    const free = items.find((i) => i.id === 'free');
    expect(free.price.chip).toBeNull();
  });
});

// ─── Suite: both-tabs toggle disabled when Extras tab active ─────────────────

describe('BillingPricingView — both-tabs: toggle :disabled when activeTab === 1', () => {
  let wrapper;
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'both-tabs';
    pricingState.plans = [{ id: 'free', title: 'Free', subtitle: '', cta: 'Start', features: [], badge: null, highlight: false }, { id: 'pro', title: 'Pro', subtitle: '', cta: 'Upgrade', features: [], badge: null, highlight: false }];
    pricingState.hasPlans = true;
    pricingState.hasPacks = true;
    pricingState.packs = [{ id: 'p1' }];
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('toggle is rendered with :disabled=false when activeTab === 0 (plans)', async () => {
    wrapper = mount(BillingPricingView, {
      global: {
        plugins: [vuetify],
        mocks: { config: mockConfig, $route: { path: '/pricing', hash: '', query: {} }, $router: { replace: vi.fn(), push: vi.fn() } },
        stubs: componentStubs,
      },
    });
    await flushPromises();
    wrapper.vm.activeTab = 0;
    await wrapper.vm.$nextTick();
    const toggle = wrapper.findComponent({ name: 'BillingPricingToggleComponent' });
    // :disabled="activeTab === 1" → false when activeTab is 0
    expect(toggle.exists()).toBe(true);
    expect(toggle.props('disabled')).toBe(false);
  });

  it('toggle is rendered with :disabled=true when activeTab === 1 (extras)', async () => {
    wrapper = mount(BillingPricingView, {
      global: {
        plugins: [vuetify],
        mocks: { config: mockConfig, $route: { path: '/pricing', hash: '', query: {} }, $router: { replace: vi.fn(), push: vi.fn() } },
        stubs: componentStubs,
      },
    });
    await flushPromises();
    wrapper.vm.activeTab = 1;
    await wrapper.vm.$nextTick();
    const toggle = wrapper.findComponent({ name: 'BillingPricingToggleComponent' });
    expect(toggle.exists()).toBe(true);
    expect(toggle.props('disabled')).toBe(true);
  });
});

// ─── Suite: resolvedPlanItems — sections passthrough + inheritsFrom → parentPlanName ──

describe('BillingPricingView — resolvedPlanItems sections + inheritsFrom resolution', () => {
  let wrapper;
  let store;

  const plansWithSections = [
    { id: 'starter', title: 'Starter', subtitle: 'For growing teams', highlight: false, badge: null, cta: 'Get started', features: [] },
    {
      id: 'pro',
      title: 'Pro',
      subtitle: 'For professionals',
      highlight: true,
      badge: null,
      cta: 'Upgrade',
      inheritsFrom: 'starter',
      sections: [
        { items: [{ text: 'Unlimited projects' }] },
        { title: 'Pro only', items: [{ text: 'Advanced analytics' }] },
      ],
    },
    { id: 'ghost', title: 'Ghost', subtitle: 'Dangling parent ref', highlight: false, badge: null, cta: 'Upgrade', inheritsFrom: 'does-not-exist', features: [] },
  ];

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'subscription';
    pricingState.plans = plansWithSections;
    pricingState.hasPlans = true;
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('resolves parentPlanName from an existing inheritsFrom id to the parent plan title', async () => {
    wrapper = mountPricing();
    await flushPromises();
    const pro = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(pro.parentPlanName).toBe('Starter');
    expect(pro.inheritsFrom).toBe('starter');
  });

  it('yields parentPlanName null when inheritsFrom points to a non-existent plan id', async () => {
    wrapper = mountPricing();
    await flushPromises();
    const ghost = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'ghost');
    expect(ghost.parentPlanName).toBeNull();
    // inheritsFrom is still forwarded verbatim (informational) even when unresolved.
    expect(ghost.inheritsFrom).toBe('does-not-exist');
  });

  it('yields parentPlanName null and inheritsFrom null when the plan has no inheritsFrom', async () => {
    wrapper = mountPricing();
    await flushPromises();
    const starter = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'starter');
    expect(starter.parentPlanName).toBeNull();
    expect(starter.inheritsFrom).toBeNull();
  });

  it('forwards the sections array verbatim from static-content through resolvedPlanItems', async () => {
    wrapper = mountPricing();
    await flushPromises();
    const pro = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(pro.sections).toEqual([
      { items: [{ text: 'Unlimited projects' }] },
      { title: 'Pro only', items: [{ text: 'Advanced analytics' }] },
    ]);
    // A plan without sections resolves to null (not undefined), matching the card contract.
    const starter = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'starter');
    expect(starter.sections).toBeNull();
  });
});

// ─── Suite: prerender crawl detection — skip live fetch, no error toast ─────

describe('BillingPricingView — prerender crawl detection', () => {
  let wrapper;
  let store;
  let originalUserAgent;

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    store = useBillingStore();
    originalUserAgent = navigator.userAgent;
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
    Object.defineProperty(navigator, 'userAgent', { value: originalUserAgent, configurable: true });
  });

  it('skips the live plans fetch and never sets an error toast when UA is HeadlessChrome (prerender crawl)', async () => {
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      configurable: true,
    });
    vi.spyOn(store, 'fetchPlans').mockRejectedValue(new Error('no API on the local prerender static server'));
    vi.spyOn(store, 'fetchSubscription').mockResolvedValue(null);

    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();

    // The plans fetch is never fired under the prerender crawl — static content
    // (usePricing) already fully renders the cards, so there's nothing to fail on.
    expect(store.fetchPlans).not.toHaveBeenCalled();
    expect(wrapper.vm.error).toBeNull();
  });

  it('still fetches plans and surfaces the error toast on a genuine failure in a real browser', async () => {
    // Regression lock: only the prerender crawl is suppressed — a real user whose
    // live fetch genuinely fails must still see the retry toast (pre-existing UX).
    // UA set explicitly (not just inherited from the runner) so the assertion never
    // depends on which environment this test happens to run under.
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      configurable: true,
    });
    vi.spyOn(store, 'fetchPlans').mockRejectedValue(new Error('network error'));
    vi.spyOn(store, 'fetchSubscription').mockResolvedValue(null);

    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();

    expect(store.fetchPlans).toHaveBeenCalledTimes(1);
    expect(wrapper.vm.error).toBe('Failed to load pricing. Please try again.');
  });
});

// ─── Suite: N tabs declared in config ────────────────────────────────────────

describe('BillingPricingView — N tabs from config', () => {
  let wrapper;
  let store;

  const threeTabs = [
    { id: 'plans', label: 'Plans', annualToggle: true, plans: [{ id: 'free', title: 'Free', subtitle: '', cta: 'Start', features: [], badge: null, highlight: false }], packs: null },
    { id: 'teams', label: 'Teams', annualToggle: true, plans: [{ id: 'team', title: 'Team', subtitle: '', cta: 'Upgrade', features: [], badge: null, highlight: false }], packs: null },
    { id: 'extras', label: 'Extras', annualToggle: false, plans: null, packs: [{ id: 'pack_a' }] },
  ];

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'both-tabs';
    pricingState.tabs = threeTabs;
    pricingState.hasPlans = true;
    pricingState.hasPacks = true;
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    pricingState.tabs = null;
    sessionStorage.clear();
  });

  it('renders every configured tab, in config order — not a fixed pair', async () => {
    wrapper = mountPricing();
    await flushPromises();
    expect(wrapper.vm.tabItems).toEqual([
      { id: 'plans', label: 'Plans' },
      { id: 'teams', label: 'Teams' },
      { id: 'extras', label: 'Extras' },
    ]);
  });

  it('renders the selected tab OWN plans, not a global list', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.activeTab = 1;
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.resolvedPlanItems.map((i) => i.id)).toEqual(['team']);
  });

  it('renders the packs grid (not a plans grid) when a packs-slot tab is selected', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.activeTab = 2;
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-test="pricing-packs-grid"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(false);
  });

  // DISCRIMINATING FIXTURE: `packs: []` is a FILLED-but-empty slot — distinct from
  // `packs: null` (not a packs tab at all). The retired condition was
  // `activeTabPacks.length`, which is 0 for an empty array, so it never mounted
  // BillingPacksComponent and the tab rendered a blank body. This fixture fails
  // under the old code (#4658).
  it('renders the packs empty-state (not a blank body) for a tab with packs: []', async () => {
    pricingState.tabs = [
      { id: 'plans', label: 'Plans', annualToggle: true, plans: [{ id: 'free', title: 'Free', subtitle: '', cta: 'Start', features: [], badge: null, highlight: false }], packs: null },
      { id: 'extras', label: 'Extras', annualToggle: false, plans: null, packs: [] },
    ];
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.activeTab = 1;
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-test="pricing-packs-grid"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(false);
  });

  it('deep link #<tab id> selects that tab', async () => {
    wrapper = mountPricing({ routeHash: '#teams' });
    await flushPromises();
    expect(wrapper.vm.activeTab).toBe(1);
  });

  it('the legacy #units alias lands on the packs tab whatever that tab is named', async () => {
    // No tab is called "units" here — the alias resolves by SLOT, not by id.
    wrapper = mountPricing({ routeHash: '#units' });
    await flushPromises();
    expect(wrapper.vm.activeTab).toBe(2);
  });

  it('an unknown hash falls back to the first tab', async () => {
    wrapper = mountPricing({ routeHash: '#nope' });
    await flushPromises();
    expect(wrapper.vm.activeTab).toBe(0);
  });
});

// ─── Suite: the annual toggle follows the active tab's own annualToggle ──────

describe('BillingPricingView — annual toggle follows the per-tab annualToggle option', () => {
  let wrapper;
  let store;

  // DISCRIMINATING FIXTURE: annualToggle is TRUE at INDEX 1. The retired binding was
  // `:disabled="activeTab === 1"`, so the first test below FAILS under the old code.
  // A fixture at any other index would pass under both and prove nothing.
  const tabsToggleAtIndexOne = [
    { id: 'monthly', label: 'Monthly only', annualToggle: false, plans: [{ id: 'pro', title: 'Pro', subtitle: '', cta: 'Upgrade', features: [], badge: null, highlight: false }], packs: null },
    { id: 'annual', label: 'Annual', annualToggle: true, plans: [{ id: 'pro_annual', title: 'Pro annual', subtitle: '', cta: 'Upgrade', features: [], badge: null, highlight: false }], packs: null },
  ];

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'both-tabs';
    pricingState.tabs = tabsToggleAtIndexOne;
    pricingState.hasPlans = true;
    pricingState.hasPacks = false;
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    pricingState.tabs = null;
    sessionStorage.clear();
  });

  it('toggle is ENABLED on tab index 1 when that tab sets annualToggle: true', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.activeTab = 1;
    await wrapper.vm.$nextTick();
    const toggle = wrapper.findComponent({ name: 'BillingPricingToggleComponent' });
    expect(toggle.exists()).toBe(true);
    expect(toggle.props('disabled')).toBe(false);
  });

  it('toggle is DISABLED on tab index 0 when that tab sets annualToggle: false', async () => {
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.activeTab = 0;
    await wrapper.vm.$nextTick();
    const toggle = wrapper.findComponent({ name: 'BillingPricingToggleComponent' });
    expect(toggle.exists()).toBe(true);
    expect(toggle.props('disabled')).toBe(true);
  });
});

// ─── Suite: effectiveAnnual gates displayed pricing + checkout price id ──────

describe('BillingPricingView — effectiveAnnual gates pricing + checkout on the active tab annualToggle', () => {
  let wrapper;
  let store;

  // Carries both Stripe price objects so monthly vs annual resolution is unambiguous,
  // and a meaningful spread so a non-zero savings chip is possible.
  const planBothPrices = {
    id: 'pro',
    title: 'Pro',
    subtitle: 'For pros',
    highlight: false,
    badge: null,
    cta: 'Upgrade',
    features: [],
    monthlyPriceObject: { id: 'price_monthly', amount: 39 },
    annualPriceObject: { id: 'price_annual', amount: 390 },
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'subscription';
    pricingState.hasPlans = true;
    pricingState.hasPacks = false;
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    pricingState.tabs = null;
    sessionStorage.clear();
  });

  // DISCRIMINATING CASE: annual=true but the active tab disables annualToggle.
  // `this.annual` alone (the retired binding) would still pick the annual branch
  // here — only effectiveAnnual knows the tab overrides it back to monthly.
  it('falls back to monthly amount/period, no savings chip, and the monthly price id when annual=true but the active tab disables annualToggle', async () => {
    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: false, plans: [planBothPrices], packs: null }];
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.annual = true;
    await wrapper.vm.$nextTick();

    // The raw toggle state is untouched — only what derives from it is gated.
    expect(wrapper.vm.annual).toBe(true);
    expect(wrapper.vm.effectiveAnnual).toBe(false);

    const item = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(item).toBeDefined();
    expect(item.price.amount).toBe('$39');
    expect(item.price.period).toBe('/month');
    expect(item.price.chip).toBeNull();
    expect(item._activePriceId).toBe('price_monthly');
  });

  // POSITIVE CONTROL: same plan, but the active tab allows annual — annual=true
  // must now resolve the annual branch everywhere. Guards against an
  // effectiveAnnual that is simply hardcoded to false.
  it('resolves annual amount/period, a savings chip, and the annual price id when the active tab allows annualToggle', async () => {
    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: true, plans: [planBothPrices], packs: null }];
    wrapper = mountPricing();
    await flushPromises();
    wrapper.vm.annual = true;
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.annual).toBe(true);
    expect(wrapper.vm.effectiveAnnual).toBe(true);

    const item = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(item).toBeDefined();
    expect(item.price.amount).toBe('$390');
    expect(item.price.period).toBe('/year');
    expect(item.price.chip).not.toBeNull();
    expect(item.price.chip.color).toBe('success');
    expect(item._activePriceId).toBe('price_annual');
    expect(item.price.note).toBeNull();
  });

  it('shows the yearly price per month with a billed line when the tab asks for it, and still sells the yearly price', async () => {
    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: true, annualDisplay: 'perMonth', annualChip: '2 months free', plans: [planBothPrices], packs: null }];
    wrapper = mountPricing();
    await flushPromises();
    const monthly = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(monthly.price).toEqual({ amount: '$39', period: '/month', chip: null, note: null });

    wrapper.vm.annual = true;
    await wrapper.vm.$nextTick();
    const item = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro');
    expect(item.price).toEqual({
      amount: '$32.5',
      period: '/month',
      chip: { text: '2 months free', color: 'success' },
      note: 'billed $390 a year',
    });
    expect(item._activePriceId).toBe('price_annual');
  });

  it('lays the plan cards three per row by default and four when the tab sets columns: 4', async () => {
    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: true, plans: [planBothPrices], packs: null }];
    wrapper = mountPricing();
    await flushPromises();
    expect(wrapper.vm.planColumns).toEqual({ md: '4' });
    wrapper.unmount();

    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: true, columns: 4, plans: [planBothPrices], packs: null }];
    wrapper = mountPricing();
    await flushPromises();
    expect(wrapper.vm.planColumns).toEqual({ lg: '3' });
  });
});

// ─── Suite: guest CTA — every guest plan routes to signup, not signin (#4675) ─

describe('BillingPricingView — guest CTA routes to signup (free AND paid)', () => {
  let wrapper;
  let store;

  const guestPlans = [
    { id: 'free', title: 'Free', subtitle: 'For starters', highlight: false, badge: null, cta: 'Get started', features: [] },
    { id: 'pro', title: 'Pro', subtitle: 'For pros', highlight: true, badge: null, cta: 'Get Started', features: [], monthlyPriceObject: { id: 'price_pro_m', amount: 39 } },
    // No monthlyPriceObject/annualPriceObject/meta price on purpose: pre-fix,
    // `pricingUnavailable` (`!isFree && !activePriceId`) would have disabled
    // this exact plan's CTA for a guest — the discriminating case for
    // "ctaDisabled must not disable the guest link while prices load" (#4675).
    { id: 'team', title: 'Team', subtitle: 'For teams', highlight: false, badge: null, cta: 'Get Started', features: [] },
  ];

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    sessionStorage.clear();
    pricingState.mode = 'subscription';
    pricingState.plans = guestPlans;
    pricingState.hasPlans = true;
    authState.isLoggedIn = false;
    authState.serverConfig = { billing: { meterMode: false } };
    store = useBillingStore();
    seedStore(store);
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    sessionStorage.clear();
  });

  it('gives the paid plan ctaTo=/signup?redirect=/pricing, same as the free plan', async () => {
    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();
    const items = wrapper.vm.resolvedPlanItems;
    const free = items.find((i) => i.id === 'free');
    const pro = items.find((i) => i.id === 'pro');
    expect(free.cta.to).toEqual({ path: '/signup', query: { redirect: '/pricing' } });
    expect(pro.cta.to).toEqual({ path: '/signup', query: { redirect: '/pricing' } });
  });

  it('never disables a guest CTA even when the plan has no resolvable price yet (discriminating: pre-fix this was disabled)', async () => {
    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();
    const team = wrapper.vm.resolvedPlanItems.find((i) => i.id === 'team');
    expect(team.cta.disabled).toBe(false);
    expect(team.cta.to).toEqual({ path: '/signup', query: { redirect: '/pricing' } });
  });

  it('keeps the free plan CTA label "Sign up" but uses the plan\'s own cta label for a paid guest plan', async () => {
    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();
    const items = wrapper.vm.resolvedPlanItems;
    expect(items.find((i) => i.id === 'free').cta.label).toBe('Sign up');
    expect(items.find((i) => i.id === 'pro').cta.label).toBe('Get Started');
  });

  it('onCtaClick pushes a guest straight to /signup for a PAID plan (defensive fallback — the card itself never emits when cta.to is set)', async () => {
    const push = vi.fn();
    wrapper = mountPricing({ isLoggedIn: false, router: { replace: vi.fn(), push } });
    await flushPromises();

    await wrapper.vm.onCtaClick({ id: 'pro' });

    expect(push).toHaveBeenCalledWith({ path: '/signup', query: { redirect: '/pricing' } });
  });

  it('onCtaClick pushes a guest to /signup for the FREE plan too (collapsed branch)', async () => {
    const push = vi.fn();
    wrapper = mountPricing({ isLoggedIn: false, router: { replace: vi.fn(), push } });
    await flushPromises();

    await wrapper.vm.onCtaClick({ id: 'free' });

    expect(push).toHaveBeenCalledWith({ path: '/signup', query: { redirect: '/pricing' } });
  });
});

describe('BillingPricingView — page head', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    seedStore(useBillingStore());
    pricingState.tabs = null;
    pricingState.header = {};
  });

  it('gives the pricing page its own search title and description from the pricing header', async () => {
    const { createHead } = await import('@unhead/vue/client');
    const { renderSSRHead } = await import('@unhead/vue/server');
    pricingState.header = { title: 'Plans', subtitle: 'Pick one.' };
    const head = createHead();
    const wrapper = mount(BillingPricingView, {
      global: {
        plugins: [vuetify, head],
        mocks: { config: mockConfig, $route: { path: '/pricing', hash: '', query: {} }, $router: { replace: vi.fn(), push: vi.fn() } },
        stubs: componentStubs,
      },
    });
    await flushPromises();
    const { headTags } = await renderSSRHead(head);
    expect(headTags).toMatch(/<title>Plans( \| .+)?<\/title>/);
    expect(headTags).toContain('<meta name="description" content="Pick one.">');
    wrapper.unmount();
    pricingState.header = {};
  });
});

// ─── Suite: only owners and admins can start a plan checkout ────────────────

describe('BillingPricingView — checkout gated on the server ability', () => {
  let wrapper;
  let store;
  let updateAbilities;

  const pricedPlans = [
    { id: 'free', title: 'Free', highlight: false, badge: null, cta: 'Get started', features: [] },
    { id: 'pro', title: 'Pro', highlight: false, badge: null, cta: 'Upgrade', features: [], monthlyPriceObject: { id: 'price_pro', amount: 10 } },
  ];

  beforeEach(async () => {
    ({ updateAbilities } = await import('../../../lib/helpers/ability'));
    setActivePinia(createPinia());
    vi.clearAllMocks();
    pricingState.mode = 'subscription';
    pricingState.tabs = null;
    pricingState.plans = pricedPlans;
    pricingState.hasPlans = true;
    authState.user = { currentOrganization: 'org1' };
    store = useBillingStore();
    seedStore(store);
    vi.spyOn(store, 'createCheckout').mockResolvedValue({ url: 'https://checkout.stripe.com/x' });
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    updateAbilities([]);
    authState.user = null;
  });

  it('member without create BillingCheckout: paid CTA disabled, hint shown, click does not start checkout', async () => {
    updateAbilities([{ action: 'read', subject: 'BillingSubscription' }]);
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
    await flushPromises();

    expect(wrapper.vm.checkoutBlocked).toBe(true);
    expect(wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro').cta.disabled).toBe(true);
    expect(wrapper.find('[data-test="pricing-checkout-blocked"]').exists()).toBe(true);

    await wrapper.vm.onCtaClick({ id: 'pro' });
    expect(store.createCheckout).not.toHaveBeenCalled();
  });

  it('a customer on a paid plan cannot click the Free card', async () => {
    updateAbilities([{ action: 'create', subject: 'BillingCheckout' }]);
    store.subscription = { plan: 'pro', status: 'active' };
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
    await flushPromises();

    const ctaOf = (id) => wrapper.vm.resolvedPlanItems.find((i) => i.id === id).cta;
    expect(ctaOf('pro').label).toBe('Current Plan');
    expect(ctaOf('free')).toMatchObject({ label: 'Get started', disabled: true });
  });

  it('owner or admin with create BillingCheckout: CTA enabled, no hint, click starts checkout', async () => {
    updateAbilities([{ action: 'create', subject: 'BillingCheckout' }]);
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
    await flushPromises();

    expect(wrapper.vm.checkoutBlocked).toBe(false);
    expect(wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro').cta.disabled).toBe(false);
    expect(wrapper.find('[data-test="pricing-checkout-blocked"]').exists()).toBe(false);

    await wrapper.vm.onCtaClick({ id: 'pro' });
    expect(store.createCheckout).toHaveBeenCalledWith('price_pro');
    vi.unstubAllGlobals();
  });

  it('a tab with both plans and packs still renders only the plans grid, whatever the pay right', async () => {
    pricingState.tabs = [{ id: 'plans', label: 'Plans', annualToggle: false, plans: pricedPlans, packs: [{ id: 'p1', units: 10, price: 5 }] }];
    for (const rules of [[{ action: 'create', subject: 'BillingCheckout' }], [{ action: 'read', subject: 'BillingSubscription' }]]) {
      updateAbilities(rules);
      wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
      await flushPromises();
      expect(wrapper.find('[data-test="pricing-plans-grid"]').exists()).toBe(true);
      expect(wrapper.find('[data-test="pricing-packs-grid"]').exists()).toBe(false);
      wrapper.unmount();
      wrapper = null;
    }
  });

  it('re-evaluates when abilities arrive after mount (hard reload)', async () => {
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
    await flushPromises();
    expect(wrapper.vm.checkoutBlocked).toBe(false);

    updateAbilities([{ action: 'read', subject: 'BillingSubscription' }]);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.checkoutBlocked).toBe(true);
    expect(wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro').cta.disabled).toBe(true);
  });

  it('a confirmed downgrade does not start checkout once abilities load and block the member', async () => {
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } } });
    await flushPromises();
    wrapper.vm.pendingDowngrade = { planId: 'pro', priceId: 'price_pro' };
    updateAbilities([{ action: 'read', subject: 'BillingSubscription' }]);
    await wrapper.vm.$nextTick();

    await wrapper.vm.confirmDowngrade();
    expect(store.createCheckout).not.toHaveBeenCalled();
  });

  it('guest keeps the signup CTA even with no pay right', async () => {
    updateAbilities([{ action: 'read', subject: 'BillingPlans' }]);
    authState.user = null;
    wrapper = mountPricing({ isLoggedIn: false });
    await flushPromises();

    expect(wrapper.vm.checkoutBlocked).toBe(false);
    expect(wrapper.vm.resolvedPlanItems.find((i) => i.id === 'pro').cta.to).toMatchObject({ path: '/signup' });
  });

  it('signed-in user without an organization is still sent to /organization-required', async () => {
    updateAbilities([{ action: 'read', subject: 'Organization' }]);
    authState.user = {};
    const router = { replace: vi.fn(), push: vi.fn() };
    wrapper = mountPricing({ serverConfig: { organizations: { enabled: true } }, router });
    await flushPromises();

    expect(wrapper.vm.checkoutBlocked).toBe(false);
    await wrapper.vm.onCtaClick({ id: 'pro' });
    expect(router.push).toHaveBeenCalledWith({ path: '/organization-required' });
  });
});
