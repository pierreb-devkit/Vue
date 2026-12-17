import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useBillingStore, clearExtrasIntentIds, clearExtrasIntentId } from '../stores/billing.store';
import axios from '../../../lib/services/axios';

// Mock axios
vi.mock('../../../lib/services/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Mock analytics helper
const mockCapture = vi.fn();
vi.mock('../../../lib/helpers/analytics', () => ({
  capture: (...args) => mockCapture(...args),
}));

describe('Billing Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    mockCapture.mockClear();
  });

  it('should initialize with default state', () => {
    const store = useBillingStore();
    expect(store.plans).toEqual([]);
    expect(store.subscription).toBeNull();
    expect(store.subscriptionError).toBeNull();
    expect(store.loading).toBe(false);
    // Per-action in-flight counters — all start at 0
    expect(store.usageMeterRequests).toBe(0);
    expect(store.extrasBalanceRequests).toBe(0);
  });

  describe('fetchPlans', () => {
    it('should fetch and set plans', async () => {
      const store = useBillingStore();
      const mockPlans = [
        { id: 'free', name: 'Free' },
        { id: 'pro', name: 'Pro' },
      ];
      axios.get.mockResolvedValueOnce({ data: { data: mockPlans } });
      const result = await store.fetchPlans();
      expect(store.plans).toEqual(mockPlans);
      expect(result).toEqual(mockPlans);
      expect(store.loading).toBe(false);
    });

    it('should set loading to true during fetch', async () => {
      const store = useBillingStore();
      let loadingDuringFetch = false;
      axios.get.mockImplementationOnce(() => {
        loadingDuringFetch = store.loading;
        return Promise.resolve({ data: { data: [] } });
      });
      await store.fetchPlans();
      expect(loadingDuringFetch).toBe(true);
      expect(store.loading).toBe(false);
    });

    it('should call correct API endpoint', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({ data: { data: [] } });
      await store.fetchPlans();
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/billing/plans'));
    });

    it('should propagate fetchPlans error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Network error'));
      await expect(store.fetchPlans()).rejects.toThrow('Network error');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });
  });

  describe('fetchSubscription', () => {
    it('should fetch and set subscription', async () => {
      const store = useBillingStore();
      const mockSub = { plan: 'pro', status: 'active' };
      axios.get.mockResolvedValueOnce({ data: { data: mockSub } });
      const result = await store.fetchSubscription();
      expect(store.subscription).toEqual(mockSub);
      expect(result).toEqual(mockSub);
      expect(store.loading).toBe(false);
    });

    it('should clear subscriptionError on success (P1-1)', async () => {
      const store = useBillingStore();
      store.subscriptionError = 'previous error';
      const mockSub = { plan: 'pro', status: 'active' };
      axios.get.mockResolvedValueOnce({ data: { data: mockSub } });
      await store.fetchSubscription();
      expect(store.subscriptionError).toBeNull();
    });

    it('should call correct API endpoint', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });
      await store.fetchSubscription();
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/billing/subscription'));
    });

    it('should set subscriptionError on failure and keep subscription null (P1-1)', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Network error'));
      await expect(store.fetchSubscription()).rejects.toThrow('Network error');
      expect(store.subscriptionError).toBe('Network error');
      expect(store.subscription).toBeNull();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });

    it('should propagate fetchSubscription error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Failed'));
      await expect(store.fetchSubscription()).rejects.toThrow('Failed');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });
  });

  describe('createCheckout', () => {
    it('should create checkout session and return data', async () => {
      const store = useBillingStore();
      const mockCheckout = { url: 'https://checkout.stripe.com/session123' };
      axios.post.mockResolvedValueOnce({ data: { data: mockCheckout } });
      const result = await store.createCheckout('price_123');
      expect(result).toEqual(mockCheckout);
      expect(store.loading).toBe(false);
      expect(mockCapture).toHaveBeenCalledWith('plan_upgraded', { price_id: 'price_123' });
    });

    it('should send correct payload with priceId and redirect URLs', async () => {
      const store = useBillingStore();
      axios.post.mockResolvedValueOnce({ data: { data: {} } });
      await store.createCheckout('price_abc');
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/billing/checkout'),
        expect.objectContaining({
          priceId: 'price_abc',
          successUrl: expect.stringContaining('/users/billing?success=true'),
          cancelUrl: expect.stringContaining('/pricing?canceled=true'),
        }),
      );
    });

    it('should propagate createCheckout error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockRejectedValueOnce(new Error('Checkout failed'));
      await expect(store.createCheckout('price_123')).rejects.toThrow('Checkout failed');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });

    it('should throw structured error on 409 subscription_already_active (Bonus)', async () => {
      const store = useBillingStore();
      const portalUrl = 'https://billing.stripe.com/portal/sess_abc';
      const axiosError = {
        response: {
          status: 409,
          data: { code: 'subscription_already_active', portalUrl },
        },
      };
      axios.post.mockRejectedValueOnce(axiosError);
      let caught;
      try {
        await store.createCheckout('price_123');
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeDefined();
      expect(caught.code).toBe('subscription_already_active');
      expect(caught.portalUrl).toBe(portalUrl);
      expect(store.loading).toBe(false);
    });

    it('should pass through non-409 errors normally (Bonus)', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const axiosError = { response: { status: 500, data: {} } };
      axios.post.mockRejectedValueOnce(axiosError);
      await expect(store.createCheckout('price_123')).rejects.toEqual(axiosError);
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe('openPortal', () => {
    it('should set loading to true during openPortal', async () => {
      const store = useBillingStore();
      let loadingDuringPortal = false;
      const portalUrl = 'https://billing.stripe.com/session789';
      axios.post.mockImplementationOnce(() => {
        loadingDuringPortal = store.loading;
        return Promise.resolve({ data: { data: { url: portalUrl } } });
      });
      await store.openPortal();
      expect(loadingDuringPortal).toBe(true);
      expect(store.loading).toBe(false);
    });

    it('should call portal endpoint and return the validated URL', async () => {
      const store = useBillingStore();
      const portalUrl = 'https://billing.stripe.com/session456';
      axios.post.mockResolvedValueOnce({ data: { data: { url: portalUrl } } });
      const result = await store.openPortal();
      // openPortal returns the URL — caller is responsible for window.open
      expect(result).toBe(portalUrl);
      expect(store.loading).toBe(false);
    });

    it('should throw when portal URL is missing from API response', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockResolvedValueOnce({ data: { data: {} } });
      await expect(store.openPortal()).rejects.toThrow('Billing portal URL is missing from the API response');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });

    it('should reject non-HTTPS portal URLs', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockResolvedValueOnce({ data: { data: { url: 'http://evil.example.com/portal' } } });
      await expect(store.openPortal()).rejects.toThrow('Stripe URL must use HTTPS');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });

    it('should propagate openPortal error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockRejectedValueOnce(new Error('Portal failed'));
      await expect(store.openPortal()).rejects.toThrow('Portal failed');
      expect(spy).toHaveBeenCalled();
      expect(store.loading).toBe(false);
      spy.mockRestore();
    });

    it('sends an empty object body to POST /portal (not undefined)', async () => {
      const store = useBillingStore();
      const portalUrl = 'https://billing.stripe.com/session/test_123';
      axios.post.mockResolvedValueOnce({ data: { data: { url: portalUrl } } });
      await store.openPortal();
      // Second argument must be {} (empty object), not undefined
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/portal'),
        {},
      );
    });

    it('does NOT mutate window.location (caller is responsible for navigation)', async () => {
      const store = useBillingStore();
      const portalUrl = 'https://billing.stripe.com/session/no_redirect';
      axios.post.mockResolvedValueOnce({ data: { data: { url: portalUrl } } });
      const hrefBefore = window.location.href;
      await store.openPortal();
      // window.location.href must not have changed
      expect(window.location.href).toBe(hrefBefore);
    });
  });

  describe('fetchUsageMeter', () => {
    it('should initialize usageMeter and extrasLedger with default state', () => {
      const store = useBillingStore();
      expect(store.usageMeter).toBeNull();
      expect(store.extrasBalance).toBeNull();
      expect(store.extrasLedger).toEqual({ entries: [], total: 0, page: 1, limit: 20 });
    });

    it('should fetch and set usageMeter from backend payload', async () => {
      const store = useBillingStore();
      const mockMeter = {
        plan: 'pro',
        planVersion: 'v1',
        weekKey: '2026-W18',
        weekResetAt: '2026-05-04T00:00:00Z',
        meterUsed: 1234,
        meterQuota: 8000,
        meterBreakdown: { compute: 800, automation: 434 },
        extrasRemaining: 12500,
        packsAvailable: [],
      };
      axios.get.mockResolvedValueOnce({ data: { data: mockMeter } });
      const result = await store.fetchUsageMeter();
      expect(store.usageMeter).toEqual(mockMeter);
      expect(result).toEqual(mockMeter);
      // Uses per-action flag — global loading is untouched
      expect(store.usageMeterRequests).toBe(0);
      expect(store.loading).toBe(false);
    });

    it('clearAccount forgets the whole account, replies on their way included (#5003)', async () => {
      const store = useBillingStore();
      const initial = JSON.parse(JSON.stringify(store.$state));
      store.plans = [{ id: 'pro' }];
      store.subscription = { plan: 'pro' };
      store.quota = { used: 1 };
      store.usageMeter = { meterUsed: 1 };
      store.extrasBalance = { balance: -200 };
      store.extrasLedger = { entries: [{ id: 'e1' }], total: 1, page: 2, limit: 20 };

      const replies = [];
      axios.get.mockImplementation(() => new Promise((resolve) => { replies.push(resolve); }));
      const pending = [store.fetchSubscription(), store.fetchUsage(), store.fetchUsageMeter(), store.fetchExtrasBalance(), store.fetchExtrasLedger()];
      store.clearAccount();
      replies.forEach((resolve) => resolve({ data: { data: { stale: true } } }));
      await Promise.all(pending);

      expect(store.$state).toEqual({ ...initial, plans: [{ id: 'pro' }] });
    });

    it('clearAccount ignores a late subscription error of the previous user', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      let fail;
      axios.get.mockReturnValueOnce(new Promise((_, reject) => { fail = reject; }));
      const pending = store.fetchSubscription();
      store.clearAccount();
      fail(new Error('late'));
      await expect(pending).rejects.toThrow('late');
      expect(store.subscriptionError).toBeNull();
      spy.mockRestore();
    });

    it('clearAccount drops a reply requested before it, and keeps the next one (#5001)', async () => {
      const store = useBillingStore();
      let replyLate;
      axios.get.mockReturnValueOnce(new Promise((resolve) => { replyLate = resolve; }));
      const late = store.fetchUsageMeter(); // previous user
      store.clearAccount();
      expect(store.usageMeterRequests).toBe(0); // else the next user's gauge skips its own fetch
      axios.get.mockResolvedValueOnce({ data: { data: { meterUsed: 10 } } });
      await store.fetchUsageMeter(); // next user
      replyLate({ data: { data: { meterUsed: 250 } } });
      await late;
      expect(store.usageMeter).toEqual({ meterUsed: 10 });
      expect(store.usageMeterRequests).toBe(0);
      store.clearAccount();
      expect(store.usageMeter).toBeNull();
    });

    it('should set usageMeterRequests > 0 during fetch, 0 after', async () => {
      const store = useBillingStore();
      let flagDuringFetch = false;
      let globalLoadingDuringFetch = false;
      axios.get.mockImplementationOnce(() => {
        flagDuringFetch = store.usageMeterRequests;
        globalLoadingDuringFetch = store.loading;
        return Promise.resolve({ data: { data: {} } });
      });
      await store.fetchUsageMeter();
      expect(flagDuringFetch).toBe(1);
      // Global loading flag must NOT be toggled by fetchUsageMeter
      expect(globalLoadingDuringFetch).toBe(false);
      expect(store.usageMeterRequests).toBe(0);
    });

    it('should call correct API endpoint for fetchUsageMeter', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });
      await store.fetchUsageMeter();
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/billing/usage'));
    });

    it('should propagate fetchUsageMeter error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Meter fetch failed'));
      await expect(store.fetchUsageMeter()).rejects.toThrow('Meter fetch failed');
      expect(spy).toHaveBeenCalled();
      expect(store.usageMeterRequests).toBe(0);
      spy.mockRestore();
    });

    it('parallel fetchUsageMeter and fetchExtrasBalance do not interfere with each other loading flags', async () => {
      const store = useBillingStore();
      let usageFlagDuring = false;
      let extrasFlagDuring = false;
      // Both resolve after a microtask
      axios.get
        .mockImplementationOnce(() => {
          usageFlagDuring = store.usageMeterRequests;
          return Promise.resolve({ data: { data: {} } });
        })
        .mockImplementationOnce(() => {
          extrasFlagDuring = store.extrasBalanceRequests;
          return Promise.resolve({ data: { data: {} } });
        });
      await Promise.all([store.fetchUsageMeter(), store.fetchExtrasBalance()]);
      expect(usageFlagDuring).toBe(1);
      expect(extrasFlagDuring).toBe(1);
      expect(store.usageMeterRequests).toBe(0);
      expect(store.extrasBalanceRequests).toBe(0);
      // Global loading flag must remain false throughout
      expect(store.loading).toBe(false);
    });
  });

  describe('fetchExtrasBalance', () => {
    it('should fetch and set extrasBalance', async () => {
      const store = useBillingStore();
      const mockBalance = { balance: 5000, packsAvailable: [{ id: 'pack_500', credits: 500 }] };
      axios.get.mockResolvedValueOnce({ data: { data: mockBalance } });
      const result = await store.fetchExtrasBalance();
      expect(store.extrasBalance).toEqual(mockBalance);
      expect(result).toEqual(mockBalance);
      expect(store.extrasBalanceRequests).toBe(0);
      expect(store.loading).toBe(false);
    });

    it('should set extrasBalanceRequests > 0 during fetch, 0 after', async () => {
      const store = useBillingStore();
      let flagDuringFetch = false;
      axios.get.mockImplementationOnce(() => {
        flagDuringFetch = store.extrasBalanceRequests;
        return Promise.resolve({ data: { data: {} } });
      });
      await store.fetchExtrasBalance();
      expect(flagDuringFetch).toBe(1);
      expect(store.extrasBalanceRequests).toBe(0);
    });

    it('should call correct API endpoint for fetchExtrasBalance', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });
      await store.fetchExtrasBalance();
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/billing/extras/balance'));
    });

    it('should propagate fetchExtrasBalance error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Balance fetch failed'));
      await expect(store.fetchExtrasBalance()).rejects.toThrow('Balance fetch failed');
      expect(spy).toHaveBeenCalled();
      expect(store.extrasBalanceRequests).toBe(0);
      spy.mockRestore();
    });
  });

  describe('fetchExtrasLedger', () => {
    it('should fetch and set extrasLedger with default pagination', async () => {
      const store = useBillingStore();
      const mockLedger = {
        entries: [{ id: 'tx_1', credits: 500, createdAt: '2026-04-01' }],
        total: 1,
        page: 1,
        limit: 20,
      };
      axios.get.mockResolvedValueOnce({ data: { data: mockLedger } });
      const result = await store.fetchExtrasLedger();
      expect(store.extrasLedger).toEqual(mockLedger);
      expect(result).toEqual(mockLedger);
      expect(store.loading).toBe(false);
    });

    it('should call API endpoint with correct pagination params', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({
        data: { data: { entries: [], total: 0, page: 2, limit: 10 } },
      });
      await store.fetchExtrasLedger({ page: 2, limit: 10 });
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/billing/extras/ledger'),
        expect.objectContaining({ params: { page: 2, limit: 10 } }),
      );
    });

    it('should default to page 1 and limit 20', async () => {
      const store = useBillingStore();
      axios.get.mockResolvedValueOnce({
        data: { data: { entries: [], total: 0, page: 1, limit: 20 } },
      });
      await store.fetchExtrasLedger();
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/billing/extras/ledger'),
        expect.objectContaining({ params: { page: 1, limit: 20 } }),
      );
    });

    it('should propagate fetchExtrasLedger error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValueOnce(new Error('Ledger fetch failed'));
      await expect(store.fetchExtrasLedger()).rejects.toThrow('Ledger fetch failed');
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe('createExtrasCheckout', () => {
    it('should call extras checkout API with correct packId and redirect URLs', async () => {
      const store = useBillingStore();
      const checkoutUrl = 'https://checkout.stripe.com/extras_session123';
      axios.post.mockResolvedValueOnce({ data: { data: { url: checkoutUrl } } });

      const originalLocation = window.location;
      delete window.location;
      window.location = {
        ...originalLocation,
        origin: 'https://app.example.com',
        assign: vi.fn(),
      };

      await store.createExtrasCheckout('pack_500');

      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/billing/extras/checkout'),
        expect.objectContaining({
          packId: 'pack_500',
          successUrl: 'https://app.example.com/users/billing?success=true&type=extras',
          cancelUrl: 'https://app.example.com/pricing?canceled=true&type=extras&pack=pack_500#units',
        }),
      );
      expect(window.location.assign).toHaveBeenCalledWith(checkoutUrl);
      expect(store.loading).toBe(false);

      window.location = originalLocation;
    });

    it('should throw and not redirect when URL is absent in API response', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockResolvedValueOnce({ data: { data: {} } });

      const originalLocation = window.location;
      delete window.location;
      window.location = {
        ...originalLocation,
        origin: 'https://app.example.com',
        assign: vi.fn(),
      };

      await expect(store.createExtrasCheckout('pack_500')).rejects.toThrow('Checkout URL missing in response');
      expect(window.location.assign).not.toHaveBeenCalled();

      window.location = originalLocation;
      spy.mockRestore();
    });

    it('should reject non-HTTPS checkout URLs', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockResolvedValueOnce({ data: { data: { url: 'http://evil.example.com/checkout' } } });

      const originalLocation = window.location;
      delete window.location;
      window.location = {
        ...originalLocation,
        origin: 'https://app.example.com',
        assign: vi.fn(),
      };

      await expect(store.createExtrasCheckout('pack_500')).rejects.toThrow('Stripe URL must use HTTPS');
      expect(window.location.assign).not.toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();

      window.location = originalLocation;
      spy.mockRestore();
    });

    it('should propagate createExtrasCheckout error to caller', async () => {
      const store = useBillingStore();
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockRejectedValueOnce(new Error('Extras checkout failed'));
      await expect(store.createExtrasCheckout('pack_500')).rejects.toThrow('Extras checkout failed');
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });

    describe('intentId wiring', () => {
      let originalLocation;
      beforeEach(() => {
        sessionStorage.clear();
        originalLocation = window.location;
        delete window.location;
        window.location = {
          ...originalLocation,
          origin: 'https://app.example.com',
          assign: vi.fn(),
        };
      });
      afterEach(() => {
        window.location = originalLocation;
        sessionStorage.clear();
      });

      it('generates a UUID, stores it in sessionStorage and forwards it in the request body', async () => {
        const store = useBillingStore();
        axios.post.mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s1' } } });

        await store.createExtrasCheckout('pack_500');

        const body = axios.post.mock.calls[0][1];
        expect(body.intentId).toEqual(expect.any(String));
        // RFC 4122 v4-shaped UUID
        expect(body.intentId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
        expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBe(body.intentId);
      });

      it('reuses the persisted intentId on a subsequent call within the same session', async () => {
        const store = useBillingStore();
        axios.post
          .mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s1' } } })
          .mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s2' } } });

        await store.createExtrasCheckout('pack_500');
        await store.createExtrasCheckout('pack_500');

        const firstBody = axios.post.mock.calls[0][1];
        const secondBody = axios.post.mock.calls[1][1];
        expect(secondBody.intentId).toBe(firstBody.intentId);
      });

      it('uses distinct intentIds for distinct pack ids', async () => {
        const store = useBillingStore();
        axios.post
          .mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s1' } } })
          .mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s2' } } });

        await store.createExtrasCheckout('pack_500');
        await store.createExtrasCheckout('pack_2000');

        const firstBody = axios.post.mock.calls[0][1];
        const secondBody = axios.post.mock.calls[1][1];
        expect(secondBody.intentId).not.toBe(firstBody.intentId);
      });

      it('still generates and sends an intentId when sessionStorage.setItem throws (private browsing / quota)', async () => {
        const store = useBillingStore();
        const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw new Error('QuotaExceededError');
        });
        axios.post.mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s1' } } });

        await expect(store.createExtrasCheckout('pack_500')).resolves.not.toThrow();

        const body = axios.post.mock.calls[0][1];
        expect(body.intentId).toEqual(expect.any(String));
        expect(body.intentId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
        setItemSpy.mockRestore();
      });

      it('still generates and sends an intentId when sessionStorage.getItem throws', async () => {
        const store = useBillingStore();
        const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
          throw new Error('SecurityError');
        });
        axios.post.mockResolvedValueOnce({ data: { data: { url: 'https://checkout.stripe.com/s1' } } });

        await expect(store.createExtrasCheckout('pack_500')).resolves.not.toThrow();

        const body = axios.post.mock.calls[0][1];
        expect(body.intentId).toEqual(expect.any(String));
        getItemSpy.mockRestore();
      });
    });
  });

  describe('clearExtrasIntentIds', () => {
    beforeEach(() => {
      sessionStorage.clear();
    });
    afterEach(() => {
      sessionStorage.clear();
    });

    it('removes only billing.extras.intentId.* keys from sessionStorage', () => {
      sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
      sessionStorage.setItem('billing.extras.intentId.pack_2000', 'uuid-b');
      sessionStorage.setItem('billing.checkout.polling', '{"startedAt":1}');
      sessionStorage.setItem('unrelated', 'keep-me');

      clearExtrasIntentIds();

      expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBeNull();
      expect(sessionStorage.getItem('billing.extras.intentId.pack_2000')).toBeNull();
      expect(sessionStorage.getItem('billing.checkout.polling')).toBe('{"startedAt":1}');
      expect(sessionStorage.getItem('unrelated')).toBe('keep-me');
    });

    it('does not throw when sessionStorage.removeItem throws', () => {
      sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
      const removeSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      expect(() => clearExtrasIntentIds()).not.toThrow();
      removeSpy.mockRestore();
    });

    it('is a no-op when no extras intentId keys are stored', () => {
      sessionStorage.setItem('unrelated', 'keep-me');
      expect(() => clearExtrasIntentIds()).not.toThrow();
      expect(sessionStorage.getItem('unrelated')).toBe('keep-me');
    });
  });

  describe('exhaustedAfterGrant getter', () => {
    it('returns true when plan=free, balance<=0, ledger has signup_grant entry', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(true);
    });

    it('returns true when balance is negative (overdrawn)', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: -5 };
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(true);
    });

    it('returns false when plan is not free', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'growth' };
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when balance is positive', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: 100 };
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when ledger has no signup_grant entry', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: [{ source: 'pack', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when ledger entries are empty', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: [], total: 0, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when subscription is null', () => {
      const store = useBillingStore();
      store.subscription = null;
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when extrasBalance is null', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = null;
      store.extrasLedger = { entries: [{ source: 'signup_grant', amount: 500 }], total: 1, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });

    it('returns false when extrasLedger has no entries (null-safe)', () => {
      const store = useBillingStore();
      store.subscription = { plan: 'free' };
      store.extrasBalance = { balance: 0 };
      store.extrasLedger = { entries: null, total: 0, page: 1, limit: 20 };
      expect(store.exhaustedAfterGrant).toBe(false);
    });
  });

  describe('clearExtrasIntentId (per-pack)', () => {
    beforeEach(() => {
      sessionStorage.clear();
    });
    afterEach(() => {
      sessionStorage.clear();
    });

    it('removes only the targeted pack key, leaves siblings intact', () => {
      sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
      sessionStorage.setItem('billing.extras.intentId.pack_2000', 'uuid-b');
      sessionStorage.setItem('unrelated', 'keep-me');

      clearExtrasIntentId('pack_500');

      expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBeNull();
      expect(sessionStorage.getItem('billing.extras.intentId.pack_2000')).toBe('uuid-b');
      expect(sessionStorage.getItem('unrelated')).toBe('keep-me');
    });

    it('is a no-op when packId is empty / undefined', () => {
      sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
      expect(() => clearExtrasIntentId(undefined)).not.toThrow();
      expect(() => clearExtrasIntentId('')).not.toThrow();
      expect(sessionStorage.getItem('billing.extras.intentId.pack_500')).toBe('uuid-a');
    });

    it('does not throw when sessionStorage.removeItem throws', () => {
      sessionStorage.setItem('billing.extras.intentId.pack_500', 'uuid-a');
      const removeSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });
      expect(() => clearExtrasIntentId('pack_500')).not.toThrow();
      removeSpy.mockRestore();
    });
  });
});
