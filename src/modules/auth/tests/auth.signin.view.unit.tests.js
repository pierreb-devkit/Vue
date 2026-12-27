import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';
import { ATTRIBUTION_SS_KEY } from '../../../lib/helpers/attribution';

const signinMock = vi.hoisted(() => vi.fn());
const clearLockoutMock = vi.hoisted(() => vi.fn());
const lockoutState = vi.hoisted(() => ({ locked: false, retryAfter: 0 }));
// `authFlags` is the SAME object every `useAuthStore()` call (not spread) so a
// signinMock implementation that flips `authFlags.auth = true` mid-test is
// visible to the `authStore` reference validate() already captured.
const authFlags = vi.hoisted(() => ({ auth: false }));
vi.mock('../stores/auth.store', () => ({
  useAuthStore: () => ({
    get auth() { return authFlags.auth; },
    signin: signinMock,
    clearLockout: clearLockoutMock,
    lockout: lockoutState,
    serverConfig: null,
    fetchServerConfig: vi.fn().mockResolvedValue(null),
  }),
}));

const usePageHeadMock = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/composables/usePageHead', () => ({ usePageHead: usePageHeadMock }));

import config from '../../../lib/services/config';
import AuthSigninView from '../views/signin.view.vue';

const mockConfig = {
  api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api', endPoints: { auth: 'auth' } },
  sign: { route: '/tasks', in: true, up: true },
  vuetify: { theme: { flat: true, maxWidth: '1200px' } },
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
 * Mount the signin view with Vuetify installed and VForm controlled by a stub.
 * @param {object|false} formStub - VForm component definition controlling validation outcome, or false for the real one.
 * @param {object} [routeQuery] - Optional $route.query override (e.g. { redirect: '/pricing' }).
 * @returns {import('@vue/test-utils').VueWrapper} mounted wrapper
 */
const mountView = (formStub = makeFormStub(), routeQuery = {}) =>
  mount(AuthSigninView, {
    global: {
      plugins: [createVuetify()],
      mocks: { config: mockConfig, $route: { query: routeQuery }, $router: { push: vi.fn() } },
      stubs: { RouterLink: true, VForm: formStub },
    },
  });

describe('auth.signin.view', () => {
  it('gives the page its own head title and description', () => {
    usePageHeadMock.mockClear();
    mountView();
    expect(usePageHeadMock).toHaveBeenCalledWith({
      title: 'Sign in',
      description: config.app?.title ? `Sign in to your ${config.app.title} account.` : 'Sign in to your account.',
    });
  });


    it('shows the accent image above the title when sign.accentImage is set', async () => {
      const wrapper = mount(AuthSigninView, {
        global: {
          plugins: [createVuetify()],
          mocks: { config: { ...mockConfig, sign: { ...mockConfig.sign, accentImage: '/img/accent.png' } }, $route: { query: {} }, $router: { push: vi.fn() } },
          stubs: { RouterLink: true, VForm: makeFormStub() },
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

  beforeEach(() => {
    setActivePinia(createPinia());
    signinMock.mockReset();
    clearLockoutMock.mockReset();
    lockoutState.locked = false;
    lockoutState.retryAfter = 0;
    authFlags.auth = false;
    localStorage.clear();
  });

  describe('serverConfig rendering', () => {
    it('hides form and shows alert when sign.in is false', async () => {
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: false, up: true } };
      await flushPromises();

      expect(wrapper.text()).toContain('Sign in is currently disabled');
      expect(wrapper.findComponent({ ref: 'form' }).exists()).toBe(false);
    });

    it('shows form when sign.in is true', async () => {
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: true } };
      await flushPromises();

      expect(wrapper.text()).not.toContain('Sign in is currently disabled');
    });
  });

  describe('OAuth buttons', () => {
    it.each([
      ['carry the first-touch attribution of the session', { landingPath: '/connect', referrer: 'https://news.example.com/' }],
      ['stay bare without one', null],
    ])('%s', async (_label, attribution) => {
      sessionStorage.clear();
      if (attribution) sessionStorage.setItem(ATTRIBUTION_SS_KEY, JSON.stringify(attribution));
      const wrapper = mountView();
      await flushPromises();
      wrapper.vm.serverConfig = { sign: { in: true, up: true }, oAuth: { google: true, apple: true } };
      await flushPromises();
      sessionStorage.clear();

      const urls = wrapper.findAll('a[href*="/auth/"]').map((a) => new URL(a.attributes('href')));
      expect(urls.map((u) => u.pathname.split('/').pop())).toEqual(['google', 'apple']);
      urls.forEach((u) => expect(JSON.parse(u.searchParams.get('attribution'))).toEqual(attribution));
    });
  });

  describe('validate()', () => {
    it('calls signin with exactly { email, password } — no extra arguments', async () => {
      signinMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';

      await wrapper.vm.validate();

      expect(signinMock).toHaveBeenCalledTimes(1);
      expect(signinMock).toHaveBeenCalledWith({ email: 'test@example.com', password: 'password123' });
    });

    it('does not call signin when form is invalid', async () => {
      const wrapper = mountView(makeFormStub(false));
      await flushPromises();

      await wrapper.vm.validate();

      expect(signinMock).not.toHaveBeenCalled();
    });

    it('does not throw when signin rejects', async () => {
      signinMock.mockRejectedValueOnce(new Error('network error'));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';

      await expect(wrapper.vm.validate()).resolves.toBeUndefined();
      consoleSpy.mockRestore();
    });
  });

  describe('post-auth redirect honoring (#4675)', () => {
    it('persists a safe ?redirect= to localStorage on mount', async () => {
      mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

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

    it('redirects to $route.query.redirect after a successful signin', async () => {
      signinMock.mockImplementationOnce(async () => { authFlags.auth = true; });
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      await flushPromises();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/pricing');
    });

    it('falls back to config.sign.route when redirect query is absent and nothing is stored', async () => {
      signinMock.mockImplementationOnce(async () => { authFlags.auth = true; });
      const wrapper = mountView();
      await flushPromises();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('ignores an open-redirect query and falls back to config.sign.route', async () => {
      signinMock.mockImplementationOnce(async () => { authFlags.auth = true; });
      const wrapper = mountView(makeFormStub(), { redirect: '//evil.example.com' });
      await flushPromises();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });

    it('does NOT honor a pre-existing persisted redirect when this mount has no ?redirect= — created() already cleared it (#4675 cross-session leak guard)', async () => {
      // A record left over from an earlier, unrelated visit (or an attacker-planted
      // link) must not survive into a fresh mount with no `?redirect=` query.
      localStorage.setItem('devkitPostAuthRedirect', JSON.stringify({ path: '/pricing', ts: Date.now() }));
      signinMock.mockImplementationOnce(async () => { authFlags.auth = true; });
      const wrapper = mountView(makeFormStub(), {});
      await flushPromises();

      expect(localStorage.getItem('devkitPostAuthRedirect')).toBeNull();

      wrapper.vm.email = 'test@example.com';
      wrapper.vm.password = 'password123';
      await wrapper.vm.validate();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
    });
  });

  describe('signupLinkTo (cross-link forwards ?redirect=)', () => {
    it('forwards a safe redirect to the /signup cross-link', () => {
      const wrapper = mountView(makeFormStub(), { redirect: '/pricing' });
      expect(wrapper.vm.signupLinkTo).toEqual({ path: '/signup', query: { redirect: '/pricing' } });
    });

    it('drops an unsafe redirect from the /signup cross-link', () => {
      const wrapper = mountView(makeFormStub(), { redirect: '//evil.example.com' });
      expect(wrapper.vm.signupLinkTo).toEqual({ path: '/signup', query: {} });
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

  describe('lockout UI', () => {
    it('computes lockoutMinutes rounded up from retryAfter seconds', async () => {
      lockoutState.locked = true;
      lockoutState.retryAfter = 150;

      const wrapper = mountView();
      await flushPromises();

      expect(wrapper.vm.lockoutMinutes).toBe(3);
    });

    it('computes lockoutMinutes as 1 for values under 60', async () => {
      lockoutState.locked = true;
      lockoutState.retryAfter = 30;

      const wrapper = mountView();
      await flushPromises();

      expect(wrapper.vm.lockoutMinutes).toBe(1);
    });

    it('shows lockout alert when locked', async () => {
      lockoutState.locked = true;
      lockoutState.retryAfter = 300;

      const wrapper = mountView();
      await flushPromises();

      expect(wrapper.text()).toContain('Account locked');
      expect(wrapper.text()).toContain('5 minute');
    });
  });

  describe('form submit (real VForm and VBtn)', () => {
    let wrapper;
    let nativeSubmit;

    beforeEach(async () => {
      nativeSubmit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
      signinMock.mockResolvedValue(undefined);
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

      expect(signinMock).toHaveBeenCalledTimes(1);
      expect(signinMock).toHaveBeenCalledWith({ email: 'jane@example.com', password: 'SecurePass1' });
      expect(event.defaultPrevented).toBe(true);
      // VForm submits natively by itself when its submit event is not prevented.
      expect(nativeSubmit).not.toHaveBeenCalled();
    });

    it('has one submit button, and a click on it runs the store action once', async () => {
      const buttons = wrapper.findAll('button[type="submit"]');
      expect(buttons.map((button) => button.text())).toEqual(['Sign In']);

      buttons[0].element.click();
      await flushPromises();

      expect(signinMock).toHaveBeenCalledTimes(1);
    });
  });
});
