<template>
  <div>
    <!-- Hero + pricing wrapped in animated blur halo -->
    <homeBlurBackgroundComponent
      no-margin
      full-bleed
      fit-content
      :background-colors="haloPalette.backgroundColors"
      :halo-colors="haloPalette.haloColors"
      :animation-speed="1"
    >
      <v-container class="py-12" :max-width="config.vuetify.theme.maxWidth">
        <!-- Header -->
        <div class="text-center mb-10">
          <h1 class="text-display-small text-sm-display-medium text-md-display-large font-weight-bold mb-3 text-white">{{ header.title || 'Pricing' }}</h1>
          <p class="text-body-large text-white opacity-80">{{ header.subtitle || 'Choose the plan that fits your needs.' }}</p>
        </div>

        <!-- Tab bar — rendered only when the config declares more than one tab -->
        <div v-if="mode === 'both-tabs'" class="d-flex justify-center mb-6" data-test="pricing-tabs">
          <HomeTabsComponent
            :items="tabItems"
            :model-value="activeTab"
            color-mode="light"
            @update:model-value="activeTab = $event"
          />
        </div>

        <!-- Annual toggle — PRESENCE is a page-level fact (any paid plan, any tab);
             ENABLED state is the active tab's own `annualToggle` option. -->
        <BillingPricingToggleComponent
          v-if="hasPaidPlans"
          :annual="effectiveAnnual"
          :disabled="!activeTabConfig?.annualToggle"
          :class="mode === 'both-tabs' ? 'mb-8' : 'mb-10'"
          data-test="pricing-toggle"
          @update:annual="annual = $event"
        />

        <!-- Body — the active tab's filled slot derives what renders here -->
        <v-row v-if="activeTabPlans.length" justify="center" data-test="pricing-plans-grid">
          <v-col v-for="item in resolvedPlanItems" :key="item.id" cols="12" sm="6" v-bind="planColumns">
            <BillingCardComponent
              :item="item"
              @cta-click="onCtaClick"
            />
          </v-col>
        </v-row>
        <BillingPacksComponent
          v-else-if="activeTabConfig?.packs"
          :packs="activeTabPacks"
          data-test="pricing-packs-grid"
        />
        <p v-if="activeTabPlans.length && checkoutBlocked" class="text-body-medium text-white text-center mt-4" data-test="pricing-checkout-blocked">
          Only organization owners and admins can change the plan.
        </p>
      </v-container>
    </homeBlurBackgroundComponent>

    <!-- FAQ on standard background (contrast with halo section) -->
    <homeFaqComponent
      v-if="hasFaqs"
      :setup="faqSetup"
      data-test="pricing-faq"
    />

    <!-- Snackbars (portaled, top-right — matches stack convention from app.vue) -->
    <v-snackbar
      v-model="checkoutCanceled"
      color="info"
      :timeout="6000"
      location="top right"
    >
      Checkout was canceled. You can try again whenever you are ready.
      <template #actions>
        <v-btn variant="text" @click="checkoutCanceled = false">
          Close
        </v-btn>
      </template>
    </v-snackbar>

    <v-snackbar
      :model-value="!!error"
      color="warning"
      :timeout="-1"
      location="top right"
      @update:model-value="error = null"
    >
      {{ error }}
      <template #actions>
        <v-btn variant="text" @click="retryFetchPlans">
          Retry
        </v-btn>
        <v-btn icon="fa-solid fa-xmark" variant="text" size="small" @click="error = null" />
      </template>
    </v-snackbar>

    <v-snackbar
      :model-value="!!checkoutError"
      color="error"
      :timeout="6000"
      location="top right"
      @update:model-value="checkoutError = null"
    >
      {{ checkoutError }}
    </v-snackbar>

    <!-- Dialogs (Vuetify portals them; top-level placement is fine) -->
    <v-dialog v-model="alreadyActiveDialog" max-width="480">
      <v-card class="pa-6">
        <div class="d-flex align-center mb-3">
          <v-icon icon="fa-solid fa-circle-check" color="success" size="small" class="mr-2" />
          <span class="text-title-medium font-weight-medium">Subscription already active</span>
        </div>
        <p class="text-body-medium text-medium-emphasis mb-6">You already have an active subscription. Manage it via the Customer Portal.</p>
        <div class="d-flex flex-wrap ga-3 justify-end">
          <v-btn variant="outlined" class="text-none text-body-medium" @click="alreadyActiveDialog = false">Close</v-btn>
          <v-btn v-if="alreadyActivePortalUrl" color="primary" variant="flat" class="text-none text-body-medium" :href="alreadyActivePortalUrl" target="_blank" rel="noopener noreferrer">Open Customer Portal</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-dialog v-model="downgradeDialog" max-width="480" @keydown.esc="cancelDowngrade">
      <v-card>
        <v-card-title class="text-title-medium font-weight-bold">Confirm plan change</v-card-title>
        <v-card-text class="text-body-medium">{{ `You're switching from ${currentPlanName} to ${pendingDowngradePlanName}. Stripe will pro-rate the difference. The new quota applies right away.` }}</v-card-text>
        <v-card-actions class="ga-2">
          <v-btn variant="text" class="text-none" @click="cancelDowngrade">Cancel</v-btn>
          <v-btn color="primary" variant="flat" class="text-none" :loading="checkoutLoading" @click="confirmDowngrade">Continue to checkout</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { useTheme } from 'vuetify';
