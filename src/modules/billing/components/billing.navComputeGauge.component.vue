<!--
  BillingNavComputeGaugeComponent
  ================================
  Compute usage indicator for the navigation sidenav — same structure as other
  nav items (icon in #prepend, title), only the icon is a colored circle
  reflecting consumption level.

  Hover tooltip exposes the precise figures: "X / Y compute · resets <day>",
  plus optional capacity chips ("N easy / M heavy ops") when the server config
  defines billing.equivalences (rendered via BillingEquivalencesChipsComponent).
  Admin users see a permanent ∞ rainbow state (no quota applies).

  Balance below zero: the ring is full and red, and the label reads "N owed" in red
  instead of the quota percentage.

  Click → navigates to /users/billing.
  Auto-fetches on mount + on window.focus.
  The ring fades/scales in on mount and pulses when usage nears exhaustion
  (>= 80%); both motions respect prefers-reduced-motion.

  Gate: hidden when not logged in or meterMode false.
-->
<template>
  <v-tooltip v-if="show" v-model="tooltipOpen" location="end" :open-delay="200" :open-on-hover="!isTouchDevice" :open-on-click="false">
    <template #activator="{ props: tooltipProps }">
      <v-list-item
        v-bind="tooltipProps"
        :to="'/users/billing'"
        :aria-label="isAdmin ? 'Compute usage: unlimited (admin)' : `Compute usage: ${usageLabel}`"
        aria-haspopup="true"
        :aria-expanded="tooltipOpen ? 'true' : 'false'"
        @touchstart.passive="onTouchActivate"
      >
        <template #prepend>
          <!-- Admin: rainbow circular indicator (full ring) -->
          <div v-if="isAdmin" class="nav-gauge-admin-ring me-8" aria-hidden="true" />
          <!-- Standard: color-coded progress ring (mount fade/scale-in; pulses near exhaustion) -->
          <div v-else class="nav-gauge-ring-enter me-8">
            <v-progress-circular
              :model-value="owed > 0 ? 100 : pctUsed"
              :color="iconColor"
              :class="{ 'nav-gauge-ring-alert': isLow }"
              size="24"
              width="6"
            />
          </div>
        </template>
        <!-- Admin: ∞ rainbow label -->
        <v-list-item-title v-if="isAdmin">
          <span class="admin-rainbow admin-rainbow--text" aria-hidden="true">∞</span>
        </v-list-item-title>
        <v-list-item-title v-else :class="{ 'text-error': owed > 0 }">{{ usageLabel }}</v-list-item-title>
      </v-list-item>
    </template>
    <div v-if="isAdmin">Admin — unlimited compute</div>
    <template v-else>
      <div v-if="owed > 0">{{ usedDisplay }} compute used, {{ usageLabel }}</div>
      <div v-else>{{ usedDisplay }} / {{ totalDisplay }} compute</div>
      <div v-if="resetLabel">{{ resetLabel }}</div>
      <BillingEquivalencesChipsComponent
        v-if="equivalenceChips.length"
        :equivalences="equivalenceChips"
        class="mt-2"
      />
    </template>
  </v-tooltip>
</template>

<script>
import { useBillingStore } from '../stores/billing.store.js';
import { useAuthStore } from '../../auth/stores/auth.store.js';
import { useMeter } from '../composables/billing.useMeter';
import BillingEquivalencesChipsComponent from './billing.equivalencesChips.component.vue';

export default {
  name: 'BillingNavComputeGaugeComponent',

  components: { BillingEquivalencesChipsComponent },

  /**
   * @desc Wires billingStore + authStore + useMeter's `progress` (quota-only while a
   * quota exists; without one, the share of the pack spent, 100 once extras are spent
   * or owed — see #4883), exposed
   * directly as `pctUsed` (matches the server's threshold-alert formula exactly —
   * see the computed docblock removed from here, kept as this comment). Deliberately
   * NOT based on totalQuota (quota + extras): mixing an extras-inclusive denominator
   * into this figure is what let the gauge sit green while the server was alerting
   * at 80%/100% on the same account. totalQuota (computed below) stays for
   * totalRemaining/totalDisplay/equivalenceChips, which legitimately describe
   * extras-inclusive capacity.
   * pollIntervalMs: 0 disables the composable's own polling interval; refreshOnFocus:
   * false skips its document-visibilitychange listener too — the mounted()/
   * beforeUnmount() window-focus listener below already covers "refresh when the
   * user returns to this tab", so enabling both would just be a second mechanism
   * doing the same job. fetchMissingMeterData still runs immediately during
   * composable creation to populate initial meter state, which supersedes this
   * component's own former mount-time fetch (removed from mounted() below).
   * @returns {Object}
   */
  setup() {
    const billingStore = useBillingStore();
    const authStore = useAuthStore();
    const { progress: pctUsed, owed } = useMeter({ pollIntervalMs: 0, refreshOnFocus: false });
    return { billingStore, authStore, pctUsed, owed };
  },

  data() {
    return {
      /** @desc Controls tooltip visibility — bound via v-model to v-tooltip. */
      tooltipOpen: false,
    };
  },

  computed: {
    /**
     * @desc True when the primary input is touch (hover: none media query).
     * Used to gate open-on-hover on the tooltip.
     * @returns {boolean}
     */
    isTouchDevice() {
      if (typeof window === 'undefined') return false;
      return window.matchMedia?.('(hover: none)').matches === true;
    },

    show() {
      if (!this.authStore.isLoggedIn) return false;
      return this.authStore.serverConfig?.billing?.meterMode === true;
    },

    /**
     * @desc True when the authenticated user has the 'admin' role.
     * Admins have unlimited quota — show ∞ rainbow state instead of a progress ring.
     * @returns {boolean}
     */
    isAdmin() {
      return this.authStore.user?.roles?.includes('admin') === true;
    },

    usageMeter() {
      return this.billingStore.usageMeter;
    },

    meterUsed() {
      return this.usageMeter?.meterUsed ?? 0;
    },

    /**
     * @desc Total available compute quota: base allocation + extras purchased.
     * Excludes meterUsed (consumed units).
     * @returns {number}
     */
    totalQuota() {
      if (!this.usageMeter) return 0;
      const { meterQuota = 0, extrasRemaining = 0 } = this.usageMeter;
      return meterQuota + extrasRemaining;
    },

    /**
     * @desc Usage text of the nav item and its aria-label: the units owed when the
     * balance is below zero, else the quota percentage, '—' before the meter loads.
     * @returns {string}
     */
    usageLabel() {
      if (!this.usageMeter) return '—';
      if (this.owed > 0) return `${this.owed.toLocaleString()} owed`;
      return `${this.pctUsed}% of quota`;
    },

    /**
     * @desc Vuetify color token based on usage threshold (80% warning, 100% error).
     * A balance below zero is always error, whatever share of the quota is used.
     * @returns {string}
     */
    iconColor() {
      if (this.owed > 0 || this.pctUsed >= 100) return 'error';
      if (this.pctUsed >= 80) return 'warning';
      return 'success';
    },

    /**
     * @desc True when usage has reached the warning/error band (>= 80%).
     * Drives the low-remaining pulse on the ring.
     * @returns {boolean}
     */
    isLow() {
      return this.iconColor === 'warning' || this.iconColor === 'error';
    },

    /**
     * @desc Remaining compute the gauge can still spend: total quota (included +
     * extras) minus consumed, floored at 0. Consistent with the used/total figures
     * shown in the tooltip; drives the equivalence-chip estimates.
     * @returns {number}
     */
    totalRemaining() {
      return Math.max(0, this.totalQuota - this.meterUsed);
    },

    /**
     * @desc Per-operation capacity equivalences from server config (downstream-defined,
     * opaque passthrough via serverConfig.billing.equivalences). Returns [] when unset.
     * @returns {Array<{kind: string, unitCost: number, label: string}>}
     */
    equivalencesConfig() {
      const eq = this.authStore.serverConfig?.billing?.equivalences;
      return Array.isArray(eq) ? eq : [];
    },

    /**
     * @desc Human-readable remaining-capacity chips derived from the equivalence unit
     * costs: count = floor(totalRemaining / unitCost). Only consumption-scaled kinds
     * (easy/hard) with a finite positive unitCost render — this guards against
     * division-by-zero / Infinity and drops the non-consumption 'feature' kind.
     * Works identically for per-period and one-shot grants (no special branch): when
     * the quota is a one-shot total, totalRemaining is simply the remaining grant.
     * @returns {Array<{kind: string, count: number, label: string}>}
     */
    equivalenceChips() {
      return this.equivalencesConfig
        .filter(
          (e) =>
            e &&
            (e.kind === 'easy' || e.kind === 'hard') &&
            typeof e.label === 'string' &&
            Number.isFinite(e.unitCost) &&
            e.unitCost > 0,
        )
        .map((e) => ({
          kind: e.kind,
          count: Math.floor(this.totalRemaining / e.unitCost),
          label: e.label,
        }));
    },

    usedDisplay() {
      return this.meterUsed.toLocaleString();
    },

    totalDisplay() {
      return this.totalQuota.toLocaleString();
    },

    resetLabel() {
      const resetAt = this.usageMeter?.weekResetAt || this.nextMondayIso();
      try {
        const d = new Date(resetAt);
        const formatted = d.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
        return `resets ${formatted}`;
      } catch {
        return null;
      }
    },
  },

  /**
   * @desc Installs a window-focus listener that re-fetches the usage meter when the
   * user returns to this tab. The initial fetch itself is now owned by useMeter() in
   * setup() (fetchMissingMeterData runs during composable creation, before this hook)
   * — calling it again here would double the mount-time request.
   * @returns {void}
   */
  mounted() {
    this._onFocus = () => this.billingStore.fetchUsageMeter();
    window.addEventListener('focus', this._onFocus);
  },

  beforeUnmount() {
    if (this._onFocus) window.removeEventListener('focus', this._onFocus);
  },

  methods: {
    /** @desc Toggles tooltip open/closed on tap for touch-only users. */
    onTouchActivate() { this.tooltipOpen = !this.tooltipOpen; },

    /**
     * @desc Returns the ISO 8601 string for the next Monday at 00:00 UTC.
     * Used as a fallback reset date when `weekResetAt` is not set on the meter doc.
     * Always returns a future date (minimum 1 day ahead when today is Monday).
     * @returns {string} ISO 8601 UTC string, e.g. "2026-05-18T00:00:00.000Z"
     */
    nextMondayIso() {
      const d = new Date();
      const day = d.getUTCDay();
      const daysUntilMonday = (8 - day) % 7 || 7;
      d.setUTCDate(d.getUTCDate() + daysUntilMonday);
      d.setUTCHours(0, 0, 0, 0);
      return d.toISOString();
    },
  },
};
</script>

<style scoped>
/* ── Admin rainbow ──────────────────────────────────────────────────────── */
.admin-rainbow {
  background: linear-gradient(
    90deg,
    rgb(var(--v-theme-warning)),
    rgb(var(--v-theme-error)),
    rgb(var(--v-theme-secondary)),
    rgb(var(--v-theme-info)),
    rgb(var(--v-theme-success))
  );
}

.admin-rainbow--text {
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Admin ring: 24×24 filled circle with rainbow gradient (matches VProgressCircular size) */
.nav-gauge-admin-ring {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(
    90deg,
    rgb(var(--v-theme-warning)),
    rgb(var(--v-theme-error)),
    rgb(var(--v-theme-secondary)),
    rgb(var(--v-theme-info)),
    rgb(var(--v-theme-success))
  );
  opacity: 0.6;
  flex-shrink: 0;
}

/* ── Nav gauge ring motion (#4349) ──────────────────────────────────────────
   Mount fade/scale-in to draw the eye, plus a low-remaining pulse near
   exhaustion. Both are gated on prefers-reduced-motion: no-preference, so
   reduced-motion users always get a static ring. */
.nav-gauge-ring-enter {
  display: inline-flex;
}

@media (prefers-reduced-motion: no-preference) {
  .nav-gauge-ring-enter {
    animation: nav-gauge-in 420ms ease-out both;
  }

  .nav-gauge-ring-alert {
    animation: nav-gauge-pulse 1.8s ease-in-out infinite;
  }
}

@keyframes nav-gauge-in {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes nav-gauge-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}
</style>
