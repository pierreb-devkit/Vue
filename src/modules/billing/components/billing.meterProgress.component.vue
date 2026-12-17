<!--
  BillingMeterProgressComponent
  ==============================
  Compact meter usage widget (bar or donut variant).
  Emits `click` for parent-driven drilldown (e.g. open a usage drawer).

  DISPLAY CONTRACT (Task 4 — T5/T6 consumers):
  - % is always the primary visible value (summary row + donut center).
  - Raw compute units (used / quota) are surfaced ONLY via tooltip on hover/focus,
    and ONLY when overage > 0 (overflow state). In normal state there is no tooltip.
  - Extras badge (+N compute) renders inline in summary when extras > 0 and not in overage.
  - Owed state (balance below zero): full error-colored bar, "N owed" instead of the %
    in the label and summary rows.
  - Overage state: error-colored % + exclamation icon that activates the raw-units tooltip.

  STABLE API for T5 (BillingNavComputeGaugeComponent) and T6 (billing.subscriptions.component.vue):
  - Callers pass used/quota/extras/overage/netRemainingRaw/owed/progress/unlimited/label/variant.
  - clampedProgress (Number 0-100) is accessible for parent reads.
  - thresholdColor ('success'|'warning'|'error') is accessible for parent reads.

  USAGE:
  <BillingMeterProgressComponent :used="120" :quota="200" :extras="30" label="Compute" />
  <BillingMeterProgressComponent :used="180" :quota="200" variant="donut" />
  <BillingMeterProgressComponent :used="220" :quota="200" :overage="20" :net-remaining-raw="-20" />

  PROPS:
  - used             (Number, required) : credits consumed
  - quota            (Number, required) : included weekly quota
  - extras           (Number, default 0): extras-pack credits remaining
  - overage          (Number, default 0): credits consumed beyond quota (>0 when over)
  - netRemainingRaw  (Number, default 0): unclamped remaining (can be negative when over quota)
  - owed             (Number, default 0): units owed when the balance is below zero
  - progress         (Number, optional) : percentage to show, from useMeter; worked out from used/quota when absent
  - unlimited        (Boolean, default false): no limit applies, "Unlimited" replaces the percentage
  - label            (String, optional) : widget label
  - variant          ('bar'|'donut', default 'bar') : visual style

  EVENTS:
  - click : emitted when the widget is interacted with (for drilldown)
-->
<template>
  <div
    class="billing-meter-progress"
    :class="{ 'cursor-pointer': hasClickListener }"
    :role="hasClickListener ? 'button' : undefined"
    :aria-label="ariaLabel"
    :tabindex="hasClickListener ? 0 : undefined"
    @click="onInteract"
    @keydown.enter="onInteract"
    @keydown.space.prevent="onInteract"
  >
    <!-- Label row -->
    <div
      v-if="label"
      class="d-flex justify-space-between text-body-medium text-medium-emphasis mb-1"
    >
      <span>{{ label }}</span>
      <span
        class="font-weight-medium"
        :class="isOver ? 'text-error' : ''"
      >{{ usageLabel }}</span>
    </div>

    <!-- Bar variant -->
    <template v-if="variant === 'bar'">
      <v-progress-linear
        :model-value="clampedProgress"
        :color="thresholdColor"
        rounded
        height="10"
        bg-color="surface-variant"
      />
    </template>

    <!-- Donut variant -->
    <template v-else>
      <div class="billing-meter-progress__donut d-flex justify-center">
        <v-progress-circular
          :model-value="clampedProgress"
          :color="thresholdColor"
          :size="64"
          :width="6"
        >
          <span class="text-body-small font-weight-bold">{{ clampedProgress }}%</span>
        </v-progress-circular>
      </div>
    </template>

    <!-- Summary text: % (or the units owed) is primary, compute units in tooltip on overflow only -->
    <div
      class="billing-meter-progress__summary text-body-small text-medium-emphasis mt-1 d-flex align-center ga-1"
      :aria-live="isOver ? 'assertive' : 'polite'"
    >
      <!-- Primary value: percentage, or the units owed below zero -->
      <span
        class="font-weight-medium"
        :class="isOver ? 'text-error' : ''"
      >
        {{ usageLabel }}
      </span>

      <!-- Compute detail tooltip — shown only when in overage (overflow state) -->
      <v-tooltip
        v-if="effectiveOverage > 0"
        :text="`${used} / ${quota} over by ${effectiveOverage} compute`"
        location="top"
      >
        <template #activator="{ props: tp }">
          <v-icon
            v-bind="tp"
            icon="fa-solid fa-circle-exclamation"
            color="error"
            size="x-small"
            tabindex="0"
            role="img"
            class="cursor-help"
            :aria-label="`${used} of ${quota} used, ${effectiveOverage} over quota`"
          />
        </template>
      </v-tooltip>

      <!-- Extras badge when present and not in overage -->
      <v-chip
        v-else-if="extras > 0"
        size="x-small"
        color="info"
        variant="tonal"
        class="ml-1"
      >
        +{{ extras }} compute
      </v-chip>
    </div>
  </div>
</template>

<script>
/**
 * Module dependencies.
 */
import { computed, getCurrentInstance } from 'vue';

/**
 * Component definition.
 */