import { useBillingStore, clearExtrasIntentId, clearExtrasIntentIds } from '../stores/billing.store';
import { useAuthStore } from '../../auth/stores/auth.store';
import { usePricing } from '../composables/billing.usePricing.js';
import { useCurrencyFormat } from '../composables/billing.useCurrencyFormat.js';
import { validateStripeUrl } from '../lib/stripeRedirect';
import { lacksPayRight } from '../lib/payRights.js';
import { findPlan, planAnnualSavingsPct, planDisplayAmount, resolveTabIndexFromHash } from '../lib/pricingMath.js';
import { isPrerenderCrawl } from '../../../lib/helpers/prerender';
import { usePageHead } from '../../../lib/composables/usePageHead';
import BillingPricingToggleComponent from '../components/billing.pricingToggle.component.vue';
import BillingCardComponent from '../components/billing.card.component.vue';
import BillingPacksComponent from '../components/billing.packs.component.vue';
import homeFaqComponent from '../../home/components/home.faq.component.vue';
import HomeTabsComponent from '../../home/components/utils/home.tabs.component.vue';
import homeBlurBackgroundComponent from '../../home/components/utils/home.blur.background.component.vue';

export default {
  name: 'PricingView',
  components: {
    BillingPricingToggleComponent,
    BillingCardComponent,
    BillingPacksComponent,
    homeFaqComponent,
    HomeTabsComponent,
    homeBlurBackgroundComponent,
  },
  setup() {
    const billingStore = useBillingStore();
    const authStore = useAuthStore();
    const pricing = usePricing();
    const { formatPrice } = useCurrencyFormat();
    const theme = useTheme();
    usePageHead(() => ({
      title: pricing.header.value.title || 'Pricing',
      description: pricing.header.value.subtitle || 'Choose the plan that fits your needs.',
    }));
    return { billingStore, authStore, ...pricing, formatPrice, theme };
  },
  data() {
    return {
      annual: false,
      checkoutCanceled: false,
      checkoutLoading: false,
      checkoutError: null,
      error: null,
      activeTab: 0,
      downgradeDialog: false,
      pendingDowngrade: null,
      alreadyActiveDialog: false,
      alreadyActivePortalUrl: null,
    };
  },
  computed: {
    loading() {
      return this.billingStore.loading;
    },
    currentPlanId() {
      if (!this.authStore.isLoggedIn) return null;
      return this.billingStore.subscription?.plan ?? 'free';
    },
    /**
     * @desc Whether any plan across all tabs is a paid plan (drives toggle visibility).
     * @returns {boolean}
     */
    hasPaidPlans() {
      return this.allPlans.some((p) => p.id !== 'free');
    },
    /**
     * @desc Tab bar items, in config order. HomeTabsComponent stays index-based,
     * so the view maps id↔index itself (same pattern as home.capabilities.component.vue).
     * @returns {Array<{id: string, label: string}>}
     */
    tabItems() {
      return this.tabs.map((tab) => ({ id: tab.id, label: tab.label || tab.id }));
    },
    /**
     * @desc The currently selected tab's config entry.
     * @returns {Object|null}
     */
    activeTabConfig() {
      return this.tabs[this.activeTab] ?? null;
    },
    /**
     * @desc Plans carried by the active tab ([] when it is not a plans tab).
     * @returns {Array<Object>}
     */
    activeTabPlans() {
      return this.activeTabConfig?.plans ?? [];
    },
    /**
     * @desc Packs carried by the active tab ([] when it is not a packs tab).
     * @returns {Array<Object>}
     */
    activeTabPacks() {
      return this.activeTabConfig?.packs ?? [];
    },
    /**
     * @desc Whether annual pricing is actually in effect — the `annual` toggle gated by the active tab's own `annualToggle` option.
     * @returns {boolean}
     */
    effectiveAnnual() {
      return this.annual && !!this.activeTabConfig?.annualToggle;
    },
    /**
     * @desc Desktop grid of the plan cards: three per row, or four when the active tab
     * sets `columns: 4` (from the `lg` width, so four cards never squeeze on a tablet).
     * @returns {{ md?: string, lg?: string }}
     */
    planColumns() {
      return this.activeTabConfig?.columns === 4 ? { lg: '3' } : { md: '4' };
    },
    /**
     * @desc Display name of the plan the user is downgrading to, for the confirm dialog.
     * @returns {string}
     */
    pendingDowngradePlanName() {
      if (!this.pendingDowngrade) return '';
      return findPlan(this.tabs, this.pendingDowngrade.planId)?.plan?.title ?? this.pendingDowngrade.planId;
    },
    /**
     * @desc Display name of the user's current plan, for the downgrade confirm dialog.
     * @returns {string|null}
     */
    currentPlanName() {
      return findPlan(this.tabs, this.currentPlanId)?.plan?.title ?? this.currentPlanId;
    },
    /**
     * @desc Whether the user is a guest (not signed-in).
     * @returns {boolean}
     */
    isGuest() {
      return !this.authStore.isLoggedIn;
    },
    /**
     * @desc Whether the signed-in user cannot start a plan checkout for their organization
     * (plain member — only owners and admins can pay).
     * @returns {boolean}
     */
    checkoutBlocked() {
      return lacksPayRight(this.authStore, 'BillingCheckout');
    },

    /**
     * @desc Build fully-resolved BillingCardComponent items from plans (V4 unified schema).
     * This is the single place where auth state + subscription state + Stripe prices
     * are combined into a flat item object the card can render without any internal logic.
     *
     * V4 plans carry `title`, `subtitle`, `price`, `highlight` directly.
     * Raw Stripe prices (annualPriceObject / monthlyPriceObject) from usePricing()
     * override the static-content price when available (billing interval aware).
     * @returns {Array<Object>}
     */
    resolvedPlanItems() {
      return this.activeTabPlans.map((plan) => {
        const isFree = plan.id === 'free';
        const isCurrent = this.isCurrentPlan(plan.id);

        // Raw Stripe price from usePricing() composable (may be absent for free plan).
        // Gated by effectiveAnnual, not the raw toggle — a tab with annualToggle: false
        // must never let an annual price id reach checkout.
        const activePriceId = this.effectiveAnnual
          ? (plan.annualPriceObject?.id ?? plan.annualPrice?.id ?? null)
          : (plan.monthlyPriceObject?.id ?? plan.monthlyPrice?.id ?? null);

        // Resolve price display — Stripe price objects (when present) override static-content amounts.
        // Both plan shapes (static plan.{monthly,annual}Price or plan.meta.*): see pricingMath.
        let priceAmount;
        let pricePeriod = null;
        let priceNote = null;
        if (isFree) {
          priceAmount = 'Free';
        } else {
          const displayAmt = planDisplayAmount(plan, this.effectiveAnnual);
          if (displayAmt != null) {
            const perMonth = this.effectiveAnnual && this.activeTabConfig?.annualDisplay === 'perMonth';
            priceAmount = this.formatPrice(perMonth ? displayAmt / 12 : displayAmt);
            pricePeriod = this.effectiveAnnual && !perMonth ? '/year' : '/month';
            if (perMonth) priceNote = `billed ${this.formatPrice(displayAmt)} a year`;
          } else {
            priceAmount = 'Pricing unavailable';
          }
        }

        // Resolve CTA
        const pricingUnavailable = !this.loading && !isFree && !activePriceId;
        // Variant/color derive from highlight in every case except "Current Plan"
        // (a fixed, tonal/success treatment) — computed once instead of repeating
        // the same ternary in the guest and logged-in branches below.
        const ctaVariant = isCurrent ? 'tonal' : (plan.highlight ? 'flat' : 'outlined');
        const ctaColor = isCurrent ? 'success' : (plan.highlight ? 'primary' : null);
        let ctaLabel, ctaDisabled, ctaTo;

        if (isCurrent) {
          ctaLabel = 'Current Plan';
          ctaDisabled = true;
          ctaTo = null;
        } else if (this.isGuest) {
          // EVERY guest CTA (free or paid) is a plain navigation to signup — a
          // guest never reaches checkout directly, so it's never gated on
          // pricing/checkout loading state. Preserve the `redirect` query param so
          // the user lands back on the pricing page after signup. v-btn's :to
          // accepts the same shape as $router.push(). The card skips its cta-click
          // emit when cta.to is set (router-link owns the navigation), so the
          // view's onCtaClick guest branch is intentionally a defensive fallback.
          ctaLabel = isFree ? 'Sign up' : plan.cta;
          ctaDisabled = false;
          ctaTo = { path: '/signup', query: { redirect: '/pricing' } };
        } else {
          ctaLabel = plan.cta;
          // Free is not a checkout: a paying customer leaves the plan on the billing page.
          ctaDisabled = isFree || pricingUnavailable || this.checkoutLoading || !activePriceId || this.checkoutBlocked;
          ctaTo = null;
        }

        // Annual savings — rendered as a tonal chip next to the price on annual when discount > 0.
        const annualSavingsPct = planAnnualSavingsPct(plan);
        const priceChip = (this.effectiveAnnual && annualSavingsPct > 0)
          ? { text: this.activeTabConfig?.annualChip || `Save ${annualSavingsPct}%`, color: 'success' }
          : null;

        // Grouped feature sections (additive, optional). When a plan declares `sections`,
        // the card renders them instead of the flat `features` list. `inheritsFrom` is the
        // parent plan id; resolve it to a display name HERE (the card stays dumb) so the card
        // can render a single "Everything in {parentPlanName}, plus" heading.
        // Resolved across every tab — a parent plan's TITLE is a display fact, not a
        // tier comparison, so a cross-tab `inheritsFrom` still resolves to a name.
        const parentPlanName = plan.inheritsFrom
          ? (findPlan(this.tabs, plan.inheritsFrom)?.plan?.title ?? null)
          : null;

        return {
          id: plan.id,
          title: plan.title,
          subtitle: plan.subtitle,
          price: { amount: priceAmount, period: pricePeriod, chip: priceChip, note: priceNote },
          cta: {
            label: ctaLabel,
            variant: ctaVariant,
            color: ctaColor,
            disabled: ctaDisabled,
            loading: !isCurrent && this.checkoutLoading,
            to: ctaTo,
          },
          info: plan.info || null,
          features: plan.features || [],
          sections: plan.sections || null,
          inheritsFrom: plan.inheritsFrom || null,
          parentPlanName,
          badge: plan.badge || null,
          highlight: !!plan.highlight,
          // Internal field — view's onCtaClick resolves priceId from here, not consumed by card.
          _activePriceId: activePriceId,
        };
      });
    },

    /**
     * @desc Build the setup object expected by HomeFaqComponent from static-content faqs.
     * @returns {Object}
     */
    faqSetup() {
      return {
        icon: 'fa-solid fa-circle-question',
        title: this.faqs?.title || 'Frequently asked questions',
        subtitle: this.faqs?.subtitle || null,
        alignment: 'center',
        variant: 'default',
        columns: 1,
        content: this.faqs?.content || [],
      };
    },
    /**
     * @desc Pick the config halo palette for the current theme (light vs dark).
     *       Without one, the blur background falls back to its own default palettes.
     * @returns {{ backgroundColors?: string[], haloColors?: string[] }}
     */
    haloPalette() {
      const isDark = this.theme.global.name.value === 'dark';
      const fromConfig = isDark ? this.halo?.dark : this.halo?.light;
      return fromConfig?.backgroundColors && fromConfig?.haloColors ? fromConfig : {};
    },
  },
  /**
   * Fetches live plans and subscription on component creation, and handles the
   * Stripe checkout redirect query params. The live plans fetch is skipped under
   * the SEO prerender crawl (see isPrerenderCrawl) since its local static server
   * has no API backend and static content already renders the cards.
   * @returns {Promise<void>}
   */
  async created() {
    if (!isPrerenderCrawl()) {
      try {
        await this.billingStore.fetchPlans();
      } catch (err) {
        console.error('Failed to load pricing plans:', err);
        this.error = 'Failed to load pricing. Please try again.';
      }
    }

    const orgsEnabled = this.authStore.serverConfig?.organizations?.enabled;
    const hasOrg = !!this.authStore.user?.currentOrganization;
    if (this.authStore.isLoggedIn && (!orgsEnabled || hasOrg)) {
      this.billingStore.fetchSubscription().catch((err) => {
        console.error('Failed to load subscription:', err);
      });
    }

    // Handle Stripe redirect query params
    const { canceled, type, pack } = this.$route.query;
    if (canceled === 'true') {
      this.checkoutCanceled = true;
      // Extras cancel-redirect: drop the persisted per-pack intentId so a retry
      // generates a fresh UUID.
      if (type === 'extras') {
        if (pack) clearExtrasIntentId(pack);
        else clearExtrasIntentIds();
        this.$router.replace({ path: this.$route.path, hash: this.$route.hash, query: { canceled: 'true' } });
      }
    }
    this.activeTab = resolveTabIndexFromHash({ hash: this.$route.hash, tabs: this.tabs });
  },
  methods: {
    isCurrentPlan(planId) {
      return this.currentPlanId === planId;
    },
    async retryFetchPlans() {
      this.error = null;
      try {
        await this.billingStore.fetchPlans();
      } catch (err) {
        console.error('Failed to load pricing plans:', err);
        this.error = 'Failed to load pricing. Please try again.';
      }
    },
    /**
     * @desc Handle CTA click from BillingCardComponent.
     * Resolves active priceId from the computed resolvedPlanItems list.
     * @param {{ id: string }} payload
     * @returns {Promise<void>}
     */
    async onCtaClick({ id: planId }) {
      const resolvedItem = this.resolvedPlanItems.find((item) => item.id === planId);
      if (!resolvedItem) return;

      const { _activePriceId: priceId } = resolvedItem;

      // Guest (free or paid) — CTA has `to: '/signup'` so router-link handles
      // navigation; if click fires anyway (e.g. programmatic), guard here too.
      if (this.isGuest) {
        this.$router.push({ path: '/signup', query: { redirect: '/pricing' } });
        return;
      }
      if (this.authStore.serverConfig?.organizations?.enabled && !this.authStore.user?.currentOrganization) {
        this.$router.push({ path: '/organization-required' });
        return;
      }
      if (!priceId || planId === 'free' || this.checkoutBlocked) return;

      // Tier order is only meaningful WITHIN the tab that owns the current plan.
      // A CTA on a plan in another tab is a SWITCH — never a downgrade — and takes
      // the normal checkout path with no confirmation dialog.
      const target = findPlan(this.tabs, planId);
      const current = findPlan(this.tabs, this.currentPlanId);
      if (target && current && target.tab === current.tab) {
        const tierOrder = (target.tab.plans ?? []).map((p) => p.id).filter(Boolean);
        const targetTier = tierOrder.indexOf(planId);
        const currentTier = tierOrder.indexOf(this.currentPlanId);
        if (targetTier !== -1 && currentTier !== -1 && targetTier < currentTier) {
          this.pendingDowngrade = { planId, priceId };
          this.downgradeDialog = true;
          return;
        }
      }
      await this.proceedCheckout({ planId, priceId });
    },
    async confirmDowngrade() {
      this.downgradeDialog = false;
      if (!this.pendingDowngrade) return;
      const payload = this.pendingDowngrade;
      this.pendingDowngrade = null;
      await this.proceedCheckout(payload);
    },
    cancelDowngrade() {
      this.downgradeDialog = false;
      this.pendingDowngrade = null;
    },
    async proceedCheckout({ priceId }) {
      if (this.checkoutBlocked) return;
      this.checkoutLoading = true;
      try {
        const checkout = await this.billingStore.createCheckout(priceId);
        if (!checkout?.url) throw new Error('Checkout session did not include a redirect URL.');
        window.location.assign(validateStripeUrl(checkout.url));
      } catch (err) {
        if (err.code === 'subscription_already_active') {
          this.alreadyActivePortalUrl = null;
          if (err.portalUrl) {
            try { this.alreadyActivePortalUrl = validateStripeUrl(err.portalUrl); } catch { /* invalid URL — link hidden */ }
          }
          this.alreadyActiveDialog = true;
          return;
        }
        console.error('Failed to start checkout:', err);
        this.checkoutError = 'Failed to start checkout. Please try again.';
      } finally {
        this.checkoutLoading = false;
      }
    },
  },
};
</script>
