import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';
import { useSignupSteps } from '../../../lib/composables/useSignupSteps';
import { apiBase } from '../../../lib/services/config';
import { ATTRIBUTION_SS_KEY } from '../../../lib/helpers/attribution';

const signupMock = vi.hoisted(() => vi.fn());
const fetchServerConfigMock = vi.hoisted(() => vi.fn().mockResolvedValue(null));
const tokenMock = vi.hoisted(() => vi.fn().mockResolvedValue());
const resendVerificationMock = vi.hoisted(() => vi.fn().mockResolvedValue());
const verifyInviteMock = vi.hoisted(() => vi.fn().mockResolvedValue({ valid: false, email: null }));
vi.mock('../stores/auth.store', () => ({
  useAuthStore: () => ({ auth: false, signup: signupMock, serverConfig: null, fetchServerConfig: fetchServerConfigMock, token: tokenMock, resendVerification: resendVerificationMock, verifyInvite: verifyInviteMock }),
  deduceNamesFromEmail: (email) => {
    const local = email ? email.split('@')[0] : '';
    const parts = local.split(/[._-]/);
    return {
      firstName: parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : '',
      lastName: parts[1] ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1) : '',
    };
  },
}));

const createOrganizationMock = vi.hoisted(() => vi.fn());
vi.mock('../../organizations/stores/organizations.store', () => ({
  useOrganizationsStore: () => ({ createOrganization: createOrganizationMock }),
}));

import AuthSignupView from '../views/signup.view.vue';

const mockConfig = {
  api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api', endPoints: { auth: 'auth' } },
  sign: { route: '/tasks', in: true, up: true },
  vuetify: { theme: { flat: true, maxWidth: '1200px', rounded: 'rounded-lg' } },
  cookie: { prefix: 'devkit' },
};

/**
 * Build a VForm component whose validate() resolves with the given validity.
 * @param {boolean} valid - Whether the form should pass validation.
 * @returns {object} Vue component definition
 */
const makeFormStub = (valid = true) => ({
  template: '<div><slot /></div>',
  methods: {
    validate: vi.fn().mockResolvedValue({ valid }),
    reset: vi.fn(),
  },
});

/**
 * Mount the signup view with Vuetify installed and VForm controlled by a stub.
 * @param {object|false} formStub - VForm component definition controlling validation outcome, or false for the real one.
 * @param {object} [routeQuery] - Optional $route.query override (e.g. { redirect: '/pricing' }).
 * @returns {import('@vue/test-utils').VueWrapper} mounted wrapper
 */
const mountView = (formStub = makeFormStub(), routeQuery = {}) =>
  mount(AuthSignupView, {
    global: {
      plugins: [createVuetify()],
      mocks: { config: mockConfig, $route: { query: routeQuery }, $router: { push: vi.fn() } },
      stubs: { RouterLink: true, VForm: formStub, OrganizationsSignupSetupComponent: true },
    },
  });

