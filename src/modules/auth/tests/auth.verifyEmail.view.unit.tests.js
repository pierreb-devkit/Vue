import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';

const verifyEmailMock = vi.hoisted(() => vi.fn());
const tokenMock = vi.hoisted(() => vi.fn().mockResolvedValue());
const fetchServerConfigMock = vi.hoisted(() => vi.fn().mockResolvedValue(null));
const storeMock = vi.hoisted(() => ({
  verifyEmail: verifyEmailMock,
  token: tokenMock,
  fetchServerConfig: fetchServerConfigMock,
  isLoggedIn: false,
  user: null,
  serverConfig: null,
}));
vi.mock('../stores/auth.store', () => ({
  useAuthStore: () => storeMock,
}));
const inactiveModules = vi.hoisted(() => new Set());
vi.mock('../../../lib/helpers/modules', () => ({
  isModuleActive: (name) => !inactiveModules.has(name),
}));

import AuthVerifyEmailView from '../views/verifyEmail.view.vue';

const mockConfig = {
  api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api', endPoints: { auth: 'auth' } },
  sign: { route: '/tasks', in: true, up: true },
  vuetify: { theme: { flat: true, maxWidth: '1200px' } },
  cookie: { prefix: 'devkit' },
};

/**
 * Mount the verify-email view with Vuetify and mocked route params.
 * @param {string} token - Verification token injected via route params.
 * @param {Object} [query] - Query of the page address.
 * @returns {import('@vue/test-utils').VueWrapper} mounted wrapper
 */
const mountView = (token = 'verify-token-abc', query = {}) =>
  mount(AuthVerifyEmailView, {
    global: {
      plugins: [createVuetify()],
      mocks: {
        config: mockConfig,
        $route: { params: { token }, query },
        $router: { push: vi.fn() },
      },
      stubs: { RouterLink: true },
    },
  });

