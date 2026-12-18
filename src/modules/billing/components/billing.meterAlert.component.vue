<template>
  <!-- Usage toasts (80 %, quota reached, nothing left) — emitted once per meter week cycle.
       Gated by `isLoggedIn && meterMode` so non-billing apps stay dormant.
       Bottom corner by default: the app message owns the top one, so both stay readable when open at once.
       Place and lift come from `config.billing.meterAlert` (see `location` / `bottomOffset` below). -->
  <v-snackbar
    v-if="isLoggedIn && meterMode"
    v-model="meterAlert.visible"
    class="billing-meter-alert"
    :location="location"
    :style="{ '--billing-meter-alert-offset': `${bottomOffset}px` }"
    :timeout="6000"
    :color="meterAlert.color"
  >
    {{ meterAlert.text }}
    <template #actions>
      <v-btn icon @click="meterAlert.visible = false">
        <v-icon icon="fa-solid fa-circle-xmark" />
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
/**
 * Module dependencies.
 */
import { useAuthStore } from '../../auth/stores/auth.store';
import { useBillingStore } from '../stores/billing.store';
import { useMeterState } from '../composables/billing.useMeter';

/**
 * @desc Toast of each usage level, lowest first. `quota` = the weekly quota is used but
 * extras are left; `empty` = nothing left to spend, the server refuses the work.
 */
const ALERTS = {
  80: { color: 'warning', text: "You've used 80% of your weekly quota" },
  quota: { color: 'warning', text: 'Weekly quota reached — now using your extra units' },
  empty: { color: 'error', text: 'No units remaining' },
};
const LEVELS = ['80', 'quota', 'empty'];

/**
 * @desc In-app usage toast, from the same values as the nav gauge and the billing page.
 * Mounted once at the app shell by `billing.app.js` (via `useShellExtras`),
 * only while the billing module is active.
 */
export default {
  name: 'BillingMeterAlert',
  /**
   * @desc Wire the stores and the shared meter values once. `useMeterState`, not
   * `useMeter`: this component is mounted on every page and must not fetch or poll.
   * @returns {Object}
   */
  setup() {
    const { progress: meterProgress, quota: meterQuota, totalRemaining, unlimited } = useMeterState();
    return { authStore: useAuthStore(), billingStore: useBillingStore(), meterProgress, meterQuota, totalRemaining, unlimited };
  },
  data() {
    return {
      /**
       * @desc In-app compute threshold toast state.
       * Deduped per meter week cycle via `meterAlertedKeys`.
       */
      meterAlert: {
        visible: false,
        color: 'warning',
        text: '',
      },
      /**
       * @desc Tracks which `${orgId}:${weekKey}:${level}` tuple has already been alerted.
       * Deduplication guard so the same threshold is only toasted once per billing week
       * per organization. Including the org ID prevents cross-org suppression when
       * the user switches organizations within the same billing week.
       * Format: `"{orgId}:{weekKey}:{level}"` — e.g. `"org_abc:2026-W18:quota"`.
       * @type {Set<string>}
       */
      meterAlertedKeys: new Set(),
    };
  },
  computed: {
    /**
     * @desc Where the toast opens, from `config.billing.meterAlert.location` (a Vuetify
     * snackbar location). Default: the bottom corner the app message does not use.
     * @returns {string}
     */
    location() {
      return this.config?.billing?.meterAlert?.location ?? 'bottom right';
    },
    /**
     * @desc Pixels between the toast and the screen bottom, from
     * `config.billing.meterAlert.bottomOffset`, so an app can lift it above its own bottom
     * controls. Anything but a finite number >= 0 falls back to 0.
     * @returns {number}
     */
    bottomOffset() {
      const offset = this.config?.billing?.meterAlert?.bottomOffset;
      return Number.isFinite(offset) && offset >= 0 ? offset : 0;
    },
    isLoggedIn() {
      return this.authStore.isLoggedIn;
    },
    /**
     * @desc Whether compute meter mode is active for this session.
     * Gate: `serverConfig.billing.meterMode === true`. Defaults to `false` so
     * non-billing apps stay dormant.
     * @returns {boolean}
     */
    meterMode() {
      return this.authStore.serverConfig?.billing?.meterMode === true;
    },
    /**
     * @desc The usage meter once the config and the user are loaded too, else null. On a
     * page reload the meter can land first, and an admin would look like any user.
     * @returns {Object|null}
     */
    readyMeter() {
      return this.meterMode && this.isLoggedIn && this.authStore.user ? this.billingStore.usageMeter : null;
    },
    /**
     * @desc Usage level to announce, null when there is nothing to say: no limit
     * (global admin), meter not loaded, or under 80 %. The 80 % toast is about the
     * weekly quota, so a plan without one goes straight to `empty`.
     * @returns {'80'|'quota'|'empty'|null}
     */
    alertLevel() {
      if (this.unlimited || this.meterProgress < 80) return null;
      if (this.meterProgress < 100) return this.meterQuota > 0 ? '80' : null;
      return this.totalRemaining > 0 ? 'quota' : 'empty';
    },
    /**
     * @desc Current meter week key — used to namespace dedup guards so alerts
     * reset automatically each new billing week.
     * @returns {string|null}
     */
    meterWeekKey() {
      return this.billingStore.usageMeter?.weekKey ?? null;
    },
    /**
     * @desc Active organization ID — included in the meter alert dedupe key so
     * switching organizations within the same billing week does not suppress
     * alerts for the newly selected org.
     * @returns {string}
     */
    activeOrgId() {
      const org = this.authStore.user?.currentOrganization;
      return (org?._id || org?.id || org) ?? 'global';
    },
  },
  watch: {
    /**
     * @desc Close the toast and drop the account's billing data at sign-out, so nothing
     * of it is left for the next user of this tab. Not at sign-in: the new user's first
     * request may be out.
     * @param {boolean} loggedIn - Signed-in state
     */
    isLoggedIn(loggedIn) {
      if (loggedIn) return;
      this.meterAlert.visible = false;
      this.billingStore.clearAccount();
    },
    /**
     * @desc On each fresh meter, show the toast of the level reached, once per org, week
     * and level. Watches the meter, not the level: a new week or another org can start
     * at the same level. Lower levels are marked too, so they do not fire afterwards.
     * Gated on `meterMode && isLoggedIn` so non-billing apps stay dormant.
     */
    readyMeter(meter) {
      const level = this.alertLevel;
      if (!meter || !level) return;
      const prefix = `${this.activeOrgId}:${this.meterWeekKey ?? 'unknown'}`;
      if (this.meterAlertedKeys.has(`${prefix}:${level}`)) return;
      LEVELS.slice(0, LEVELS.indexOf(level) + 1).forEach((l) => this.meterAlertedKeys.add(`${prefix}:${l}`));
      this.meterAlert = { visible: true, ...ALERTS[level] };
    },
  },
};
</script>

<style>
/* Vuetify pads a snackbar by the space bottom app bars reserve. The only one here is the
   footer, which scrolls with the page, so that space would lift the toast mid-screen.
   The app's own offset (`config.billing.meterAlert.bottomOffset`) replaces it. */
.billing-meter-alert.v-snackbar {
  padding-bottom: var(--billing-meter-alert-offset, 0px);
}
</style>
