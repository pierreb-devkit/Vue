import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore, deduceNamesFromEmail } from '../stores/auth.store';
import { useBillingStore } from '../../billing/stores/billing.store';
// The billing entry registers its sign-in hook (meter refresh) on import, as
// main.js does at boot via the `src/modules/*/*.app.js` glob.
import { refreshMeterOnSignin } from '../../billing/billing.app.js';
import { offSignin, onSignin } from '../../../lib/helpers/signinHooks';
import axios from '../../../lib/services/axios';
import config from '../../../lib/services/config';

// Mock config
vi.mock('../../../lib/services/config', async () => {
  const { formatApiUrl } = await import('../../../lib/services/apiUrl.js');
  const api = { protocol: 'http', host: 'localhost', port: '3000', base: 'api', endPoints: { auth: 'auth' } };
  return {
    default: { api, cookie: { prefix: 'devkit' } },
    apiBase: () => formatApiUrl(api),
  };
});

// Mock axios
vi.mock('../../../lib/services/axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

// Mock ability helper
const mockUpdateAbilities = vi.fn();
vi.mock('../../../lib/helpers/ability', () => ({
  updateAbilities: (...args) => mockUpdateAbilities(...args),
}));

// Mock analytics helper
const mockCapture = vi.fn();
const mockIdentify = vi.fn();
const mockReset = vi.fn();
vi.mock('../../../lib/helpers/analytics', () => ({
  capture: (...args) => mockCapture(...args),
  identify: (...args) => mockIdentify(...args),
  reset: (...args) => mockReset(...args),
}));

// Mock attribution helper
const mockGetAttribution = vi.fn(() => null);
vi.mock('../../../lib/helpers/attribution', () => ({
  getAttribution: (...args) => mockGetAttribution(...args),
}));

// Mock referral helper
const mockGetRef = vi.fn(() => null);
const mockClearRef = vi.fn();
vi.mock('../../../lib/helpers/referral', () => ({
  getRef: (...args) => mockGetRef(...args),
  clearRef: (...args) => mockClearRef(...args),
}));

// Mock the other-tabs helper
const mockAnnounceUser = vi.fn();
vi.mock('../lib/userTabs', () => ({ announceUser: (...args) => mockAnnounceUser(...args) }));

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    // Reset mocks — clear axios call history so per-test `toHaveBeenCalledWith`
    // assertions don't see calls from previous tests.
    axios.post.mockReset();
    axios.get.mockReset();
    mockUpdateAbilities.mockClear();
    mockCapture.mockClear();
    mockIdentify.mockClear();
    mockReset.mockClear();
    mockGetAttribution.mockReset().mockReturnValue(null);
  });

  it.each(['token', 'refreshAbilities'])('tells the other tabs which user this page loaded (%s)', async (action) => {
    mockAnnounceUser.mockClear();
    axios.get.mockResolvedValue({ data: { user: { id: 'u1' }, tokenExpiresIn: 1 } });
    await useAuthStore()[action]();
    expect(mockAnnounceUser).toHaveBeenCalledWith({ id: 'u1' });
  });

  it('should initialize with default state', () => {
    const authStore = useAuthStore();
    expect(authStore.auth).toBe(false);
    expect(authStore.user).toBe(null);
    expect(authStore.cookieExpire).toBe(0);
    expect(authStore.serverConfig).toBe(null);
  });

  it('should initialize lockout state', () => {
    const authStore = useAuthStore();
    expect(authStore.lockout).toEqual({ locked: false, retryAfter: 0 });
  });

  it('should have isLoggedIn getter returning false by default', () => {
    const authStore = useAuthStore();
    expect(authStore.isLoggedIn).toBe(false);
  });

  it('should have isLoggedIn getter returning true when cookieExpire is set', () => {
    const authStore = useAuthStore();
    authStore.cookieExpire = Date.now() + 1000;
    expect(authStore.isLoggedIn).toBe(true);
  });

  it('should initialize from localStorage', () => {
    const expireTime = Date.now() + 3600000;
    localStorage.setItem(`${config.cookie.prefix}CookieExpire`, expireTime.toString());

    const authStore = useAuthStore();
    authStore.initFromStorage();

    expect(authStore.cookieExpire).toBe(expireTime.toString());
  });

  it('should clear auth data on signout', async () => {
    const authStore = useAuthStore();

    authStore.auth = true;
    authStore.cookieExpire = Date.now() + 1000;
    authStore.user = { id: '123', email: 'test@example.com' };
    localStorage.setItem(`${config.cookie.prefix}CookieExpire`, '12345');

    axios.post.mockResolvedValueOnce({ data: {} });
    await authStore.signout();

    expect(authStore.auth).toBe(false);
    expect(authStore.cookieExpire).toBe(0);
    expect(authStore.user).toBe(null);
    expect(localStorage.getItem(`${config.cookie.prefix}CookieExpire`)).toBe(null);
  });

  it('should reset the authenticated serverConfig to null on signout (#4540)', async () => {
    // #4538 re-fetches serverConfig authenticated on signin (auth-gated keys
    // such as billing.{enabled,meterMode,equivalences}); signout must
    // downgrade it back to null so it never leaks into the next anonymous
    // session — the mirror image of #4538.
    const authStore = useAuthStore();

    authStore.auth = true;
    authStore.cookieExpire = Date.now() + 1000;
    authStore.user = { id: '123', email: 'test@example.com' };
    authStore.serverConfig = { sign: { in: true, up: true }, billing: { enabled: true, meterMode: true, equivalences: {} } };

    axios.post.mockResolvedValueOnce({ data: {} });
    await authStore.signout();

    expect(authStore.serverConfig).toBe(null);
  });

  it('asks for a full page load once a signed-in user is signed out, not when no user was loaded', async () => {
    const store = useAuthStore();
    axios.post.mockResolvedValue({ data: {} });

    await store.signout(true);
    expect(store.reloadOnNextNavigation).toBe(false);

    for (const silent of [false, true]) {
      store.reloadOnNextNavigation = false;
      store.user = { id: '1' };
      await store.signout(silent);
      expect(store.reloadOnNextNavigation).toBe(true);
    }
  });

  describe('signout backend call', () => {
    it('should call backend signout endpoint with the correct URL (explicit logout — no __silent)', async () => {
      // Explicit user logout: signout() with no arg must NOT set __silent so the
      // "success: Signed out" toast is preserved.
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/signout',
        null,
        { __isRetryRequest: true },
      );
    });

    it('should flag the signout request __silent when called from the 401 side-effect path', async () => {
      // D2 (#4305): the 401 interceptor calls signout(true) — the /signout POST
      // must be marked __silent so the success snackbar is suppressed. A session
      // expiry side-effect must never surface "success: Signed out".
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };

      axios.post.mockResolvedValueOnce({ data: { type: 'success', message: 'Signed out' } });
      await authStore.signout(true);

      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/signout',
        null,
        expect.objectContaining({ __silent: true }),
      );
    });

    it('should NOT flag __silent for an explicit user logout (toast preserved)', async () => {
      // Complement of the D2 test: explicit logout (signout() with no arg or
      // signout(false)) must NOT set __silent, so the success interceptor can
      // show the "success: Signed out" snackbar as expected.
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };

      axios.post.mockResolvedValueOnce({ data: { type: 'success', message: 'Signed out' } });
      await authStore.signout(); // no arg → explicit logout

      const callOptions = axios.post.mock.calls[0][2];
      expect(callOptions).not.toHaveProperty('__silent');
    });

    it('should clear local state even when backend signout rejects', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.cookieExpire = Date.now() + 1000;
      authStore.user = { id: 'u1' };
      authStore.pendingRequests = [{ id: 'r1' }];
      localStorage.setItem(`${config.cookie.prefix}CookieExpire`, '12345');
      // An abandoned post-auth redirect (#4675) must not resurface for the next session.
      localStorage.setItem(`${config.cookie.prefix}PostAuthRedirect`, JSON.stringify({ path: '/pricing', ts: Date.now() }));

      const backendError = new Error('Backend unreachable');
      backendError.response = { status: 500 };
      axios.post.mockRejectedValueOnce(backendError);

      // Must not throw — signout always resolves so the user is never trapped as logged-in.
      // Explicit signout (no arg) → no __silent flag.
      await expect(authStore.signout()).resolves.toBeUndefined();

      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/signout',
        null,
        { __isRetryRequest: true },
      );
      expect(authStore.auth).toBe(false);
      expect(authStore.cookieExpire).toBe(0);
      expect(authStore.user).toBe(null);
      expect(authStore.pendingRequests).toEqual([]);
      expect(localStorage.getItem(`${config.cookie.prefix}CookieExpire`)).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}PostAuthRedirect`)).toBe(null);
      expect(mockUpdateAbilities).toHaveBeenCalledWith([]);
    });

    it('should clear local state when backend signout returns 404 (older backend)', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };

      const notFoundError = new Error('Not found');
      notFoundError.response = { status: 404 };
      axios.post.mockRejectedValueOnce(notFoundError);

      await authStore.signout();

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
    });

    it('restores the router guard contract: post-signout null serverConfig triggers an anonymous re-fetch that gates the meter gauge off (#4540)', async () => {
      // Full chain: signout() nulls serverConfig (this fix) → the router guard's
      // `serverConfig === null` check (app.router.js) re-fetches — simulated here
      // by calling fetchServerConfig() directly, guard-style — against an
      // anonymous response (no `billing` key) → the meter-gauge gating
      // expression used by the sidenav (`serverConfig?.billing?.meterMode === true`)
      // evaluates false, same as #4538's anonymous-config guard.
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };
      authStore.serverConfig = { sign: { in: true, up: true }, billing: { enabled: true, meterMode: true, equivalences: {} } };

      axios.post.mockResolvedValueOnce({ data: {} }); // signout()'s backend call
      await authStore.signout();

      expect(authStore.serverConfig).toBe(null);

      // Guard-style anonymous re-fetch (no billing key in the response).
      axios.get.mockResolvedValueOnce({ data: { data: { sign: { in: true, up: true } } } });
      await authStore.fetchServerConfig();

      expect(authStore.serverConfig).toEqual({ sign: { in: true, up: true } });
      expect(authStore.serverConfig?.billing?.meterMode === true).toBe(false);
    });
  });

  it('should have mail state initialized', () => {
    const authStore = useAuthStore();
    expect(authStore.mail).toEqual({ status: false, message: '' });
  });

  describe('signin', () => {
    it('stays signed out when the signin reply has no user', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { tokenExpiresIn: 1 } });
      await authStore.signin({ email: 'test@test.com', password: 'password' });
      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
    });

    it('should signin successfully and update store', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual(mockResponse.data.user);
      expect(authStore.cookieExpire).toBe(mockResponse.data.tokenExpiresIn);
      expect(localStorage.getItem(`${config.cookie.prefix}UserRoles`)).toBe(null);
    });

    it('should clear lockout on successful signin', async () => {
      const authStore = useAuthStore();
      authStore.lockout = { locked: true, retryAfter: 300 };
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.lockout).toEqual({ locked: false, retryAfter: 0 });
    });

    it('does not persist lastLoginAt to localStorage (nothing reads it)', async () => {
      const authStore = useAuthStore();
      const lastLogin = '2026-03-09T14:30:00Z';
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'], lastLoginAt: lastLogin },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(localStorage.getItem(`${config.cookie.prefix}LastLoginAt`)).toBe(null);
    });

    it('should populate pendingRequests from the signin response', async () => {
      const authStore = useAuthStore();
      const pending = [{ id: 'req-1', organizationId: { name: 'Acme' } }];
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
          pendingRequests: pending,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.pendingRequests).toEqual(pending);
    });

    it('should reset a stale pendingRequests to [] when the signin response omits them', async () => {
      const authStore = useAuthStore();
      authStore.pendingRequests = [{ id: 'stale' }];
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.pendingRequests).toEqual([]);
    });

    it('should handle 423 lockout response', async () => {
      const authStore = useAuthStore();

      const lockoutError = new Error('Account locked');
      lockoutError.response = { status: 423, data: { retryAfter: 300 } };
      axios.post.mockRejectedValueOnce(lockoutError);

      await authStore.signin({ email: 'test@test.com', password: 'wrong' });

      expect(authStore.lockout).toEqual({ locked: true, retryAfter: 300 });
      expect(authStore.auth).toBe(false);
    });

    it('should clear lockout on 423 with missing retryAfter', async () => {
      const authStore = useAuthStore();

      const lockoutError = new Error('Account locked');
      lockoutError.response = { status: 423, data: {} };
      axios.post.mockRejectedValueOnce(lockoutError);

      await authStore.signin({ email: 'test@test.com', password: 'wrong' });

      expect(authStore.lockout).toEqual({ locked: false, retryAfter: 0 });
    });

    it('should handle signin error without logging the credentials/error to the console', async () => {
      const authStore = useAuthStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.post.mockRejectedValueOnce(new Error('Signin failed'));
      await authStore.signin({ email: 'test@test.com', password: 'wrong' });

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
      // The submitted credentials must never reach the console: the axios
      // interceptor surfaces the user-facing message instead.
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    // ── #4261 — fetchUsageMeter called on signin when meterMode is on ────────

    it('calls billingStore.fetchUsageMeter after signin when the post-auth re-fetch returns meterMode true (#4261, #4538)', async () => {
      const authStore = useAuthStore();
      // Anonymous pre-auth config: no auth-gated `billing` key (that key only
      // ever appears once fetchServerConfig() re-runs authenticated below —
      // pre-setting it here, as the old #4261 test did, was unreachable and
      // is exactly what masked #4538).
      authStore.serverConfig = { sign: { in: true, up: true } };

      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };
      axios.post.mockResolvedValueOnce(mockResponse);
      // Post-auth fetchServerConfig() re-fetch: authenticated config now carries billing.
      axios.get.mockResolvedValueOnce({ data: { data: { sign: { in: true, up: true }, billing: { meterMode: true } } } });
      // fetchUsageMeter uses GET /billing/usage — stub to avoid throwing
      axios.get.mockResolvedValue({ data: { data: { meterUsed: 0, meterQuota: 500 } } });

      const billingStore = useBillingStore();
      const fetchUsageMeterSpy = vi.spyOn(billingStore, 'fetchUsageMeter');

      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.serverConfig).toEqual({ sign: { in: true, up: true }, billing: { meterMode: true } });
      expect(fetchUsageMeterSpy).toHaveBeenCalledTimes(1);
    });

    it('does NOT call billingStore.fetchUsageMeter after signin when the post-auth re-fetch returns meterMode false (#4261, #4538)', async () => {
      const authStore = useAuthStore();
      authStore.serverConfig = { sign: { in: true, up: true } };

      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };
      axios.post.mockResolvedValueOnce(mockResponse);
      axios.get.mockResolvedValueOnce({ data: { data: { sign: { in: true, up: true }, billing: { meterMode: false } } } });

      const billingStore = useBillingStore();
      const fetchUsageMeterSpy = vi.spyOn(billingStore, 'fetchUsageMeter');

      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(authStore.serverConfig).toEqual({ sign: { in: true, up: true }, billing: { meterMode: false } });
      expect(fetchUsageMeterSpy).not.toHaveBeenCalled();
    });

    it('does NOT call billingStore.fetchUsageMeter and leaves serverConfig null when the post-auth re-fetch fails (#4261, #4538)', async () => {
      const authStore = useAuthStore();
      authStore.serverConfig = { sign: { in: true, up: true } };

      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };
      axios.post.mockResolvedValueOnce(mockResponse);
      axios.get.mockRejectedValueOnce(new Error('Network error'));

      const billingStore = useBillingStore();
      const fetchUsageMeterSpy = vi.spyOn(billingStore, 'fetchUsageMeter');

      await expect(authStore.signin({ email: 'test@test.com', password: 'password' })).resolves.not.toThrow();

      // Failure semantics unchanged (decision 2026-08-04): fetchServerConfig()
      // sets serverConfig=null on failure — no keep-previous-value fallback.
      expect(authStore.serverConfig).toBe(null);
      expect(fetchUsageMeterSpy).not.toHaveBeenCalled();
    });

    it('does NOT call billingStore.fetchUsageMeter when the billing module registered no sign-in hook (module off)', async () => {
      offSignin('billing-meter-refresh');
      try {
        const authStore = useAuthStore();
        authStore.serverConfig = { sign: { in: true, up: true } };
        axios.post.mockResolvedValueOnce({
          data: { user: { id: '123', email: 'test@test.com', roles: ['user'] }, tokenExpiresIn: Date.now() + 3600000 },
        });
        axios.get.mockResolvedValueOnce({ data: { data: { sign: { in: true, up: true }, billing: { meterMode: true } } } });

        const fetchUsageMeterSpy = vi.spyOn(useBillingStore(), 'fetchUsageMeter');

        await authStore.signin({ email: 'test@test.com', password: 'password' });

        expect(authStore.serverConfig.billing.meterMode).toBe(true);
        expect(fetchUsageMeterSpy).not.toHaveBeenCalled();
      } finally {
        onSignin('billing-meter-refresh', refreshMeterOnSignin);
      }
    });
  });

  describe('applySession', () => {
    it('writes the expiry (state + localStorage), the user and the auth flag', () => {
      const authStore = useAuthStore();
      authStore.applySession({ user: { id: 'u1' }, tokenExpiresIn: 1234 });
      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual({ id: 'u1' });
      expect(authStore.cookieExpire).toBe(1234);
      expect(localStorage.getItem(`${config.cookie.prefix}CookieExpire`)).toBe('1234');
    });

    it('keeps the user when the reply carries only an expiry', () => {
      const authStore = useAuthStore();
      authStore.user = { id: 'u1' };
      authStore.applySession({ tokenExpiresIn: 99 });
      expect(authStore.user).toEqual({ id: 'u1' });
      expect(authStore.cookieExpire).toBe(99);
    });

    it('keeps the expiry when the reply carries only a user', () => {
      const authStore = useAuthStore();
      authStore.cookieExpire = 42;
      authStore.applySession({ user: { id: 'u2' } });
      expect(authStore.user).toEqual({ id: 'u2' });
      expect(authStore.cookieExpire).toBe(42);
      expect(localStorage.getItem(`${config.cookie.prefix}CookieExpire`)).toBeNull();
    });

    it('is a no-op on an empty reply', () => {
      const authStore = useAuthStore();
      authStore.applySession();
      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBeNull();
    });
  });

  describe('clearLockout', () => {
    it('should reset lockout state', () => {
      const authStore = useAuthStore();
      authStore.lockout = { locked: true, retryAfter: 120 };

      authStore.clearLockout();

      expect(authStore.lockout).toEqual({ locked: false, retryAfter: 0 });
    });
  });

  describe('signup', () => {
    it('rejects and stays signed out when the signup reply has no user', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { tokenExpiresIn: 1 } });
      await expect(authStore.signup({ email: 'new@test.com', password: 'password' })).rejects.toThrow('signup reply carries no user');
      expect(authStore.auth).toBe(false);
    });

    it('returns the reply with joined + organization intact so the view can say "joined" (invite signup)', async () => {
      const authStore = useAuthStore();
      const organization = { id: 'org1', name: 'Acme Inc' };
      axios.post.mockResolvedValueOnce({
        data: { user: { id: '456', email: 'new@test.com', roles: ['user'] }, tokenExpiresIn: Date.now() + 3600000, organization, joined: true },
      });
      const result = await authStore.signup({ email: 'new@test.com', password: 'password123', inviteToken: 'tok' });
      expect(result.joined).toBe(true);
      expect(result.organization).toEqual(organization);
    });

    it('includes attribution in the POST payload when captured for this session (#4520)', async () => {
      const authStore = useAuthStore();
      const attribution = { landingPath: '/pricing', utmSource: 'newsletter' };
      mockGetAttribution.mockReturnValue(attribution);
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      const body = axios.post.mock.calls[0][1];
      expect(body.attribution).toEqual(attribution);
    });

    it('sends the captured referral code as ref and clears it after signup (#4754)', async () => {
      const authStore = useAuthStore();
      mockGetRef.mockReturnValue('code123');
      axios.post.mockResolvedValueOnce({ data: { user: { id: '456', email: 'new@test.com', roles: ['user'] }, tokenExpiresIn: Date.now() + 3600000 } });
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(axios.post.mock.calls[0][1].ref).toBe('code123');
      expect(mockClearRef).toHaveBeenCalledTimes(1);
      mockGetRef.mockReturnValue(null);
    });

    it('omits ref from the payload and keeps the code when signup fails (#4754)', async () => {
      const authStore = useAuthStore();
      mockClearRef.mockClear();
      axios.post.mockResolvedValueOnce({ data: { user: { id: '1', roles: ['user'] }, tokenExpiresIn: 1 } });
      await authStore.signup({ email: 'a@test.com', password: 'password123' });
      expect(axios.post.mock.calls[0][1]).not.toHaveProperty('ref');

      mockGetRef.mockReturnValue('code123');
      mockClearRef.mockClear();
      axios.post.mockRejectedValueOnce({ response: { status: 422, data: {} } });
      await authStore.signup({ email: 'b@test.com', password: 'password123' }).catch(() => {});
      expect(mockClearRef).not.toHaveBeenCalled();
      mockGetRef.mockReturnValue(null);
    });

    it('omits attribution from the POST payload when none was captured (#4520)', async () => {
      const authStore = useAuthStore();
      mockGetAttribution.mockReturnValue(null);
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      const body = axios.post.mock.calls[0][1];
      expect(body).not.toHaveProperty('attribution');
    });

    it('should signup successfully and update store', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual(mockResponse.data.user);
      expect(authStore.cookieExpire).toBe(mockResponse.data.tokenExpiresIn);
      expect(localStorage.getItem(`${config.cookie.prefix}UserRoles`)).toBe(null);
    });

    it('should capture signup_completed event on success', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(mockCapture).toHaveBeenCalledWith('signup_completed', { email: 'new@test.com' });
    });

    it('should not capture signup_completed on failure', async () => {
      const authStore = useAuthStore();

      axios.post.mockRejectedValueOnce(new Error('Signup failed'));
      await expect(authStore.signup({ email: 'new@test.com', password: 'password' })).rejects.toThrow('Signup failed');

      expect(mockCapture).not.toHaveBeenCalled();
    });

    it('should handle signup error', async () => {
      const authStore = useAuthStore();

      axios.post.mockRejectedValueOnce(new Error('Signup failed'));
      await expect(authStore.signup({ email: 'new@test.com', password: 'password' })).rejects.toThrow('Signup failed');

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
    });

    it('re-fetches serverConfig after a successful signup so auth-gated keys are present for the session (#4538)', async () => {
      const authStore = useAuthStore();
      const fetchServerConfigSpy = vi.spyOn(authStore, 'fetchServerConfig').mockResolvedValue(null);

      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(fetchServerConfigSpy).toHaveBeenCalledTimes(1);
    });

    it('does NOT re-fetch serverConfig when signup fails (#4538)', async () => {
      const authStore = useAuthStore();
      const fetchServerConfigSpy = vi.spyOn(authStore, 'fetchServerConfig').mockResolvedValue(null);

      axios.post.mockRejectedValueOnce(new Error('Signup failed'));
      await expect(authStore.signup({ email: 'new@test.com', password: 'password' })).rejects.toThrow('Signup failed');

      expect(fetchServerConfigSpy).not.toHaveBeenCalled();
    });
  });

  describe('token', () => {
    it('stays signed out when the token reply has no user', async () => {
      const authStore = useAuthStore();
      axios.get.mockResolvedValueOnce({ data: { tokenExpiresIn: 1 } });
      await authStore.token();
      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
    });

    it('should refresh token successfully and update store', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '789', email: 'token@test.com', roles: ['user', 'admin'] },
          tokenExpiresIn: Date.now() + 7200000,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.token();

      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual(mockResponse.data.user);
      expect(authStore.cookieExpire).toBe(mockResponse.data.tokenExpiresIn);
      expect(localStorage.getItem(`${config.cookie.prefix}UserRoles`)).toBe(null);
    });

    it('does not persist lastLoginAt on token refresh (nothing reads it)', async () => {
      const authStore = useAuthStore();
      const lastLogin = '2026-03-09T10:00:00Z';
      const mockResponse = {
        data: {
          user: { id: '789', email: 'token@test.com', roles: ['user'], lastLoginAt: lastLogin },
          tokenExpiresIn: Date.now() + 7200000,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.token();

      expect(localStorage.getItem(`${config.cookie.prefix}LastLoginAt`)).toBe(null);
    });

    it('should populate pendingRequests from the token response (soft-refresh superset)', async () => {
      const authStore = useAuthStore();
      const pending = [{ id: 'req-1', organizationId: { name: 'Acme' } }];
      axios.get.mockResolvedValueOnce({
        data: { user: { id: '789', roles: ['user'] }, tokenExpiresIn: Date.now() + 7200000, pendingRequests: pending },
      });

      await authStore.token();

      expect(authStore.pendingRequests).toEqual(pending);
    });

    it('should clear a stale pendingRequests when the token response omits them', async () => {
      const authStore = useAuthStore();
      authStore.pendingRequests = [{ id: 'stale' }];
      axios.get.mockResolvedValueOnce({ data: { user: { id: '789', roles: ['user'] }, tokenExpiresIn: 1 } });

      await authStore.token();

      expect(authStore.pendingRequests).toEqual([]);
    });

    it('should handle token refresh error without logging to the console', async () => {
      const authStore = useAuthStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce(new Error('Token refresh failed'));
      await authStore.token();

      expect(authStore.auth).toBe(false);
      // Token refresh failure is swallowed silently; the error object (which can
      // carry request/response internals) must not be logged to the console.
      expect(consoleErrorSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('forgot', () => {
    it('should send forgot password request and update mail state', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: { data: { status: true }, message: 'Reset email sent' },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.forgot({ email: 'forgot@test.com' });

      expect(authStore.mail.status).toBe(true);
      expect(authStore.mail.message).toBe('Reset email sent');
    });

    it('does not report a send failure when the reply shape is unexpected', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: {} });

      await expect(authStore.forgot({ email: 'forgot@test.com' })).resolves.toBeUndefined();
    });

    it('should handle forgot password error', async () => {
      const authStore = useAuthStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.post.mockRejectedValueOnce(new Error('Forgot password failed'));
      await expect(authStore.forgot({ email: 'forgot@test.com' })).rejects.toThrow('Could not send the reset link. Please try again.');

      expect(authStore.mail.status).toBe(false);
      // The submitted email must never be logged to the console.
      expect(consoleErrorSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('reset', () => {
    it('should reset password successfully and update store', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '999', email: 'reset@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.reset({ token: 'resettoken', password: 'newpassword' });

      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual(mockResponse.data.user);
      expect(authStore.cookieExpire).toBe(mockResponse.data.tokenExpiresIn);
      expect(localStorage.getItem(`${config.cookie.prefix}UserRoles`)).toBe(null);
    });

    it('does not report a completed reset as failed when local storage throws', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { user: { id: '1', roles: ['user'] }, tokenExpiresIn: 1 } });
      const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(authStore.reset({ token: 't', newPassword: 'p' })).resolves.toBeUndefined();
      // The storage failure is logged by its message only, never the payload.
      expect(errSpy).toHaveBeenCalledWith('Reset succeeded but local session update failed', 'quota');

      setItem.mockRestore();
      errSpy.mockRestore();
    });

    it('does not report a completed reset as failed when the reply has no user', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { tokenExpiresIn: 1 } });
      const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      await expect(authStore.reset({ token: 't', newPassword: 'p' })).resolves.toBeUndefined();
      expect(errSpy).toHaveBeenCalledWith('Reset succeeded but local session update failed', expect.any(String));
      expect(authStore.auth).toBe(false);

      errSpy.mockRestore();
    });

    it('should handle reset password error', async () => {
      const authStore = useAuthStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.post.mockRejectedValueOnce(new Error('Reset failed'));
      await expect(authStore.reset({ token: 'resettoken', password: 'newpassword' })).rejects.toThrow('Could not reset your password. Please try again.');

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
      // The submitted reset token + new password must never be logged.
      expect(consoleErrorSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('forgot / reset failure reporting', () => {
    it('marks the forgot and reset requests __silent (the views show the outcome inline)', async () => {
      const authStore = useAuthStore();
      axios.post.mockRejectedValueOnce(new Error('x')).mockRejectedValueOnce(new Error('y'));

      await authStore.forgot({ email: 'a@test.com' }).catch(() => {});
      await authStore.reset({ token: 't', newPassword: 'p' }).catch(() => {});

      expect(axios.post).toHaveBeenNthCalledWith(1, expect.stringContaining('/forgot'), expect.anything(), expect.objectContaining({ __silent: true }));
      expect(axios.post).toHaveBeenNthCalledWith(2, expect.stringContaining('/reset'), expect.anything(), expect.objectContaining({ __silent: true }));
    });

    it('reset re-throws the API reason (description) without the request payload', async () => {
      const authStore = useAuthStore();
      // Real API error body shape: HTTP title in `message`, reason in `description`.
      const err = Object.assign(new Error('Request failed'), {
        config: { data: JSON.stringify({ token: 'secret-token', newPassword: 'secret-pass' }) },
        response: { status: 400, data: { type: 'error', message: 'Bad Request', code: 400, status: 400, description: 'Password reset token is invalid or has expired.' } },
      });
      axios.post.mockRejectedValueOnce(err);

      const thrown = await authStore.reset({ token: 'secret-token', newPassword: 'secret-pass' }).catch((e) => e);

      expect(thrown).toBeInstanceOf(Error);
      expect(thrown).not.toBe(err);
      expect(thrown.message).toBe('Password reset token is invalid or has expired.');
      expect(JSON.stringify({ ...thrown, message: thrown.message })).not.toMatch(/secret/);
    });

    it('forgot re-throws a fixed message, never the server text or the payload', async () => {
      const authStore = useAuthStore();
      const err = Object.assign(new Error('Request failed'), {
        config: { data: JSON.stringify({ email: 'private@test.com' }) },
        response: { status: 422, data: { type: 'error', message: 'Unprocessable Entity', code: 422, status: 422, description: 'No account with that email has been found' } },
      });
      axios.post.mockRejectedValueOnce(err);

      const thrown = await authStore.forgot({ email: 'private@test.com' }).catch((e) => e);

      expect(thrown).not.toBe(err);
      expect(thrown.message).toBe('Could not send the reset link. Please try again.');
      expect(JSON.stringify({ ...thrown, message: thrown.message })).not.toMatch(/private@test\.com/);
    });
  });

  describe('fetchServerConfig', () => {
    it('should fetch server config and update state', async () => {
      const authStore = useAuthStore();
      const mockResponse = { data: { data: { sign: { in: true, up: false } } } };

      axios.get.mockResolvedValueOnce(mockResponse);
      const result = await authStore.fetchServerConfig();

      expect(result).toEqual({ sign: { in: true, up: false } });
      expect(authStore.serverConfig).toEqual({ sign: { in: true, up: false } });
    });

    it('should return null when response shape is invalid', async () => {
      const authStore = useAuthStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });

      const result = await authStore.fetchServerConfig();
      expect(result).toBe(null);
      expect(authStore.serverConfig).toBe(null);
    });

    it('should return null and reset state on error', async () => {
      const authStore = useAuthStore();
      axios.get.mockRejectedValueOnce(new Error('Network error'));

      const result = await authStore.fetchServerConfig();
      expect(result).toBe(null);
      expect(authStore.serverConfig).toBe(null);
    });
  });

  describe('authStatus getter', () => {
    it('should return the status', () => {
      const authStore = useAuthStore();
      expect(authStore.authStatus).toBe(null);
    });
  });

  describe('CASL abilities', () => {
    it('should call updateAbilities on signin when abilities are present', async () => {
      const authStore = useAuthStore();
      const mockAbilities = [{ action: 'read', subject: 'Article' }];
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
          abilities: mockAbilities,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(mockUpdateAbilities).toHaveBeenCalledWith(mockAbilities);
    });

    it('should not call updateAbilities on signin when abilities are absent', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(mockUpdateAbilities).not.toHaveBeenCalled();
    });

    it('should call updateAbilities on token refresh when abilities are present', async () => {
      const authStore = useAuthStore();
      const mockAbilities = [{ action: 'manage', subject: 'all' }];
      const mockResponse = {
        data: {
          user: { id: '789', email: 'token@test.com', roles: ['admin'] },
          tokenExpiresIn: Date.now() + 7200000,
          abilities: mockAbilities,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.token();

      expect(mockUpdateAbilities).toHaveBeenCalledWith(mockAbilities);
    });

    it('should not call updateAbilities on token refresh when abilities are absent', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '789', email: 'token@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 7200000,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.token();

      expect(mockUpdateAbilities).not.toHaveBeenCalled();
    });

    it('should refresh abilities and update user on refreshAbilities', async () => {
      const authStore = useAuthStore();
      const mockAbilities = [{ action: 'read', subject: 'Post' }];
      const mockUser = { id: '123', email: 'test@test.com' };
      const mockResponse = {
        data: {
          user: mockUser,
          abilities: mockAbilities,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.refreshAbilities();

      expect(mockUpdateAbilities).toHaveBeenCalledWith(mockAbilities);
      expect(authStore.user).toEqual(mockUser);
    });

    it('identifies the user on refreshAbilities when none was in memory (session restore)', async () => {
      const authStore = useAuthStore();
      mockIdentify.mockClear();
      axios.get.mockResolvedValueOnce({
        data: { user: { id: 'u9', email: 'jane.roe@test.com', firstName: 'Jane', lastName: 'Roe' }, abilities: [] },
      });
      await authStore.refreshAbilities();

      expect(mockIdentify).toHaveBeenCalledTimes(1);
      expect(mockIdentify).toHaveBeenCalledWith('u9', { email: 'jane.roe@test.com', name: 'Jane Roe' });
    });

    it('does not identify on refreshAbilities when a user is already in memory', async () => {
      const authStore = useAuthStore();
      authStore.user = { id: 'u9', email: 'jane@test.com' };
      mockIdentify.mockClear();
      axios.get.mockResolvedValueOnce({ data: { user: { id: 'u9', email: 'jane@test.com' }, abilities: [] } });
      await authStore.refreshAbilities();

      expect(mockIdentify).not.toHaveBeenCalled();
    });

    it('does not identify when the refreshAbilities response is stale after signout', async () => {
      const authStore = useAuthStore();
      mockIdentify.mockClear();
      let resolveGet;
      axios.get.mockImplementationOnce(() => new Promise((resolve) => { resolveGet = resolve; }));
      axios.post.mockResolvedValueOnce({ data: {} });

      const refreshPromise = authStore.refreshAbilities();
      await authStore.signout();
      resolveGet({ data: { user: { id: 'ghost', email: 'g@test.com' }, abilities: [] } });
      await refreshPromise;

      expect(mockIdentify).not.toHaveBeenCalled();
    });

    it('should not call updateAbilities on refreshAbilities when abilities are absent', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '123', email: 'test@test.com' },
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.refreshAbilities();

      expect(mockUpdateAbilities).not.toHaveBeenCalled();
      expect(authStore.user).toEqual(mockResponse.data.user);
    });

    it('should not update user on refreshAbilities when user is absent', async () => {
      const authStore = useAuthStore();
      authStore.user = { id: 'original' };
      const mockAbilities = [{ action: 'read', subject: 'Post' }];
      const mockResponse = {
        data: {
          abilities: mockAbilities,
        },
      };

      axios.get.mockResolvedValueOnce(mockResponse);
      await authStore.refreshAbilities();

      expect(mockUpdateAbilities).toHaveBeenCalledWith(mockAbilities);
      expect(authStore.user).toEqual({ id: 'original' });
    });

    it('should signout and rethrow when refreshAbilities fails', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: '123' };
      authStore.cookieExpire = Date.now() + 1000;

      axios.get.mockRejectedValueOnce(new Error('Token refresh failed'));
      await expect(authStore.refreshAbilities()).rejects.toThrow('Token refresh failed');

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
      expect(authStore.cookieExpire).toBe(0);
      expect(mockUpdateAbilities).toHaveBeenCalledWith([]);
    });

    it('should clear abilities on signout', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: '123' };

      await authStore.signout();

      expect(mockUpdateAbilities).toHaveBeenCalledWith([]);
    });
  });

  describe('deduceNamesFromEmail', () => {
    it('should deduce firstName and lastName from dotted email', () => {
      const result = deduceNamesFromEmail('john.doe@example.com');
      expect(result).toEqual({ firstName: 'John', lastName: 'Doe' });
    });

    it('should return empty strings when local part has no alpha characters', () => {
      const result = deduceNamesFromEmail('123456@example.com');
      expect(result).toEqual({ firstName: '', lastName: '' });
    });

    it('should return empty strings for a missing or empty email', () => {
      expect(deduceNamesFromEmail(undefined)).toEqual({ firstName: '', lastName: '' });
      expect(deduceNamesFromEmail('@example.com')).toEqual({ firstName: '', lastName: '' });
    });
  });

  describe('signup name deduction', () => {
    it('should deduce names from dotted email when firstName and lastName are not provided', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'jane.smith@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'jane.smith@test.com', password: 'password123' });

      // Assert the meaningful thing: the POSTed body contains the deduced names
      const body = axios.post.mock.calls[0][1];
      expect(body.firstName).toBe('Jane');
      expect(body.lastName).toBe('Smith');
    });

    it('should keep the names the user typed instead of deducing them', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({
        data: { user: { id: '457', email: 'jane.smith@test.com', roles: ['user'] }, tokenExpiresIn: Date.now() + 3600000 },
      });
      await authStore.signup({ email: 'jane.smith@test.com', password: 'password123', firstName: 'J' });

      const body = axios.post.mock.calls[0][1];
      expect(body.firstName).toBe('J');
      expect(body.lastName).toBeUndefined();
    });
  });

  describe('verifyEmail', () => {
    it('should call verify-email endpoint and return response data', async () => {
      const authStore = useAuthStore();
      const mockResponse = { data: { message: 'Email verified successfully' } };

      axios.post.mockResolvedValueOnce(mockResponse);
      const result = await authStore.verifyEmail('some-verification-token');

      expect(result).toEqual({ message: 'Email verified successfully' });
      expect(axios.post).toHaveBeenLastCalledWith(expect.stringContaining('/verify-email/some-verification-token'), null, { __silent: true });
    });

    it('should propagate error when verify-email fails', async () => {
      const authStore = useAuthStore();

      axios.post.mockRejectedValueOnce(new Error('Invalid token'));
      await expect(authStore.verifyEmail('bad-token')).rejects.toThrow('Invalid token');
    });
  });

  describe('suggestedJoin', () => {
    it('should initialize suggestedJoin as null', () => {
      const authStore = useAuthStore();
      expect(authStore.suggestedJoin).toBe(null);
    });

    it('setSuggestedJoin sets state', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });
      expect(authStore.suggestedJoin).toEqual({ orgId: 'o1', orgName: 'Acme' });
    });

    it('dismissSuggestedJoin clears state', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });
      authStore.dismissSuggestedJoin();
      expect(authStore.suggestedJoin).toBe(null);
    });

    it('dismissSuggestedJoin removes persisted localStorage key', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });
      authStore.dismissSuggestedJoin();
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('signout clears suggestedJoin', async () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      expect(authStore.suggestedJoin).toBe(null);
    });

    it('signout removes suggestedJoin from localStorage', async () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('signup with suggestedJoin in response sets state', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
          suggestedJoin: { orgId: 'org-x', orgName: 'Org X' },
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(authStore.suggestedJoin).toEqual({ orgId: 'org-x', orgName: 'Org X' });
    });

    it('signup without suggestedJoin in response leaves state null', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(authStore.suggestedJoin).toBe(null);
    });

    it('signup with null suggestedJoin in response leaves state null', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: '456', email: 'new@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
          suggestedJoin: null,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(authStore.suggestedJoin).toBe(null);
    });

    it('setSuggestedJoin persists to localStorage', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });
      const stored = JSON.parse(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`));
      expect(stored).toEqual({ orgId: 'o1', orgName: 'Acme' });
    });

    it('initFromStorage restores suggestedJoin from localStorage', () => {
      localStorage.setItem(`${config.cookie.prefix}SuggestedJoin`, JSON.stringify({ orgId: 'o1', orgName: 'Acme' }));
      const authStore = useAuthStore();
      authStore.initFromStorage();
      expect(authStore.suggestedJoin).toEqual({ orgId: 'o1', orgName: 'Acme' });
    });

    it('initFromStorage does not throw on corrupt suggestedJoin, leaves state null, removes bad key', () => {
      localStorage.setItem(`${config.cookie.prefix}SuggestedJoin`, '{not valid json{{');
      const authStore = useAuthStore();
      expect(() => authStore.initFromStorage()).not.toThrow();
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('setSuggestedJoin ignores non-object payloads and does not touch state or localStorage', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin('garbage');
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);

      authStore.setSuggestedJoin(true);
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);

      authStore.setSuggestedJoin(null);
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('setSuggestedJoin still works correctly for valid object payloads', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1', orgName: 'Acme' });
      expect(authStore.suggestedJoin).toEqual({ orgId: 'o1', orgName: 'Acme' });
      const stored = JSON.parse(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`));
      expect(stored).toEqual({ orgId: 'o1', orgName: 'Acme' });
    });

    it('setSuggestedJoin ignores arrays even though they pass typeof object', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin(['o1', 'Acme']);
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('setSuggestedJoin ignores objects missing orgId or orgName string fields', () => {
      const authStore = useAuthStore();
      authStore.setSuggestedJoin({ orgId: 'o1' }); // missing orgName
      expect(authStore.suggestedJoin).toBe(null);
      authStore.setSuggestedJoin({ orgName: 'Acme' }); // missing orgId
      expect(authStore.suggestedJoin).toBe(null);
      authStore.setSuggestedJoin({ orgId: 42, orgName: 'Acme' }); // non-string orgId
      expect(authStore.suggestedJoin).toBe(null);
      authStore.setSuggestedJoin({ orgId: '', orgName: 'Acme' }); // empty orgId
      expect(authStore.suggestedJoin).toBe(null);
    });

    it('initFromStorage drops malformed-but-parseable localStorage values (array/missing fields) and removes the key', () => {
      // Valid JSON but wrong shape — should not restore state
      localStorage.setItem(`${config.cookie.prefix}SuggestedJoin`, JSON.stringify(['o1', 'Acme']));
      const authStore = useAuthStore();
      authStore.initFromStorage();
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });

    it('initFromStorage drops object missing required string fields and removes the key', () => {
      localStorage.setItem(`${config.cookie.prefix}SuggestedJoin`, JSON.stringify({ orgId: 'o1' }));
      const authStore = useAuthStore();
      authStore.initFromStorage();
      expect(authStore.suggestedJoin).toBe(null);
      expect(localStorage.getItem(`${config.cookie.prefix}SuggestedJoin`)).toBe(null);
    });
  });

  describe('resendVerification', () => {
    it('should call resend-verification endpoint and return response data', async () => {
      const authStore = useAuthStore();
      const mockResponse = { data: { message: 'Verification email sent' } };

      axios.post.mockResolvedValueOnce(mockResponse);
      const result = await authStore.resendVerification();

      expect(result).toEqual({ message: 'Verification email sent' });
    });

    it('should propagate error when resend-verification fails', async () => {
      const authStore = useAuthStore();

      axios.post.mockRejectedValueOnce(new Error('Not authenticated'));
      await expect(authStore.resendVerification()).rejects.toThrow('Not authenticated');
    });
  });

  describe('auth store — invite token relay', () => {
    it('signup appends inviteToken as a query param and omits it from the body', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { user: { id: '1', roles: ['user'], email: 'a@b.co' }, tokenExpiresIn: 10 } });
      await authStore.signup({ email: 'a@b.co', password: 'x', inviteToken: 'tok123' });
      const [url, body] = axios.post.mock.calls[0];
      expect(url).toContain('/signup?inviteToken=tok123');
      expect(body).not.toHaveProperty('inviteToken');
    });

    it('signup without inviteToken posts to a plain /signup URL', async () => {
      const authStore = useAuthStore();
      axios.post.mockResolvedValueOnce({ data: { user: { id: '1', roles: ['user'], email: 'a@b.co' }, tokenExpiresIn: 10 } });
      await authStore.signup({ email: 'a@b.co', password: 'x' });
      expect(axios.post.mock.calls[0][0]).toMatch(/\/signup$/);
    });

    it('verifyInvite hits the canonical /api/invitations/verify (NOT the legacy /auth/invitations alias)', async () => {
      const authStore = useAuthStore();
      axios.get.mockResolvedValueOnce({ data: { data: { valid: true, email: 'a@b.co' } } });
      const r = await authStore.verifyInvite('tok123');
      expect(axios.get).toHaveBeenCalledWith(expect.stringMatching(/\/api\/invitations\/verify\/tok123$/));
      expect(axios.get).not.toHaveBeenCalledWith(expect.stringContaining('/auth/invitations/'));
      expect(r).toEqual({ valid: true, email: 'a@b.co' });
    });

    it('verifyInvite returns { valid: false, email: null, organization: null } when the API rejects', async () => {
      const authStore = useAuthStore();
      axios.get.mockRejectedValueOnce(new Error('Not found'));
      const r = await authStore.verifyInvite('bad-token');
      expect(r).toEqual({ valid: false, email: null, organization: null });
    });
  });

  describe('PostHog analytics', () => {
    it('should call identify helper on signin with user data', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: 'u1', email: 'test@test.com', firstName: 'John', lastName: 'Doe', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'test@test.com', password: 'password' });

      expect(mockIdentify).toHaveBeenCalledWith('u1', { email: 'test@test.com', name: 'John Doe' });
    });

    it('should call identify helper with _id fallback and partial name', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { _id: 'u2', email: 'jane@test.com', firstName: 'Jane', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'jane@test.com', password: 'password' });

      expect(mockIdentify).toHaveBeenCalledWith('u2', { email: 'jane@test.com', name: 'Jane' });
    });

    it('should deduce name from email when firstName and lastName are missing on signin', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: 'u3', email: 'john.doe@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: 'john.doe@test.com', password: 'password' });

      expect(mockIdentify).toHaveBeenCalledWith('u3', { email: 'john.doe@test.com', name: 'John Doe' });
    });

    it('should omit name property when name cannot be deduced on signin', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: 'u4', email: '123456@test.com', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signin({ email: '123456@test.com', password: 'password' });

      expect(mockIdentify).toHaveBeenCalledWith('u4', { email: '123456@test.com' });
    });

    it('should call identify helper on signup with user id and email', async () => {
      const authStore = useAuthStore();
      const mockResponse = {
        data: {
          user: { id: 'u5', email: 'new@test.com', plan: 'free', roles: ['user'] },
          tokenExpiresIn: Date.now() + 3600000,
        },
      };

      axios.post.mockResolvedValueOnce(mockResponse);
      await authStore.signup({ email: 'new@test.com', password: 'password123' });

      expect(mockIdentify).toHaveBeenCalledWith('u5', { email: 'new@test.com', plan: 'free' });
    });

    it('should not call identify on signup failure', async () => {
      const authStore = useAuthStore();

      axios.post.mockRejectedValueOnce(new Error('Signup failed'));
      await expect(authStore.signup({ email: 'new@test.com', password: 'password' })).rejects.toThrow('Signup failed');

      expect(mockIdentify).not.toHaveBeenCalled();
    });

    it('should call reset helper on signout', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      expect(mockReset).toHaveBeenCalledOnce();
    });
  });

  // #4459 — token()/refreshAbilities() are soft-refreshes that can be in
  // flight when the user signs out. Without a generation guard, a late
  // resolution would write auth=true/user/localStorage right after
  // signout() already cleared them ("un-logout"). signout() bumps a shared
  // generation counter synchronously; token()/refreshAbilities() capture it
  // before their network await and drop stale continuations.
  describe('signout race guard (#4459)', () => {
    it('does NOT resurrect auth/user/localStorage when token() resolves after a concurrent signout()', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.cookieExpire = Date.now() + 1000;
      authStore.user = { id: 'u1' };
      localStorage.setItem(`${config.cookie.prefix}CookieExpire`, '12345');

      let resolveTokenGet;
      axios.get.mockImplementationOnce(() => new Promise((resolve) => { resolveTokenGet = resolve; }));
      axios.post.mockResolvedValueOnce({ data: {} }); // signout()'s backend call

      const tokenPromise = authStore.token(); // in-flight, generation captured BEFORE signout()
      await authStore.signout(); // bumps generation + clears state synchronously

      // token()'s network call now settles AFTER signout() has already run.
      resolveTokenGet({
        data: {
          user: { id: 'ghost' },
          tokenExpiresIn: Date.now() + 7200000,
          roles: ['user'],
        },
      });
      await tokenPromise;

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
      expect(authStore.cookieExpire).toBe(0);
      expect(localStorage.getItem(`${config.cookie.prefix}CookieExpire`)).toBe(null);
    });

    it('does NOT resurrect the user when refreshAbilities() resolves after a concurrent signout()', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.cookieExpire = Date.now() + 1000;
      authStore.user = { id: 'u1' };

      let resolveGet;
      axios.get.mockImplementationOnce(() => new Promise((resolve) => { resolveGet = resolve; }));
      axios.post.mockResolvedValueOnce({ data: {} }); // signout()'s backend call

      const refreshPromise = authStore.refreshAbilities(); // generation captured BEFORE signout()
      await authStore.signout();

      resolveGet({
        data: {
          user: { id: 'ghost' },
          abilities: [{ action: 'manage', subject: 'all' }],
        },
      });
      await refreshPromise;

      expect(authStore.user).toBe(null);
      expect(authStore.auth).toBe(false);
    });

    it('a fresh token() call after signout() still succeeds normally (generation bump does not break later refreshes)', async () => {
      const authStore = useAuthStore();

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      axios.get.mockResolvedValueOnce({
        data: { user: { id: 'u2', roles: ['user'] }, tokenExpiresIn: Date.now() + 3600000 },
      });
      await authStore.token();

      expect(authStore.auth).toBe(true);
      expect(authStore.user).toEqual({ id: 'u2', roles: ['user'] });
    });

    // Phase-0 follow-up: refreshAbilities()'s catch path unconditionally called
    // signout() + rethrew, even when the /token request only failed because a
    // concurrent signout() already ran (e.g. the session cookie is now gone).
    // That surfaced a stale "session expired" error to the caller right after a
    // deliberate signout. The catch must respect the same generation guard as
    // the success path: a stale rejection is swallowed silently instead.
    it('does NOT re-signout-and-rethrow when refreshAbilities() rejects after a concurrent signout() already ran', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.cookieExpire = Date.now() + 1000;
      authStore.user = { id: 'u1' };

      let rejectGet;
      axios.get.mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectGet = reject; }));
      axios.post.mockResolvedValueOnce({ data: {} }); // signout()'s backend call (in-flight refresh's own signout, guarded below, never fires)

      const refreshPromise = authStore.refreshAbilities(); // generation captured BEFORE signout()
      await authStore.signout(); // bumps generation + clears state synchronously

      // The in-flight /token request now settles with a failure AFTER signout()
      // already ran (e.g. 401 because the session cookie is gone).
      rejectGet(new Error('Token refresh failed'));

      // Must resolve silently — no rethrow, and no second signout() call.
      await expect(refreshPromise).resolves.toBeUndefined();

      // Only signout()'s own backend call happened — the stale catch did not
      // fire a second /signout request.
      expect(axios.post).toHaveBeenCalledTimes(1);
    });

    it('still signs out and rethrows when refreshAbilities() fails within the same (non-stale) generation', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.cookieExpire = Date.now() + 1000;
      authStore.user = { id: 'u1' };

      axios.get.mockRejectedValueOnce(new Error('Token refresh failed'));
      axios.post.mockResolvedValueOnce({ data: {} }); // the catch's own signout() backend call

      await expect(authStore.refreshAbilities()).rejects.toThrow('Token refresh failed');

      expect(authStore.auth).toBe(false);
      expect(authStore.user).toBe(null);
      expect(axios.post).toHaveBeenCalledTimes(1);
    });

    // #4540 (CodeRabbit finding on #4541): now that signout() nulls serverConfig,
    // an in-flight fetchServerConfig() must not resurrect a stale authenticated
    // payload once it resolves after signout() already ran — same generation
    // guard as token()/refreshAbilities() above, applied to fetchServerConfig().
    it('does NOT overwrite the post-signout null serverConfig when fetchServerConfig() resolves after a concurrent signout()', async () => {
      const authStore = useAuthStore();
      authStore.auth = true;
      authStore.user = { id: 'u1' };
      authStore.serverConfig = { sign: { in: true, up: true }, billing: { enabled: true, meterMode: true, equivalences: {} } };

      let resolveConfigGet;
      axios.get.mockImplementationOnce(() => new Promise((resolve) => { resolveConfigGet = resolve; }));
      axios.post.mockResolvedValueOnce({ data: {} }); // signout()'s backend call

      const fetchPromise = authStore.fetchServerConfig(); // generation captured BEFORE signout()
      await authStore.signout(); // bumps generation + nulls serverConfig synchronously

      expect(authStore.serverConfig).toBe(null);

      // The in-flight /auth/config request now settles AFTER signout() ran,
      // with an authenticated (billing-carrying) response.
      resolveConfigGet({ data: { data: { sign: { in: true, up: true }, billing: { enabled: true, meterMode: true, equivalences: {} } } } });
      const result = await fetchPromise;

      expect(authStore.serverConfig).toBe(null);
      expect(result).toBe(null);
    });

    it('a fresh fetchServerConfig() call after signout() still succeeds normally (generation bump does not break later fetches)', async () => {
      const authStore = useAuthStore();

      axios.post.mockResolvedValueOnce({ data: {} });
      await authStore.signout();

      axios.get.mockResolvedValueOnce({ data: { data: { sign: { in: true, up: true } } } });
      const result = await authStore.fetchServerConfig();

      expect(authStore.serverConfig).toEqual({ sign: { in: true, up: true } });
      expect(result).toEqual({ sign: { in: true, up: true } });
    });
  });
});

describe('patchUser', () => {
  beforeEach(() => setActivePinia(createPinia()));

  it('shallow-merges the given fields into the current user', () => {
    const authStore = useAuthStore();
    authStore.user = { _id: 'u1', firstName: 'Jane', emailPreferences: { onboarding: true, news: true } };

    authStore.patchUser({ emailPreferences: { onboarding: false, news: true } });

    expect(authStore.user).toEqual({ _id: 'u1', firstName: 'Jane', emailPreferences: { onboarding: false, news: true } });
  });

  it('no-ops when there is no signed-in user', () => {
    const authStore = useAuthStore();
    authStore.user = null;

    authStore.patchUser({ emailPreferences: { onboarding: false, news: true } });

    expect(authStore.user).toBe(null);
  });
});

describe('auth store — beta seat getters', () => {
  beforeEach(() => setActivePinia(createPinia()));

  it('uncapped serverConfig → cap null, remaining null, betaCapped false', () => {
    const store = useAuthStore();
    store.serverConfig = { sign: { in: true, up: false, cap: null, remaining: null } };
    expect(store.signupCap).toBeNull();
    expect(store.seatsRemaining).toBeNull();
    expect(store.betaCapped).toBe(false);
  });

  it('capped serverConfig → exposes cap + remaining, betaCapped true', () => {
    const store = useAuthStore();
    store.serverConfig = { sign: { in: true, up: false, cap: 50, remaining: 40 } };
    expect(store.signupCap).toBe(50);
    expect(store.seatsRemaining).toBe(40);
    expect(store.betaCapped).toBe(true);
  });

  it('missing serverConfig → safe nulls', () => {
    const store = useAuthStore();
    store.serverConfig = null;
    expect(store.signupCap).toBeNull();
    expect(store.seatsRemaining).toBeNull();
    expect(store.betaCapped).toBe(false);
  });
});
