import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { shallowMount } from '@vue/test-utils';
import { useInvitationsStore } from '../stores/invitations.store';
import InvitationsAccount from '../views/invitations.account.view.vue';

vi.mock('../../../lib/services/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
vi.mock('../../../lib/services/config', () => ({
  default: {
    api: { protocol: 'http', host: 'localhost', port: '3000', base: 'api' },
    vuetify: { theme: { flat: true, rounded: 'rounded-lg' } },
  },
}));

const authStoreMock = vi.hoisted(() => ({ serverConfig: null }));
vi.mock('../../auth/stores/auth.store', () => ({
  useAuthStore: () => authStoreMock,
}));

const stubs = {
  // Render the #status slot so the chip template function is invoked
  coreDataTableComponent: {
    template: `<div><slot name="status" :item="{ id:'s1', email:'a@b.co', usedAt: null, expiresAt: '2999-01-01' }" /></div>`,
  },
  'v-container': { template: '<div><slot /></div>' },
  'v-row': { template: '<div><slot /></div>' },
  'v-col': { template: '<div><slot /></div>' },
  'v-btn': { template: '<button @click="$emit(\'click\')"><slot /></button>', emits: ['click'] },
  'v-card': { template: '<div><slot /></div>' },
  'v-alert': { template: '<div class="v-alert"><slot /><button class="alert-close" @click="$emit(\'click:close\')"></button></div>', emits: ['click:close'] },
  'v-text-field': { template: '<input class="vtext-field" @input="$emit(\'update:modelValue\', $event.target.value)" />', emits: ['update:modelValue'], props: ['rules', 'modelValue'] },
  'v-form': { template: '<form @submit.prevent="$emit(\'update:modelValue\', true)"><slot /></form>', emits: ['update:modelValue'], props: ['modelValue'] },
  'v-chip': { template: '<span><slot /></span>' },
  'v-icon': { template: '<i />' },
};

/**
 * Mount InvitationsAccount in shallow mode with shared stubs.
 * @returns {import('@vue/test-utils').VueWrapper} Mounted component wrapper.
 */
const mountView = () =>
  shallowMount(InvitationsAccount, {
    global: {
      mocks: { config: { vuetify: { theme: { flat: true, rounded: 'rounded-lg' } }, app: { url: 'https://app.example.test' } } },
      stubs,
    },
  });

describe('invitations.account.view', () => {
  let store;
  beforeEach(() => {
    authStoreMock.serverConfig = { sign: { in: true, up: false } };
    setActivePinia(createPinia());
    store = useInvitationsStore();
    store.getInvitations = vi.fn().mockResolvedValue();
    store.getReferralCode = vi.fn().mockResolvedValue();
    store.createInvitation = vi.fn().mockResolvedValue({ id: '9', email: 'x@y.co' });
  });

  it('exposes invitations from the invitations store', () => {
    store.invitations = [{ id: '1', email: 'a@b.co', usedAt: null, expiresAt: null }];
    const wrapper = mountView();
    expect(wrapper.vm.invitations).toEqual([{ id: '1', email: 'a@b.co', usedAt: null, expiresAt: null }]);
  });

  it('loads the referral code on mount and builds the shareable link from it (#4754)', () => {
    store.referralCode = 'abcdefghijklmnop';
    const wrapper = mountView();
    expect(store.getReferralCode).toHaveBeenCalled();
    expect(wrapper.vm.referralLink).toBe('https://app.example.test/signup?ref=abcdefghijklmnop');
    expect(wrapper.find('[data-test="referral-link"]').text()).toContain('/signup?ref=abcdefghijklmnop');
  });

  it('hides the referral link card when the server exposes no code (referral disabled)', () => {
    store.referralCode = null;
    const wrapper = mountView();
    expect(wrapper.vm.referralLink).toBeNull();
    expect(wrapper.find('[data-test="referral-link"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="copy-referral-link"]').exists()).toBe(false);
  });

  it('copies the personal link and flips the button label', async () => {
    store.referralCode = 'abcdefghijklmnop';
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const wrapper = mountView();
    await wrapper.find('[data-test="copy-referral-link"]').trigger('click');
    await wrapper.vm.$nextTick();
    expect(writeText).toHaveBeenCalledWith('https://app.example.test/signup?ref=abcdefghijklmnop');
    expect(wrapper.vm.referralCopied).toBe(true);
  });

  it('exposes the store error (surfaced as a banner)', () => {
    store.error = 'boom';
    const wrapper = mountView();
    expect(wrapper.vm.error).toBe('boom');
  });

  it('fetchInvitations delegates to the store', async () => {
    const wrapper = mountView();
    await wrapper.vm.fetchInvitations();
    expect(store.getInvitations).toHaveBeenCalled();
  });

  it('inviteStatus derives Accepted / Expired / Pending', () => {
    const wrapper = mountView();
    expect(wrapper.vm.inviteStatus({ usedAt: '2026-01-01' }).label).toBe('Accepted');
    expect(wrapper.vm.inviteStatus({ usedAt: null, expiresAt: '2000-01-01' }).label).toBe('Expired');
    expect(wrapper.vm.inviteStatus({ usedAt: null, expiresAt: '2999-01-01' }).label).toBe('Pending');
  });

  it('inviteStatus derives Revoked (revokedAt or status) ahead of expiry', () => {
    const wrapper = mountView();
    expect(wrapper.vm.inviteStatus({ revokedAt: '2026-01-01', expiresAt: '2000-01-01' }).label).toBe('Revoked');
    expect(wrapper.vm.inviteStatus({ status: 'revoked' }).label).toBe('Revoked');
  });

  it('submitInvite no-ops when the form is invalid', async () => {
    const wrapper = mountView();
    wrapper.vm.inviteForm.valid = false;
    wrapper.vm.inviteForm.email = 'whatever@b.co';
    await wrapper.vm.submitInvite();
    expect(store.createInvitation).not.toHaveBeenCalled();
  });

  it('submitInvite (valid) creates the invite, resets the email, refreshes the list', async () => {
    const wrapper = mountView();
    wrapper.vm.inviteForm.valid = true;
    wrapper.vm.inviteForm.email = 'new@b.co';
    await wrapper.vm.submitInvite();
    expect(store.createInvitation).toHaveBeenCalledWith('new@b.co');
    expect(store.getInvitations).toHaveBeenCalled();
    expect(wrapper.vm.inviteForm.email).toBe('');
    expect(wrapper.vm.inviteForm.loading).toBe(false);
  });

  it('submitInvite error path: loading ends false, email NOT reset, no throw', async () => {
    store.createInvitation = vi.fn().mockRejectedValue(new Error('Server error'));
    const wrapper = mountView();
    wrapper.vm.inviteForm.valid = true;
    wrapper.vm.inviteForm.email = 'fail@b.co';
    await expect(wrapper.vm.submitInvite()).resolves.toBeUndefined();
    expect(wrapper.vm.inviteForm.loading).toBe(false);
    // create threw before the email reset → email is preserved so the user can retry
    expect(wrapper.vm.inviteForm.email).toBe('fail@b.co');
    expect(store.getInvitations).not.toHaveBeenCalled();
  });

  it('clearError nulls the store error', () => {
    store.error = 'oops';
    const wrapper = mountView();
    wrapper.vm.clearError();
    expect(store.error).toBeNull();
  });

  it('rules.required returns true for a value, error string for empty', () => {
    const wrapper = mountView();
    expect(wrapper.vm.rules.required('x')).toBe(true);
    expect(wrapper.vm.rules.required('')).toBe('Required');
  });

  it('rules.mail returns true for a valid email, error string for garbage', () => {
    const wrapper = mountView();
    expect(wrapper.vm.rules.mail('user@example.com')).toBe(true);
    expect(wrapper.vm.rules.mail('not-an-email')).toBe('E-mail must be valid');
  });

  it('referralSummary derives counts by status from a mixed list', () => {
    store.invitations = [
      { id: '1', usedAt: '2026-01-01', expiresAt: '2999-01-01' }, // joined
      { id: '2', usedAt: '2026-02-01', expiresAt: '2000-01-01' }, // joined (usedAt wins over expiry)
      { id: '3', usedAt: null, expiresAt: '2000-01-01' }, // expired
      { id: '4', usedAt: null, expiresAt: '2999-01-01' }, // pending
      { id: '5', usedAt: null, revokedAt: '2026-03-01', expiresAt: '2999-01-01' }, // revoked — NOT pending
    ];
    const wrapper = mountView();
    expect(wrapper.vm.referralSummary).toEqual({ total: 5, joined: 2, pending: 1, expired: 1, revoked: 1 });
    expect(wrapper.vm.referralSummary.revoked).toBe(1);
    expect(wrapper.vm.referralSummary.pending).toBe(1);
  });

  it('referralSummary on an empty list is all zeros', () => {
    store.invitations = [];
    const wrapper = mountView();
    expect(wrapper.vm.referralSummary).toEqual({ total: 0, joined: 0, pending: 0, expired: 0, revoked: 0 });
  });

  it('renders the My referrals summary chips (expired chip hidden at zero)', () => {
    store.invitations = [
      { id: '1', usedAt: '2026-01-01', expiresAt: '2999-01-01' },
      { id: '2', usedAt: null, expiresAt: '2999-01-01' },
      { id: '3', usedAt: null, expiresAt: '2999-01-01' },
    ];
    const wrapper = mountView();
    expect(wrapper.text()).toContain('My referrals');
    const summary = wrapper.find('[data-test="referrals-summary"]');
    expect(summary.exists()).toBe(true);
    expect(summary.text()).toContain('3 invited');
    expect(summary.text()).toContain('1 joined');
    expect(summary.text()).toContain('2 pending');
    expect(summary.text()).not.toContain('expired');
  });

  it('renders the expired chip when expired invitations exist', () => {
    store.invitations = [{ id: '1', usedAt: null, expiresAt: '2000-01-01' }];
    const wrapper = mountView();
    expect(wrapper.find('[data-test="referrals-summary"]').text()).toContain('1 expired');
  });

  it('no longer renders the referral-rewards placeholder (#4504 — reward path shipped)', () => {
    const wrapper = mountView();
    expect(wrapper.find('[data-test="referral-rewards-placeholder"]').exists()).toBe(false);
  });

  it('signup open: replaces the invite form with the informational alert', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: true } };
    const wrapper = mountView();
    const alert = wrapper.find('[data-test="referrals-open-signup-alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain('Referral invitations are inactive on this deployment because public signup is open.');
    expect(wrapper.find('form').exists()).toBe(false);
  });

  it('signup closed: renders the invite form, no open-signup alert', () => {
    const wrapper = mountView();
    expect(wrapper.find('[data-test="referrals-open-signup-alert"]').exists()).toBe(false);
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('unknown server config (null) is treated as closed — form stays (backend CASL is the real gate)', () => {
    authStoreMock.serverConfig = null;
    const wrapper = mountView();
    expect(wrapper.vm.signupOpen).toBe(false);
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('keeps the My referrals list visible read-only when signup is open', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: true } };
    store.invitations = [{ id: '1', usedAt: null, expiresAt: '2999-01-01' }];
    const wrapper = mountView();
    expect(wrapper.text()).toContain('My referrals');
    expect(wrapper.find('[data-test="referrals-summary"]').exists()).toBe(true);
  });

  // #4500: user-facing invitations opt-in — the invite form stays available
  // even with public signup open, when the deployment exposes the flag.
  it('signup closed: userFacingInvitations is false by default, form renders (unchanged)', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: false } };
    const wrapper = mountView();
    expect(wrapper.vm.userFacingInvitations).toBe(false);
    expect(wrapper.find('[data-test="referrals-open-signup-alert"]').exists()).toBe(false);
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('signup open + userFacing true: renders the form, alert absent', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: true }, invitations: { userFacing: true } };
    const wrapper = mountView();
    expect(wrapper.vm.userFacingInvitations).toBe(true);
    expect(wrapper.find('[data-test="referrals-open-signup-alert"]').exists()).toBe(false);
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('signup open + userFacing undefined (old backend, no exposure): renders the alert, form absent', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: true } };
    const wrapper = mountView();
    expect(wrapper.vm.userFacingInvitations).toBe(false);
    const alert = wrapper.find('[data-test="referrals-open-signup-alert"]');
    expect(alert.exists()).toBe(true);
    expect(wrapper.find('form').exists()).toBe(false);
  });

  it('signup open + userFacing false: renders the alert, form absent', () => {
    authStoreMock.serverConfig = { sign: { in: true, up: true }, invitations: { userFacing: false } };
    const wrapper = mountView();
    expect(wrapper.vm.userFacingInvitations).toBe(false);
    expect(wrapper.find('[data-test="referrals-open-signup-alert"]').exists()).toBe(true);
    expect(wrapper.find('form').exists()).toBe(false);
  });
});