describe('auth.verifyEmail.view', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    verifyEmailMock.mockReset();
    tokenMock.mockReset().mockResolvedValue();
    fetchServerConfigMock.mockReset().mockResolvedValue(null);
    storeMock.isLoggedIn = true;
    storeMock.user = null;
    storeMock.serverConfig = null;
    inactiveModules.clear();
    localStorage.clear();
  });

  it('calls verifyEmail with the token from route params on creation', async () => {
    verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });
    const wrapper = mountView('my-verify-token');

    // Wait for the async created hook
    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(verifyEmailMock).toHaveBeenCalledTimes(1);
    expect(verifyEmailMock).toHaveBeenCalledWith('my-verify-token');
  });

  it('sets success state when verification succeeds', async () => {
    verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });
    const wrapper = mountView();

    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(wrapper.vm.success).toBe(true);
    expect(wrapper.vm.error).toBe(false);
    expect(wrapper.vm.loading).toBe(false);
  });

  it('sets error state when verification fails', async () => {
    const err = new Error('Invalid token');
    err.response = { data: { message: 'Bad Request', description: 'Token expired' } };
    verifyEmailMock.mockRejectedValueOnce(err);

    const wrapper = mountView();

    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(wrapper.vm.error).toBe(true);
    expect(wrapper.vm.errorMessage).toBe('Token expired');
    expect(wrapper.vm.success).toBe(false);
    expect(wrapper.vm.loading).toBe(false);
  });

  it('never shows the HTTP title or an unsafe description', async () => {
    const err = new Error('Request failed');
    err.response = { data: { message: 'Bad Request', description: 'Error: at verify (/app/auth.js:12)' } };
    verifyEmailMock.mockRejectedValueOnce(err);

    const wrapper = mountView();

    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(wrapper.vm.errorMessage).toBe('Verification failed. The token may be invalid or expired.');
  });

  it('shows a fallback error message when response has no message', async () => {
    verifyEmailMock.mockRejectedValueOnce(new Error('Network error'));

    const wrapper = mountView();

    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(wrapper.vm.error).toBe(true);
    expect(wrapper.vm.errorMessage).toBe('Verification failed. The token may be invalid or expired.');
  });

  it('sets error when no token is provided', async () => {
    const wrapper = mount(AuthVerifyEmailView, {
      global: {
        plugins: [createVuetify()],
        mocks: {
          config: mockConfig,
          $route: { params: {}, query: {} },
          $router: { push: vi.fn() },
        },
        stubs: { RouterLink: true },
      },
    });

    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    expect(wrapper.vm.error).toBe(true);
    expect(wrapper.vm.errorMessage).toBe('No verification token provided.');
    expect(verifyEmailMock).not.toHaveBeenCalled();
  });

  it('lets a person signed in with another account switch, then come back to the link', async () => {
    storeMock.signout = vi.fn().mockResolvedValue();
    verifyEmailMock.mockRejectedValueOnce(Object.assign(new Error('Bad Request'), { response: { status: 400 } }));
    const wrapper = mountView('tok');
    await wrapper.vm.$nextTick();
    await vi.dynamicImportSettled();

    const link = wrapper.findAll('a').find((a) => a.text() === 'Sign in with another account');
    await link.trigger('click');
    await vi.dynamicImportSettled();
    expect(storeMock.signout).toHaveBeenCalledWith(true);
    expect(wrapper.vm.$router.push).toHaveBeenCalledWith({ path: '/signin', query: { redirect: '/verify-email?token=tok' } });
  });

  describe('no session', () => {
    it('asks to sign in and sends nothing to the API', async () => {
      storeMock.isLoggedIn = false;
      const wrapper = mountView('tok');
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(verifyEmailMock).not.toHaveBeenCalled();
      expect(wrapper.vm.loading).toBe(false);
      expect(wrapper.text()).toContain('Sign in to finish verifying your email');
      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: { redirect: '/verify-email?token=tok' } });
    });

    it('keeps the page the guest first wanted', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      storeMock.isLoggedIn = false;
      const wrapper = mountView('tok');
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.signinLinkTo.query.redirect).toBe('/verify-email?token=tok&redirect=%2Fpricing');
    });

    it('never nests this page in its own return path when the link is opened twice', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/verify-email?token=tok&redirect=%2Fpricing', ts: Date.now() }));
      storeMock.isLoggedIn = false;
      const wrapper = mountView('tok');
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.signinLinkTo.query.redirect).toBe('/verify-email?token=tok&redirect=%2Fpricing');
    });

    it('keeps the wanted page of its own address, for a second sign-in', async () => {
      storeMock.isLoggedIn = false;
      const wrapper = mountView('tok', { redirect: '/pricing' });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.signinLinkTo.query.redirect).toBe('/verify-email?token=tok&redirect=%2Fpricing');
    });

    it('keeps the wanted page when the session is over and the sign-out clears its record', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      verifyEmailMock.mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { response: { status: 401 } }));
      storeMock.signout = vi.fn(async () => localStorage.removeItem('devkitPostAuthRedirect'));
      const wrapper = mountView('tok');
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();
      expect(wrapper.vm.signinLinkTo.query.redirect).toBe('/verify-email?token=tok&redirect=%2Fpricing');
    });

    it('asks to sign in when the session is over on the server', async () => {
      verifyEmailMock.mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { response: { status: 401 } }));
      let cleared;
      storeMock.signout = vi.fn(() => new Promise((resolve) => { cleared = resolve; }));
      const wrapper = mountView('tok');
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.signinRequired).toBe(false);
      expect(wrapper.find('router-link-stub').exists()).toBe(false);
      cleared();
      await vi.dynamicImportSettled();
      expect(wrapper.vm.signinRequired).toBe(true);
      expect(wrapper.find('router-link-stub').exists()).toBe(true);
      expect(wrapper.vm.error).toBe(false);
      expect(wrapper.vm.success).toBe(false);
    });
  });

  describe('post-verification redirect', () => {
    it('redirects to /organization-required when logged in with no org and orgs enabled', async () => {
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.success).toBe(true);
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/organization-required');
    });

    it('redirects to the sign route, not /organization-required, when the organizations module is off', async () => {
      inactiveModules.add('organizations');
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).not.toHaveBeenCalledWith('/organization-required');
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('redirects to home route when logged in with an org', async () => {
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true, currentOrganization: { _id: '123' } };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it.each([
      ['/verify-email?token=t', '/tasks'],
      ['/verify-email?token=t&redirect=%2Fpricing', '/pricing'],
    ])('never redirects to itself: %s goes to %s', async (stored, target) => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: stored, ts: Date.now() }));
      storeMock.user = { emailVerified: true, currentOrganization: { _id: '123' } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });
      const wrapper = mountView('t');
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith(target);
    });

    it('honors the redirect that came back through the sign-in', async () => {
      storeMock.user = { emailVerified: true, currentOrganization: { _id: '123' } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView('t', { redirect: '/pricing' });
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/pricing');
    });

    // #4447 — the refreshAbilities() -> token() swap (#4431) dropped the
    // "stay on page if the refresh fails" bail-out, since token() never
    // throws. A failed soft-refresh leaves the store without a populated
    // user; the view must stay on the verified-success page instead of
    // showing "Redirecting..." and navigating on stale state.
    it('stays on page when the post-verification soft-refresh fails to populate a user', async () => {
      storeMock.isLoggedIn = true;
      storeMock.user = null; // token() swallowed a failure, left no user
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(tokenMock).toHaveBeenCalledTimes(1);
      expect(wrapper.vm.success).toBe(true);
      expect(wrapper.vm.redirecting).toBe(false);
      expect(wrapper.vm.$router.push).not.toHaveBeenCalled();
      expect(wrapper.text()).toContain('Your email has been verified successfully.');
    });

    // The verification link opens in a NEW TAB, so the original `?redirect=` query
    // (present on signup.view.vue when the user clicked a paid pricing plan) is
    // gone here — only the localStorage record persisted by signup.view.vue
    // survives (#4675, postAuthRedirect.js).
    it('honors the persisted redirect when logged in with an org', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true, currentOrganization: { _id: '123' } };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/pricing');
      // Single-use — consumed, not left behind for a later, unrelated auth event.
      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();
    });

    it('ignores an expired persisted redirect and falls back to config.sign.route', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() - (25 * 60 * 60 * 1000) }));
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true, currentOrganization: { _id: '123' } };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('never honors a persisted redirect on the organization-required branch (org views unchanged)', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      storeMock.isLoggedIn = true;
      storeMock.user = { emailVerified: true };
      storeMock.serverConfig = { organizations: { enabled: true } };
      verifyEmailMock.mockResolvedValueOnce({ message: 'Email verified' });

      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/organization-required');
    });
  });

  describe('signinLinkTo ("Back to Sign In" carries the redirect forward)', () => {
    // The persisted redirect travels on this OWN internal link: signin.view.vue's
    // created() clears a record it finds without a query (#4675).
    it('forwards a still-valid persisted redirect as ?redirect= on the /signin link', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: { redirect: '/pricing' } });
      // Peeking must not consume it — still there for signin.view.vue's created() to re-save.
      expect(localStorage.getItem('devkitPostAuthRedirect')).not.toBeNull();
    });

    it('carries no redirect query when no record is persisted', async () => {
      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: {} });
    });

    it('carries no redirect query when the persisted record is expired', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() - (25 * 60 * 60 * 1000) }));
      const wrapper = mountView();
      await wrapper.vm.$nextTick();
      await vi.dynamicImportSettled();

      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: {} });
    });
  });
});
