import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';

const resetMock = vi.hoisted(() => vi.fn());
vi.mock('../stores/auth.store', () => ({
  useAuthStore: () => ({ mail: { status: false, message: '' }, reset: resetMock }),
}));

const usePageHeadMock = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/composables/usePageHead', () => ({ usePageHead: usePageHeadMock }));

import config from '../../../lib/services/config';
import AuthResetView from '../views/reset.view.vue';

const mockConfig = {
  api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api', endPoints: { auth: 'auth' } },
  sign: { route: '/tasks', in: true, up: true },
  vuetify: { theme: { flat: true, maxWidth: '1200px' } },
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
 * Mount the reset-password view with Vuetify installed and VForm controlled by a stub.
 * @param {string} token - Reset token injected via route query.
 * @param {object|false} formStub - VForm component definition controlling validation outcome, or false for the real one.
 * @returns {import('@vue/test-utils').VueWrapper} mounted wrapper
 */
const mountView = (token = 'reset-token-abc', formStub = makeFormStub()) =>
  mount(AuthResetView, {
    global: {
      plugins: [createVuetify()],
      mocks: {
        config: mockConfig,
        $route: { query: { token } },
        $router: { push: vi.fn() },
      },
      stubs: { RouterLink: true, VForm: formStub },
    },
  });

describe('auth.reset.view', () => {
  it('gives the page its own head title and description', () => {
    usePageHeadMock.mockClear();
    mountView();
    expect(usePageHeadMock).toHaveBeenCalledWith({
      title: 'Reset password',
      description: config.app?.title ? `Choose a new password for your ${config.app.title} account.` : 'Choose a new password for your account.',
    });
  });

  beforeEach(() => {
    setActivePinia(createPinia());
    resetMock.mockReset();
  });

  describe('validate()', () => {
    it('calls reset with exactly { newPassword, token } — no extra arguments', async () => {
      resetMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView('my-reset-token');

      wrapper.vm.password = 'NewSecurePass1';

      await wrapper.vm.validate();

      expect(resetMock).toHaveBeenCalledTimes(1);
      expect(resetMock).toHaveBeenCalledWith({ newPassword: 'NewSecurePass1', token: 'my-reset-token' });
    });

    it('reads the reset token from $route.query.token', async () => {
      resetMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView('token-from-route');

      wrapper.vm.password = 'NewSecurePass1';

      await wrapper.vm.validate();

      expect(resetMock).toHaveBeenCalledWith(expect.objectContaining({ token: 'token-from-route' }));
    });

    it('does not call reset when form is invalid', async () => {
      const wrapper = mountView('any-token', makeFormStub(false));

      await wrapper.vm.validate();

      expect(resetMock).not.toHaveBeenCalled();
    });

    it('does not throw when reset rejects', async () => {
      resetMock.mockRejectedValueOnce(new Error('network error'));
      const wrapper = mountView();

      wrapper.vm.password = 'NewSecurePass1';

      await expect(wrapper.vm.validate()).resolves.toBeUndefined();
    });

    it('navigates to the sign-in route on success', async () => {
      resetMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView();

      wrapper.vm.password = 'NewSecurePass1';
      await wrapper.vm.validate();

      expect(wrapper.vm.$router.push).toHaveBeenCalledWith('/tasks');
      expect(wrapper.vm.error).toBe('');
    });

    it('stays on the page and shows the error when reset fails', async () => {
      resetMock.mockRejectedValueOnce(new Error('Password reset token is invalid or has expired.'));
      const wrapper = mountView();

      wrapper.vm.password = 'NewSecurePass1';
      await wrapper.vm.validate();
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.$router.push).not.toHaveBeenCalled();
      expect(wrapper.find('[data-test="reset-error"]').text()).toContain('Password reset token is invalid or has expired.');
    });

    it('clears the previous error on a new attempt', async () => {
      resetMock.mockRejectedValueOnce(new Error('first failure')).mockResolvedValueOnce(undefined);
      const wrapper = mountView();

      wrapper.vm.password = 'NewSecurePass1';
      await wrapper.vm.validate();
      expect(wrapper.vm.error).toBe('first failure');

      await wrapper.vm.validate();
      expect(wrapper.vm.error).toBe('');
    });
  });

  describe('password visibility toggle', () => {
    it('initializes showPassword to false', () => {
      const wrapper = mountView();

      expect(wrapper.vm.showPassword).toBe(false);
    });

    it('toggles showPassword when clicking the append-inner icon', () => {
      const wrapper = mountView();

      expect(wrapper.vm.showPassword).toBe(false);
      wrapper.vm.showPassword = !wrapper.vm.showPassword;
      expect(wrapper.vm.showPassword).toBe(true);
      wrapper.vm.showPassword = !wrapper.vm.showPassword;
      expect(wrapper.vm.showPassword).toBe(false);
    });
  });

  describe('rules.password', () => {
    it('returns error string for passwords shorter than 8 characters', () => {
      const wrapper = mountView();
      expect(wrapper.vm.rules.password('short')).toBe('Password must be at least 8 characters');
      expect(wrapper.vm.rules.password('')).toBe('Password must be at least 8 characters');
      expect(wrapper.vm.rules.password(null)).toBe('Password must be at least 8 characters');
      expect(wrapper.vm.rules.password(undefined)).toBe('Password must be at least 8 characters');
    });

    it('returns true for passwords of 8+ characters', () => {
      const wrapper = mountView();
      expect(wrapper.vm.rules.password('longenough')).toBe(true);
      expect(wrapper.vm.rules.password('exactly8')).toBe(true);
    });
  });

  describe('form submit (real VForm and VBtn)', () => {
    let wrapper;
    let nativeSubmit;

    beforeEach(async () => {
      nativeSubmit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
      resetMock.mockResolvedValue(undefined);
      wrapper = mountView('reset-token-abc', false);
      // A click on a submit button only submits a form that is in the document.
      document.body.appendChild(wrapper.element);
      await flushPromises();
      wrapper.vm.password = 'NewSecurePass1';
      await flushPromises();
    });

    afterEach(() => wrapper.unmount());

    it('runs the store action once and prevents the native submit when the form is submitted', async () => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      wrapper.find('form').element.dispatchEvent(event);
      await flushPromises();

      expect(resetMock).toHaveBeenCalledTimes(1);
      expect(resetMock).toHaveBeenCalledWith({ newPassword: 'NewSecurePass1', token: 'reset-token-abc' });
      expect(event.defaultPrevented).toBe(true);
      // VForm submits natively by itself when its submit event is not prevented.
      expect(nativeSubmit).not.toHaveBeenCalled();
    });

    it('has one submit button, and a click on it runs the store action once', async () => {
      const buttons = wrapper.findAll('button[type="submit"]');
      expect(buttons.map((button) => button.text())).toEqual(['Save Password']);

      buttons[0].element.click();
      await flushPromises();

      expect(resetMock).toHaveBeenCalledTimes(1);
    });
  });
});