describe('invitations.account.view — one-time copy-link (#3834)', () => {
  let store;
  const writeText = vi.fn();

  beforeEach(() => {
    // Task 2b's describe leaves the hoisted auth-store mock with signup OPEN
    // ({ sign: { up: true } }), which hides the <template v-else> form branch
    // these tests render into — reset to the signup-closed default first.
    authStoreMock.serverConfig = { sign: { in: true, up: false } };
    setActivePinia(createPinia());
    store = useInvitationsStore();
    store.getInvitations = vi.fn().mockResolvedValue();
    store.createInvitation = vi.fn().mockResolvedValue({ id: '9', email: 'x@y.co', token: 'tok-9' });
    writeText.mockReset().mockResolvedValue();
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  it('submitInvite surfaces the one-time copy link when the response carries a token', async () => {
    const wrapper = mountView();
    wrapper.vm.inviteForm.valid = true;
    wrapper.vm.inviteForm.email = 'new@b.co';
    await wrapper.vm.submitInvite();
    expect(wrapper.vm.createdLink).toBe('https://app.example.test/signup?inviteToken=tok-9');
    expect(wrapper.vm.linkCopied).toBe(false);
    expect(wrapper.vm.inviteForm.email).toBe(''); // form still resets
  });

  it('submitInvite without a token leaves the link block hidden (no dead link)', async () => {
    store.createInvitation = vi.fn().mockResolvedValue({ id: '9', email: 'x@y.co' });
    const wrapper = mountView();
    wrapper.vm.inviteForm.valid = true;
    wrapper.vm.inviteForm.email = 'new@b.co';
    await wrapper.vm.submitInvite();
    expect(wrapper.vm.createdLink).toBeNull();
  });

  it('renders the one-time link block with the copy button when createdLink is set', async () => {
    const wrapper = mountView();
    wrapper.vm.createdLink = 'https://app.example.test/signup?inviteToken=tok-9';
    await wrapper.vm.$nextTick();
    const block = wrapper.find('[data-test="invite-created-link"]');
    expect(block.exists()).toBe(true);
    expect(block.text()).toContain('signup?inviteToken=tok-9');
    // Shown as text: session replay must not record it.
    expect(block.classes()).toContain('ph-no-capture');
    expect(wrapper.find('[data-test="copy-invite-link"]').exists()).toBe(true);
  });

  it('copyCreatedLink writes to the clipboard and flips Copy link → Copied', async () => {
    const wrapper = mountView();
    wrapper.vm.createdLink = 'https://app.example.test/signup?inviteToken=tok-9';
    await wrapper.vm.copyCreatedLink();
    expect(writeText).toHaveBeenCalledWith('https://app.example.test/signup?inviteToken=tok-9');
    expect(wrapper.vm.linkCopied).toBe(true);
  });

  it('copyCreatedLink clipboard failure: no throw, Copied not shown', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    const wrapper = mountView();
    wrapper.vm.createdLink = 'https://app.example.test/signup?inviteToken=tok-9';
    await expect(wrapper.vm.copyCreatedLink()).resolves.toBeUndefined();
    expect(wrapper.vm.linkCopied).toBe(false);
  });
});