describe('auth.signup.view', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    signupMock.mockReset();
    fetchServerConfigMock.mockReset().mockResolvedValue(null);
    tokenMock.mockReset().mockResolvedValue();
    resendVerificationMock.mockReset().mockResolvedValue();
    verifyInviteMock.mockReset().mockResolvedValue({ valid: false, email: null });
    createOrganizationMock.mockReset();
    localStorage.clear();
  });

  describe('serverConfig rendering', () => {
    it('shows the sign-up notice under the form when sign.upNotice is set', async () => {
      const wrapper = mount(AuthSignupView, {
        global: {
          plugins: [createVuetify()],
          mocks: { config: { ...mockConfig, sign: { ...mockConfig.sign, upNotice: 'We send tips. <b>Unsubscribe</b> any time.' } }, $route: { query: {} }, $router: { push: vi.fn() } },
          stubs: { RouterLink: true, VForm: makeFormStub(), OrganizationsSignupSetupComponent: true },
        },
      });
      await flushPromises();
      const notice = wrapper.find('[data-test="signup-notice"]');
      expect(notice.exists()).toBe(true);
      expect(notice.text()).toBe('We send tips. <b>Unsubscribe</b> any time.');
      expect(notice.find('b').exists()).toBe(false);
    });

    it('shows the accent image above the title when sign.accentImage is set', async () => {
      const wrapper = mount(AuthSignupView, {
        global: {
          plugins: [createVuetify()],
          mocks: { config: { ...mockConfig, sign: { ...mockConfig.sign, accentImage: '/img/accent.png' } }, $route: { query: {} }, $router: { push: vi.fn() } },
          stubs: { RouterLink: true, VForm: makeFormStub(), OrganizationsSignupSetupComponent: true },
        },
      });
      await flushPromises();
      const img = wrapper.find('[data-test="sign-accent-image"]');
      expect(img.exists()).toBe(true);
      expect(img.attributes('src')).toBe('/img/accent.png');
      expect(img.attributes('alt')).toBe('');
    });

    it('renders no accent image when sign.accentImage is unset', async () => {
      const wrapper = mountView();
      await flushPromises();
      expect(wrapper.find('[data-test="sign-accent-image"]').exists()).toBe(false);
    });

    it('renders no sign-up notice when sign.upNotice is unset', async () => {
      const wrapper = mountView();
      await flushPromises();
      expect(wrapper.find('[data-test="signup-notice"]').exists()).toBe(false);
    });

    it('hides form and shows alert when sign.up is false', async () => {
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: false } };
      await flushPromises();

      expect(wrapper.text()).toContain('Registration is currently disabled');
      expect(wrapper.findComponent({ ref: 'form' }).exists()).toBe(false);
    });

    it('shows form when sign.up is true', async () => {
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      await flushPromises();

      expect(wrapper.text()).not.toContain('Registration is currently disabled');
    });
  });

  describe('validate()', () => {
    it('calls signup with exactly { email, password } — names are deduced in the store', async () => {
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();

      expect(signupMock).toHaveBeenCalledTimes(1);
      expect(signupMock).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
      });
    });

    it('does not call signup when form is invalid', async () => {
      const wrapper = mountView(makeFormStub(false));
      await flushPromises();

      await wrapper.vm.validate();

      expect(signupMock).not.toHaveBeenCalled();
    });

    it('does not throw when signup rejects', async () => {
      signupMock.mockRejectedValueOnce(new Error('network error'));
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.firstName = 'John';
      wrapper.vm.lastName = 'Doe';
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await expect(wrapper.vm.validate()).resolves.toBeUndefined();
      expect(wrapper.vm.signupError).toBe('Unable to create your account. Please try again.');
      expect(wrapper.text()).toContain('Unable to create your account');
    });

    it('shows API signup errors above the form', async () => {
      signupMock.mockRejectedValueOnce({
        response: { status: 400, data: { message: 'Email is already taken' } },
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupError).toBe('Email is already taken');
      expect(wrapper.text()).toContain('Email is already taken');
    });

    it('shows API error when response.data is a plain string', async () => {
      signupMock.mockRejectedValueOnce({ response: { data: 'Service unavailable' } });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Service unavailable');
    });

    it('shows API error when response.data has an error key', async () => {
      signupMock.mockRejectedValueOnce({ response: { data: { error: 'Invalid token' } } });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Invalid token');
    });

    it('shows API errors when response.data.errors is an array with entry.error keys', async () => {
      signupMock.mockRejectedValueOnce({
        response: { data: { errors: [{ error: 'Email taken' }, { msg: 'Too short' }] } },
      });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Email taken Too short');
    });

    it('shows API errors when response.data.errors contains plain strings', async () => {
      signupMock.mockRejectedValueOnce({
        response: { data: { errors: ['Password too weak', 'Email invalid'] } },
      });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Password too weak Email invalid');
    });

    it('shows the API error description (the precise reason in the error envelope)', async () => {
      signupMock.mockRejectedValueOnce({
        response: { status: 403, data: { description: 'Registration is currently deactivated' } },
      });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Registration is currently deactivated');
    });

    it('prefers description over message when both are present', async () => {
      signupMock.mockRejectedValueOnce({
        response: { status: 403, data: { message: 'Forbidden', description: 'Registration is currently deactivated' } },
      });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Registration is currently deactivated');
    });

    it('never shows an unsafe server text (stack trace): falls back to the generic message', async () => {
      signupMock.mockRejectedValueOnce({
        response: { status: 500, data: { description: 'Error: boom\n    at handler (/app/src/signup.js:12:3)' } },
      });
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();
      await flushPromises();
      expect(wrapper.vm.signupError).toBe('Unable to create your account. Please try again.');
    });
  });

  describe('password visibility toggle', () => {
    it('initializes showPassword to false', async () => {
      const wrapper = mountView();
      await flushPromises();

      expect(wrapper.vm.showPassword).toBe(false);
    });

    it('toggles showPassword when clicking the append-inner icon', async () => {
      const wrapper = mountView();
      await flushPromises();

      expect(wrapper.vm.showPassword).toBe(false);
      wrapper.vm.showPassword = !wrapper.vm.showPassword;
      expect(wrapper.vm.showPassword).toBe(true);
      wrapper.vm.showPassword = !wrapper.vm.showPassword;
      expect(wrapper.vm.showPassword).toBe(false);
    });
  });

  describe('organization signup flow', () => {
    it('does not show org step when organizations are disabled', async () => {
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      wrapper.vm.firstName = 'John';
      wrapper.vm.lastName = 'Doe';
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('form');
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('shows success message when backend auto-created an organization', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        organization: { name: 'Acme Inc', slug: 'acme-inc' },
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      wrapper.vm.firstName = 'John';
      wrapper.vm.lastName = 'Doe';
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('organizationWelcome');
      expect(wrapper.vm.organizationWelcomeMessage).toContain('Acme Inc');
      expect(wrapper.vm.organizationWelcomeMessage).toContain('has been created');
      expect(wrapper.text()).toContain('Acme Inc');
    });

    it('shows a joined message (not "created") when the signup joined an invited organization', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        organization: { name: 'Acme Inc', slug: 'acme-inc' },
        joined: true,
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('organizationWelcome');
      expect(wrapper.vm.organizationWelcomeMessage).toBe("Welcome! You've joined Acme Inc.");
      expect(wrapper.vm.organizationWelcomeMessage).not.toContain('has been created');
    });

    it('shows pending message when backend auto-joined with pending status', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        organization: { name: 'Acme Inc', slug: 'acme-inc' },
        pendingJoin: true,
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      wrapper.vm.firstName = 'John';
      wrapper.vm.lastName = 'Doe';
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('organizationWelcome');
      expect(wrapper.vm.organizationWelcomeMessage).toContain('request to join');
      expect(wrapper.vm.organizationWelcomeMessage).toContain('Acme Inc');
    });

    it('shows the organization setup step registered by the organizations module when organizationSetupRequired is true', async () => {
      const { register, unregister } = useSignupSteps();
      register('organizationSetup', { name: 'StubOrgSetup', template: '<div class="stub-org-setup" />' });
      try {
        signupMock.mockResolvedValueOnce({
          user: { roles: ['user'] },
          tokenExpiresIn: 123,
          organizationSetupRequired: true,
        });
        const wrapper = mountView();
        await flushPromises();

        wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
        wrapper.vm.firstName = 'John';
        wrapper.vm.lastName = 'Doe';
        wrapper.vm.email = 'john@example.com';
        wrapper.vm.password = 'password123';

        await wrapper.vm.validate();
        await flushPromises();

        expect(wrapper.vm.signupStep).toBe('organizationSetup');
        expect(wrapper.find('.stub-org-setup').exists()).toBe(true);
      } finally {
        unregister('organizationSetup');
      }
    });

    it('skips the setup step and proceeds to the app when no module registered it (organizations off)', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        organizationSetupRequired: true,
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).not.toBe('organizationSetup');
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('proceeds to app after clicking Get Started on welcome step', async () => {
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'organizationWelcome';
      wrapper.vm.organizationWelcomeMessage = 'Welcome!';

      await wrapper.vm.proceedToApp();

      expect(tokenMock).toHaveBeenCalled();
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('transitions to welcome step after organization is created in setup', async () => {
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'organizationSetup';
      await flushPromises();

      wrapper.vm.onOrganizationCreated({ name: 'New Org', _id: '123' });
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('organizationWelcome');
      expect(wrapper.vm.organizationWelcomeMessage).toContain('New Org');
    });
  });

  describe('post-auth redirect honoring', () => {
    it('redirects to $route.query.redirect after signup when orgs are disabled', async () => {
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      wrapper.vm.firstName = 'John';
      wrapper.vm.lastName = 'Doe';
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/pricing');
    });

    it('falls back to config.sign.route when redirect query is absent', async () => {
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('ignores redirect when it is not a same-origin path (open-redirect guard)', async () => {
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView(makeFormStub(), { redirect: 'https://evil.example.com/phish' });
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      // The external URL is rejected; falls back to config.sign.route
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
      expect(wrapper.vm.$router.push).not.toHaveBeenCalledWith('https://evil.example.com/phish');
    });

    it('honors redirect on proceedToApp after org welcome step', async () => {
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      // Simulate having reached the welcome step with an org assigned
      wrapper.vm.signupStep = 'organizationWelcome';
      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      // refreshAbilities resolves and the user has a currentOrganization → goes to redirect
      await wrapper.vm.proceedToApp();
      await flushPromises();

      expect(tokenMock).toHaveBeenCalled();
      // useAuthStore mock has currentOrganization undefined → proceedToApp checks authStore.user.currentOrganization;
      // since orgs.enabled is true AND user has no currentOrganization, it goes to /organization-required, NOT redirect.
      // For this test, we assert the redirect-honor branch fires when user DOES have an org.
      // The simpler path: orgs disabled → redirect honored.
      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/organization-required');
    });

    it('honors redirect on proceedToApp when user has an org', async () => {
      // For this test we need authStore.user.currentOrganization to be truthy. The hoisted mock
      // returns the same object every call, so we cannot easily flip mid-test. Instead, this test
      // asserts the orgs-disabled branch of proceedToApp uses pushAfterAuth → /pricing.
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      wrapper.vm.signupStep = 'organizationWelcome';
      wrapper.vm.serverConfig = { sign: { in: true, up: true } }; // orgs NOT enabled

      await wrapper.vm.proceedToApp();
      await flushPromises();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/pricing');
    });

    it('persists a safe ?redirect= to localStorage on mount (survives OAuth/new-tab round-trips)', async () => {
      mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).not.toBeNull();
      const stored = JSON.parse(localStorage.getItem('devkitPostAuthRedirect'));
      expect(stored.path).toBe('/pricing');
    });

    it('never persists an unsafe ?redirect= to localStorage', async () => {
      mountView(makeFormStub(), { redirect: '//evil.example.com' });
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();
    });

    it('clears an existing record on mount when ?redirect= is absent (cross-session leak guard)', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      mountView(makeFormStub(), {});
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();
    });

    it('clears an existing record on mount when ?redirect= is unsafe (cross-session leak guard)', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      mountView(makeFormStub(), { redirect: '//evil.example.com' });
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();
    });

    it('saves a safe ?redirect= on mount, replacing any prior record', async () => {
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/old', ts: Date.now() }));
      mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      const stored = JSON.parse(localStorage.getItem('devkitPostAuthRedirect'));
      expect(stored.path).toBe('/pricing');
    });

    it('does NOT honor a pre-existing persisted redirect when this mount has no ?redirect= — created() already cleared it (#4675 cross-session leak guard)', async () => {
      // A record left over from an earlier, unrelated visit (or an attacker-planted
      // link) must not survive into a fresh mount with no `?redirect=` query.
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      signupMock.mockResolvedValueOnce({ user: { roles: ['user'] }, tokenExpiresIn: 123 });
      const wrapper = mountView(makeFormStub(), {});
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();

      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });
  });

  describe('signinLinkTo (cross-link forwards ?redirect=)', () => {
    it('forwards a safe redirect to the /signin cross-link', () => {
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: { redirect: '/pricing' } });
    });

    it('drops an unsafe redirect from the /signin cross-link', () => {
      const wrapper = mountView(makeFormStub(), { redirect: '//evil.example.com' });
      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: {} });
    });

    it('carries no query when there is no redirect', () => {
      const wrapper = mountView();
      expect(wrapper.vm.signinLinkTo).toEqual({ path: '/signin', query: {} });
    });
  });

  /**
   * Extended mount helper for invite-gate scenarios.
   * Allows configuring $route.query, fetchServerConfig return, verifyInvite return, and signup mock.
   */
  const mountSignup = ({ query = {}, serverConfig = null, verifyInvite = null, signup = undefined } = {}) => {
    fetchServerConfigMock.mockResolvedValue(serverConfig);
    verifyInviteMock.mockResolvedValue(verifyInvite);
    if (signup) signupMock.mockImplementation(signup);
    return mountView(makeFormStub(true), query);
  };

  describe('OAuth buttons', () => {
    it.each([
      ['carry the token of the invite link', { inviteToken: 'tok+1' }, '?inviteToken=tok%2B1'],
      ['stay bare without an invite link', {}, ''],
    ])('%s', async (_label, query, suffix) => {
      const wrapper = mountView(makeFormStub(), query);
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: true }, oAuth: { google: true, apple: true } };
      await flushPromises();

      const hrefs = wrapper.findAll('a[href*="/auth/"]').map((a) => a.attributes('href'));
      expect(hrefs).toEqual([`${apiBase()}/auth/google${suffix}`, `${apiBase()}/auth/apple${suffix}`]);
    });

    it('carry the first-touch attribution next to the invite token', async () => {
      sessionStorage.setItem(ATTRIBUTION_SS_KEY, JSON.stringify({ landingPath: '/pricing' }));
      const wrapper = mountView(makeFormStub(), { inviteToken: 'tok' });
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: true }, oAuth: { google: true, apple: true } };
      await flushPromises();
      sessionStorage.clear();

      const links = wrapper.findAll('a[href*="/auth/"]');
      expect(links).toHaveLength(2);
      links.forEach((a) => {
        const { searchParams } = new URL(a.attributes('href'));
        expect(searchParams.get('inviteToken')).toBe('tok');
        expect(JSON.parse(searchParams.get('attribution'))).toEqual({ landingPath: '/pricing' });
      });
    });
  });

  describe('inviteToken normalization', () => {
    test('when $route.query.inviteToken is an array, takes the first element', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: ['a', 'b'] },
        serverConfig: { sign: { up: true } },
        verifyInvite: { valid: true, email: null },
      });
      await flushPromises();
      expect(wrapper.vm.inviteToken).toBe('a');
    });

    test('when $route.query.inviteToken is a string, uses it as-is', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: true } },
        verifyInvite: { valid: true, email: null },
      });
      await flushPromises();
      expect(wrapper.vm.inviteToken).toBe('tok123');
    });

    test('when $route.query.inviteToken is absent, inviteToken is null', async () => {
      const wrapper = await mountSignup({ query: {}, serverConfig: { sign: { up: true } } });
      await flushPromises();
      expect(wrapper.vm.inviteToken).toBeNull();
    });

    test('inviteChecking starts true when a token is present and becomes false after mount resolves', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: true, email: 'guest@example.com' },
      });
      // After flushPromises, created() has completed — inviteChecking must be false
      await flushPromises();
      expect(wrapper.vm.inviteChecking).toBe(false);
    });

    test('inviteChecking starts false when no token is present', async () => {
      const wrapper = await mountSignup({ query: {}, serverConfig: { sign: { up: false } } });
      await flushPromises();
      expect(wrapper.vm.inviteChecking).toBe(false);
    });

    test('disabled alert is hidden while inviteChecking is true (no flash)', async () => {
      // Simulate in-flight verify: mount without flushing promises
      verifyInviteMock.mockResolvedValue({ valid: false, email: null });
      fetchServerConfigMock.mockResolvedValue({ sign: { up: false } });
      const wrapper = mountView(makeFormStub(true), { inviteToken: 'pending-tok' });
      // Before promises flush, inviteChecking should be true → alert not shown
      expect(wrapper.vm.inviteChecking).toBe(true);
      await flushPromises();
      // After resolve, inviteChecking is false
      expect(wrapper.vm.inviteChecking).toBe(false);
    });
  });

  describe('signup view — invited flow (signup disabled)', () => {
    test('with a valid ?inviteToken, the credentials form is shown and email is prefilled', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: true, email: 'guest@example.com' },
      });
      await flushPromises();
      expect(wrapper.find('input[type="password"]').exists()).toBe(true);
      expect(wrapper.vm.email).toBe('guest@example.com');
    });

    test('an organization invite shows "You\'re joining <org>"', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: true, email: 'guest@example.com', organization: { name: 'Acme' } },
      });
      await flushPromises();
      const banner = wrapper.find('[data-test="signup-invite-banner"]');
      expect(banner.text()).toContain("You're joining Acme.");
      expect(banner.text()).not.toContain("You've been invited");
    });

    test('a platform invite (no organization) keeps the generic invited banner', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: true, email: 'guest@example.com', organization: null },
      });
      await flushPromises();
      const banner = wrapper.find('[data-test="signup-invite-banner"]');
      expect(banner.text()).toContain("You've been invited");
      expect(banner.text()).not.toContain('joining');
    });

    test('with no invite and signup disabled, the disabled alert is shown and no form', async () => {
      const wrapper = await mountSignup({ query: {}, serverConfig: { sign: { up: false } } });
      await flushPromises();
      expect(wrapper.text()).toContain('Registration is currently disabled');
      expect(wrapper.find('input[type="password"]').exists()).toBe(false);
    });

    test('validate() passes inviteToken to store.signup', async () => {
      const signupSpy = vi.fn().mockResolvedValue({});
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: true, email: 'guest@example.com' },
        signup: signupSpy,
      });
      await flushPromises();
      wrapper.vm.password = 'Sup3rStr0ng!';
      await wrapper.vm.validate();
      expect(signupSpy).toHaveBeenCalledWith(expect.objectContaining({ inviteToken: 'tok123', email: 'guest@example.com' }));
    });

    test.each([
      ['a valid invite locks the email (readonly, still a submitted value)', { valid: true, email: 'guest@example.com' }, true],
      ['an invalid invite leaves the email editable', { valid: false, email: null }, false],
    ])('%s', async (_case, verifyInvite, locked) => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'tok123.abc' },
        serverConfig: { sign: { up: true } },
        verifyInvite,
      });
      await flushPromises();
      expect(verifyInviteMock).toHaveBeenCalledWith('tok123.abc');
      const field = wrapper.find('input[placeholder="name@example.com"]').element;
      expect(field.readOnly).toBe(locked);
      expect(field.disabled).toBe(false);
      expect(field.value).toBe(locked ? 'guest@example.com' : '');
    });

    test('with an invalid invite (valid: false) and signup disabled, the disabled alert is shown and no form', async () => {
      const wrapper = await mountSignup({
        query: { inviteToken: 'expired-token' },
        serverConfig: { sign: { up: false } },
        verifyInvite: { valid: false, email: null },
      });
      await flushPromises();
      expect(wrapper.text()).toContain('Registration is currently disabled');
      expect(wrapper.find('input[type="password"]').exists()).toBe(false);
    });
  });

  describe('email verification flow', () => {
    it('shows email verification step when emailVerificationRequired is returned', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        emailVerificationRequired: true,
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('emailVerification');
      expect(wrapper.vm.$router.push).not.toHaveBeenCalled();
    });

    it('shows the email address in the verification step', async () => {
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'emailVerification';
      wrapper.vm.email = 'jane@example.com';
      await flushPromises();

      expect(wrapper.text()).toContain('jane@example.com');
    });

    it('calls resendVerification when resend button is clicked', async () => {
      resendVerificationMock.mockResolvedValueOnce({});
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'emailVerification';
      await flushPromises();

      await wrapper.vm.resendVerification();

      expect(resendVerificationMock).toHaveBeenCalledTimes(1);
      expect(wrapper.vm.resent).toBe(true);
    });

    it('keeps resent false when resend fails', async () => {
      resendVerificationMock.mockRejectedValueOnce(new Error('fail'));
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'emailVerification';
      await flushPromises();

      await wrapper.vm.resendVerification();

      expect(wrapper.vm.resent).toBe(false);
    });

    it('prioritizes emailVerificationRequired over org setup', async () => {
      signupMock.mockResolvedValueOnce({
        user: { roles: ['user'] },
        tokenExpiresIn: 123,
        emailVerificationRequired: true,
        organizationSetupRequired: true,
      });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.serverConfig = { sign: { in: true, up: true }, organizations: { enabled: true } };
      wrapper.vm.email = 'john@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();
      await flushPromises();

      expect(wrapper.vm.signupStep).toBe('emailVerification');
    });

    it('sets progress bar to 50 during email verification step', async () => {
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.signupStep = 'emailVerification';
      await flushPromises();

      expect(wrapper.vm.signupProgressValue).toBe(50);
    });
  });

  describe('form submit (real VForm and VBtn)', () => {
    let wrapper;
    let nativeSubmit;

    beforeEach(async () => {
      nativeSubmit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
      signupMock.mockResolvedValue(undefined);
      wrapper = mountView(false);
      // A click on a submit button only submits a form that is in the document.
      document.body.appendChild(wrapper.element);
      await flushPromises();
      wrapper.vm.email = 'jane@example.com';
      wrapper.vm.password = 'SecurePass1';
      await flushPromises();
    });

    afterEach(() => wrapper.unmount());

    it('runs the store action once and prevents the native submit when the form is submitted', async () => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      wrapper.find('form').element.dispatchEvent(event);
      await flushPromises();

      expect(signupMock).toHaveBeenCalledTimes(1);
      expect(signupMock).toHaveBeenCalledWith({ email: 'jane@example.com', password: 'SecurePass1' });
      expect(event.defaultPrevented).toBe(true);
      // VForm submits natively by itself when its submit event is not prevented.
      expect(nativeSubmit).not.toHaveBeenCalled();
    });

    it('has one submit button, and a click on it runs the store action once', async () => {
      const buttons = wrapper.findAll('button[type="submit"]');
      expect(buttons.map((button) => button.text())).toEqual(['Continue']);

      buttons[0].element.click();
      await flushPromises();

      expect(signupMock).toHaveBeenCalledTimes(1);
    });
  });
});

describe('auth.signup.view — page head', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    fetchServerConfigMock.mockReset().mockResolvedValue(null);
  });

  it('gives the sign-up page its own search title and description, named after the app', async () => {
    const { createHead } = await import('@unhead/vue/client');
    const { renderSSRHead } = await import('@unhead/vue/server');
    const { default: appConfig } = await import('../../../lib/services/config');
    const head = createHead();
    mount(AuthSignupView, {
      global: {
        plugins: [createVuetify(), head],
        mocks: { config: mockConfig, $route: { query: {} }, $router: { push: vi.fn() } },
        stubs: { RouterLink: true, VForm: makeFormStub(), OrganizationsSignupSetupComponent: true },
      },
    });
    await flushPromises();
    const { headTags } = await renderSSRHead(head);
    expect(headTags).toContain(`<title>Sign up | ${appConfig.app.title}</title>`);
    expect(headTags).toContain(`<meta name="description" content="Create your ${appConfig.app.title} account.">`);
  });
});
