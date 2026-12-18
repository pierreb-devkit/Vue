import { describe, it, expect, vi, beforeEach } from 'vitest';
import { shallowMount } from '@vue/test-utils';
import { nextTick } from 'vue';

// Reactive store stand-ins so a mounted alert tracks store updates like a real Pinia store.
const { authState, billingState } = await vi.hoisted(async () => {
  const { reactive } = await import('vue');
  return {
    authState: reactive({ isLoggedIn: true, serverConfig: { billing: { meterMode: true } }, user: { currentOrganization: 'org_a' } }),
    billingState: reactive({ usageMeter: null, extrasBalance: null, fetchUsageMeter: vi.fn(), fetchExtrasBalance: vi.fn(), clearAccount() { this.usageMeter = null; } }),
  };
});
vi.mock('../../auth/stores/auth.store', () => ({ useAuthStore: () => authState }));
vi.mock('../stores/billing.store', () => ({ useBillingStore: () => billingState }));

import BillingMeterAlert from '../components/billing.meterAlert.component.vue';

/**
 * @desc Mount the toast with reactive store stand-ins.
 * @param {Object} [config] - App config exposed as `this.config`
 * @returns {import('@vue/test-utils').VueWrapper}
 */
const mountAlert = (config = {}) => shallowMount(BillingMeterAlert, { global: { mocks: { config } } });

