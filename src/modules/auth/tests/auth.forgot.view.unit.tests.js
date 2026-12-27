import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createVuetify } from 'vuetify';

const forgotMock = vi.hoisted(() => vi.fn());
const mailState = vi.hoisted(() => ({ status: false, message: '' }));
vi.mock('../stores/auth.store', () => ({
  useAuthStore: () => ({ mail: mailState, forgot: forgotMock }),
}));

const usePageHeadMock = vi.hoisted(() => vi.fn());
vi.mock('../../../lib/composables/usePageHead', () => ({ usePageHead: usePageHeadMock }));

import config from '../../../lib/services/config';
import AuthForgotView from '../views/forgot.view.vue';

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
 * Mount the forgot-password view with Vuetify installed and VForm controlled by a stub.
 * @param {object|false} formStub - VForm component definition controlling validation outcome, or false for the real one.
 * @returns {import('@vue/test-utils').VueWrapper} mounted wrapper
 */
const mountView = (formStub = makeFormStub()) =>
  mount(AuthForgotView, {
    global: {
      plugins: [createVuetify()],
      mocks: { config: mockConfig, $route: { query: {} }, $router: { push: vi.fn() } },
      stubs: { RouterLink: true, VForm: formStub },
    },
  });

describe('auth.forgot.view', () => {
  it('gives the page its own head title and description', () => {
    usePageHeadMock.mockClear();
    mountView();
    expect(usePageHeadMock).toHaveBeenCalledWith({
      title: 'Forgot password',
      description: config.app?.title ? `Reset the password of your ${config.app.title} account.` : 'Reset the password of your account.',
    });
  });

  beforeEach(() => {
    setActivePinia(createPinia());
    forgotMock.mockReset();
  });

  describe('validate()', () => {
    it('calls forgot with exactly { email } — no extra arguments', async () => {
      forgotMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView();

      wrapper.vm.email = 'forgot@example.com';

      await wrapper.vm.validate();

      expect(forgotMock).toHaveBeenCalledTimes(1);
      expect(forgotMock).toHaveBeenCalledWith({ email: 'forgot@example.com' });
    });

    it('does not call forgot when form is invalid', async () => {
      const wrapper = mountView(makeFormStub(false));

      await wrapper.vm.validate();

      expect(forgotMock).not.toHaveBeenCalled();
    });

    it('does not throw when forgot rejects', async () => {
      forgotMock.mockRejectedValueOnce(new Error('network error'));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const wrapper = mountView();

      wrapper.vm.email = 'forgot@example.com';

      await expect(wrapper.vm.validate()).resolves.toBeUndefined();
      consoleSpy.mockRestore();
    });

    it('shows the error when forgot fails', async () => {
      forgotMock.mockRejectedValueOnce(new Error('Could not send the reset link. Please try again.'));
      const wrapper = mountView();

      wrapper.vm.email = 'forgot@example.com';
      await wrapper.vm.validate();
      await wrapper.vm.$nextTick();

      expect(wrapper.find('[data-test="forgot-error"]').text()).toContain('Could not send the reset link. Please try again.');
    });

    it('clears a previous success message when a new submit starts', async () => {
      mailState.message = 'Reset email sent';
      forgotMock.mockRejectedValueOnce(new Error('Could not send the reset link. Please try again.'));
      const wrapper = mountView();

      wrapper.vm.email = 'forgot@example.com';
      await wrapper.vm.validate();
      await wrapper.vm.$nextTick();

      expect(mailState.message).toBe('');
      expect(wrapper.find('[data-test="forgot-error"]').exists()).toBe(true);
    });

    it('shows no error when forgot succeeds', async () => {
      forgotMock.mockResolvedValueOnce(undefined);
      const wrapper = mountView();

      wrapper.vm.email = 'forgot@example.com';
      await wrapper.vm.validate();
      await wrapper.vm.$nextTick();

      expect(wrapper.find('[data-test="forgot-error"]').exists()).toBe(false);
    });
  });

  describe('form submit (real VForm and VBtn)', () => {
    let wrapper;
    let nativeSubmit;

    beforeEach(async () => {
      nativeSubmit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
      forgotMock.mockResolvedValue(undefined);
      wrapper = mountView(false);
      // A click on a submit button only submits a form that is in the document.
      document.body.appendChild(wrapper.element);
      await flushPromises();
      wrapper.vm.email = 'jane@example.com';
      await flushPromises();
    });

    afterEach(() => wrapper.unmount());

    it('runs the store action once and prevents the native submit when the form is submitted', async () => {
      const event = new Event('submit', { bubbles: true, cancelable: true });
      wrapper.find('form').element.dispatchEvent(event);
      await flushPromises();

      expect(forgotMock).toHaveBeenCalledTimes(1);
      expect(forgotMock).toHaveBeenCalledWith({ email: 'jane@example.com' });
      expect(event.defaultPrevented).toBe(true);
      // VForm submits natively by itself when its submit event is not prevented.
      expect(nativeSubmit).not.toHaveBeenCalled();
    });

    it('has one submit button, and a click on it runs the store action once', async () => {
      const buttons = wrapper.findAll('button[type="submit"]');
      expect(buttons.map((button) => button.text())).toEqual(['Send Reset Link']);

      buttons[0].element.click();
      await flushPromises();

      expect(forgotMock).toHaveBeenCalledTimes(1);
    });
  });
});