export default {
  name: 'BillingMeterProgressComponent',

  props: {
    /**
     * @desc Credits consumed this period.
     */
    used: {
      type: Number,
      required: true,
    },
    /**
     * @desc Included quota for this period.
     */
    quota: {
      type: Number,
      required: true,
    },
    /**
     * @desc Extras-pack credits remaining (bonus on top of quota).
     */
    extras: {
      type: Number,
      default: 0,
    },
    /**
     * @desc Credits consumed beyond the included quota. Positive when over quota.
     * From useMeter's `overage` export.
     */
    overage: {
      type: Number,
      default: 0,
    },
    /**
     * @desc Unclamped remaining balance (quota - used + extras). Can be negative.
     * From useMeter's `netRemainingRaw` export.
     */
    netRemainingRaw: {
      type: Number,
      default: 0,
    },
    /**
     * @desc Units owed when the balance is below zero, 0 otherwise.
     * From useMeter's `owed` export.
     */
    owed: {
      type: Number,
      default: 0,
    },
    /**
     * @desc Percentage (0-100) to show. From useMeter's `progress` export, which knows
     * the extras balance. Worked out from used / quota when absent.
     */
    progress: {
      type: Number,
      default: null,
    },
    /**
     * @desc True when no limit applies to the user. From useMeter's `unlimited` export.
     */
    unlimited: {
      type: Boolean,
      default: false,
    },
    /**
     * @desc Optional display label shown above the bar/donut.
     */
    label: {
      type: String,
      default: '',
    },
    /**
     * @desc Visual variant: 'bar' (compact linear) or 'donut' (circular).
     */
    variant: {
      type: String,
      default: 'bar',
      validator: (v) => ['bar', 'donut'].includes(v),
    },
  },

  emits: ['click'],

  /**
   * @desc Detects whether the parent registered a click listener so the widget
   * only exposes button semantics when it is genuinely interactive.
   * Accesses vnode.props directly because Vue strips declared emit listeners
   * from $attrs — getCurrentInstance().vnode.props is the only reliable source.
   * @returns {{ hasClickListener: import('vue').ComputedRef<boolean> }}
   */
  setup() {
    const instance = getCurrentInstance();
    const hasClickListener = computed(() => Boolean(instance?.vnode?.props?.onClick));
    return { hasClickListener };
  },

  computed: {
    /**
     * @desc Overage neutralised to 0 whenever quota <= 0. quota <= 0 means there is
     * no quota to exceed, so overage is not a meaningful concept and must never drive
     * the pinned-100%/error state below — this guard is evaluated first, ahead of
     * every branch that reads overage, so a quota <= 0 read can never reach the
     * overage > 0 branch. Positive overage on a quota <= 0 plan is expected: it means
     * usage was funded from a balance outside this quota (e.g. an extras pack).
     * Also 0 when no limit applies (unlimited).
     * @returns {number}
     */
    effectiveOverage() {
      return this.unlimited || this.quota <= 0 ? 0 : this.overage;
    },

    /**
     * @desc True when the meter is past its limit: over quota, or a balance below zero.
     * @returns {boolean}
     */
    isOver() {
      return !this.unlimited && (this.owed > 0 || this.effectiveOverage > 0);
    },

    /**
     * @desc Primary value: "Unlimited" without a limit, the units owed when the balance
     * is below zero, else the percentage.
     * @returns {string}
     */
    usageLabel() {
      if (this.unlimited) return 'Unlimited';
      return this.owed > 0 ? `${this.owed.toLocaleString()} owed` : `${this.clampedProgress}%`;
    },

    /**
     * @desc Usage percentage clamped to [0, 100].
     * When over quota or owing units the bar is pinned to 100% to signal full consumption.
     * Takes `progress` when the caller gives it; unlimited, or a quota of 0, returns 0.
     * @returns {number}
     */
    clampedProgress() {
      if (this.unlimited) return 0;
      if (this.isOver) return 100;
      if (this.progress !== null) return this.progress;
      if (this.quota === 0) return 0;
      return Math.max(0, Math.min(100, Math.round((this.used / this.quota) * 100)));
    },

    /**
     * @desc Vuetify color token based on usage threshold.
     * Overage (used beyond quota) and a balance below zero are the most severe states — always error.
     * green <70%, warning 70-90%, error >=90%, overage > 0 or owed > 0.
     * @returns {string}
     */
    thresholdColor() {
      if (this.isOver) return 'error';
      if (this.clampedProgress >= 90) return 'error';
      if (this.clampedProgress >= 70) return 'warning';
      return 'success';
    },

    /**
     * @desc Unclamped net remaining, derived from quota - used + extras when
     * netRemainingRaw prop is not explicitly provided (default 0 sentinel detection:
     * if overage > 0 and netRemainingRaw === 0, derive internally to avoid showing
     * a misleading "0 remaining" on partial prop usage).
     * @returns {number}
     */
    computedNetRemainingRaw() {
      if (this.effectiveOverage > 0 && this.netRemainingRaw === 0) {
        return this.quota - this.used + this.extras;
      }
      return this.netRemainingRaw;
    },

    /**
     * @desc Accessible ARIA label summarising the current meter state (locale-aware).
     * @returns {string}
     */
    ariaLabel() {
      const base = this.label ? `${this.label}: ` : '';
      if (this.unlimited || this.owed > 0) return `${base}${this.used} used, ${this.usageLabel}`;
      if (this.effectiveOverage > 0) {
        return `${base}${this.used} of ${this.quota} used, ${this.effectiveOverage} over quota`;
      }
      const total = this.quota > 0 ? ` of ${this.quota}` : '';
      return `${base}${this.used}${total} used (${this.clampedProgress}%)`;
    },
  },

  methods: {
    /**
     * @desc Emit click only when a parent is listening for interactive drilldown.
     * @returns {void}
     */
    onInteract() {
      if (!this.hasClickListener) return;
      this.$emit('click');
    },
  },
};
</script>