describe('billing.meterAlert.component', () => {
  beforeEach(() => {
    authState.isLoggedIn = true;
    authState.serverConfig = { billing: { meterMode: true } };
    authState.user = { currentOrganization: 'org_a' };
    billingState.usageMeter = null;
  });

  /**
   * @desc Set the meter and wait for the toast to react.
   * @param {number} meterUsed - Units used this week
   * @param {number} meterQuota - Weekly quota
   * @param {number} extrasRemaining - Extras balance
   * @param {string} [weekKey] - Billing week
   * @returns {Promise<void>}
   */
  const setMeter = async (meterUsed, meterQuota, extrasRemaining, weekKey = 'W1') => {
    billingState.usageMeter = { meterUsed, meterQuota, extrasRemaining, weekKey };
    await nextTick();
  };

  it.each([
    ['under 80 %', 50, 100, 0, null],
    ['80 % of the quota', 85, 100, 0, 'warning', '80% of your weekly quota'],
    ['quota reached with extras left', 250, 100, 10000, 'warning', 'now using your extra units'],
    ['quota and extras spent', 250, 100, 0, 'error', 'No units remaining'],
    ['debt that takes all the quota left', 50, 100, -50, 'error', 'No units remaining'],
    ['debt the quota covers', 20, 100, -50, null],
    ['pack spent without a quota', 500, 0, 0, 'error', 'No units remaining'],
    ['balance below zero without a quota', 500, 0, -200, 'error', 'No units remaining'],
    ['pack almost spent without a quota', 450, 0, 50, null],
  ])('%s: used %i, quota %i, extras %i → %s', async (_, used, quota, extras, color, text) => {
    const wrapper = mountAlert();
    await setMeter(used, quota, extras);
    expect(wrapper.vm.meterAlert.visible).toBe(color !== null);
    if (color) {
      expect(wrapper.vm.meterAlert.color).toBe(color);
      expect(wrapper.vm.meterAlert.text).toContain(text);
    }
  });

  it('opens in the bottom corner, away from the top-corner app message (#5016)', async () => {
    const wrapper = mountAlert();
    await setMeter(85, 100, 0);
    expect(wrapper.findComponent({ name: 'VSnackbar' }).attributes('location')).toBe('bottom right');
  });

  it('sits flush with the screen bottom by default', async () => {
    const wrapper = mountAlert();
    await setMeter(85, 100, 0);
    expect(wrapper.findComponent({ name: 'VSnackbar' }).attributes('style')).toContain('--billing-meter-alert-offset: 0px');
  });

  it('opens where the app config says', async () => {
    const wrapper = mountAlert({ billing: { meterAlert: { location: 'top center' } } });
    await setMeter(85, 100, 0);
    expect(wrapper.findComponent({ name: 'VSnackbar' }).attributes('location')).toBe('top center');
  });

  it('lifts by the configured bottom offset', async () => {
    const wrapper = mountAlert({ billing: { meterAlert: { bottomOffset: 96 } } });
    await setMeter(85, 100, 0);
    expect(wrapper.findComponent({ name: 'VSnackbar' }).attributes('style')).toContain('--billing-meter-alert-offset: 96px');
  });

  it.each([-10, '96', NaN, Infinity, null])('falls back to 0 for an invalid bottom offset (%s)', async (bottomOffset) => {
    const wrapper = mountAlert({ billing: { meterAlert: { bottomOffset } } });
    await setMeter(85, 100, 0);
    expect(wrapper.vm.bottomOffset).toBe(0);
    expect(wrapper.findComponent({ name: 'VSnackbar' }).attributes('style')).toContain('--billing-meter-alert-offset: 0px');
  });

  it('never alerts a global admin', async () => {
    authState.user = { currentOrganization: 'org_a', roles: ['user', 'admin'] };
    const wrapper = mountAlert();
    await setMeter(250, 100, -200);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
  });

  it('shows each level once per week, and not a lower one after a higher one', async () => {
    const wrapper = mountAlert();
    const steps = [
      [85, 500, '80'],
      [90, 500, null],
      [100, 500, 'quota'],
      [600, 0, 'empty'],
      [600, 400, null], // extras bought: back to the quota level, already passed
      [85, 400, null],
    ];
    for (const [used, extras, level] of steps) {
      wrapper.vm.meterAlert.visible = false;
      await setMeter(used, 100, extras);
      expect(wrapper.vm.meterAlert.visible).toBe(level !== null);
    }
    await setMeter(0, 100, 400, 'W2');
    await setMeter(85, 100, 400, 'W2');
    expect(wrapper.vm.meterAlert).toMatchObject({ visible: true, color: 'warning' });
  });

  it('announces the same level again for a new week or another organization', async () => {
    const wrapper = mountAlert();
    await setMeter(85, 100, 0, 'W1');
    wrapper.vm.meterAlert.visible = false;
    await setMeter(90, 100, 0, 'W2');
    expect(wrapper.vm.meterAlert.visible).toBe(true);

    wrapper.vm.meterAlert.visible = false;
    authState.user = { currentOrganization: 'org_b' };
    await nextTick();
    expect(wrapper.vm.meterAlert.visible).toBe(false); // still the meter of org_a
    await setMeter(90, 100, 0, 'W2');
    expect(wrapper.vm.meterAlert.visible).toBe(true);
  });

  it('stays dormant when meterMode is off or the user is signed out', async () => {
    authState.serverConfig = { billing: { meterMode: false } };
    let wrapper = mountAlert();
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);

    billingState.usageMeter = null;
    authState.serverConfig = { billing: { meterMode: true } };
    authState.isLoggedIn = false;
    wrapper = mountAlert();
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
  });

  it('waits for the user when the meter lands first on a page reload', async () => {
    authState.user = null;
    let wrapper = mountAlert();
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
    authState.user = { currentOrganization: 'org_a', roles: ['user', 'admin'] };
    await nextTick();
    expect(wrapper.vm.meterAlert.visible).toBe(false);

    authState.user = null;
    wrapper = mountAlert();
    await setMeter(250, 100, 0);
    authState.user = { currentOrganization: 'org_a', roles: ['user'] };
    await nextTick();
    expect(wrapper.vm.meterAlert).toMatchObject({ visible: true, color: 'error' });
    wrapper.vm.meterAlert.visible = false;
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
  });

  it("never alerts the next user of the tab on the previous user's meter", async () => {
    const wrapper = mountAlert();
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(true);

    // signed out with the toast still open: it must not open again for the next user (#5003)
    authState.isLoggedIn = false;
    authState.user = null;
    await nextTick();
    expect(billingState.usageMeter).toBe(null);
    authState.isLoggedIn = true;
    authState.user = { currentOrganization: 'org_b' };
    await nextTick();
    expect(wrapper.vm.meterAlert.visible).toBe(false);

    await setMeter(10, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert).toMatchObject({ visible: true, color: 'error' });
  });

  it('waits for the config when the meter lands first', async () => {
    authState.serverConfig = null;
    const wrapper = mountAlert();
    await setMeter(250, 100, 0);
    expect(wrapper.vm.meterAlert.visible).toBe(false);
    authState.serverConfig = { billing: { meterMode: true } };
    await nextTick();
    expect(wrapper.vm.meterAlert.visible).toBe(true);
  });

  it('never fetches: it is mounted on every page, signed in or not', async () => {
    mountAlert();
    await nextTick();
    expect(billingState.fetchUsageMeter).not.toHaveBeenCalled();
    expect(billingState.fetchExtrasBalance).not.toHaveBeenCalled();
  });
});
