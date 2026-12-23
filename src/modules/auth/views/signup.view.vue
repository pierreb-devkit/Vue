<template>
  <v-container max-width="520">
    <v-card class="mt-10 pa-8 pa-sm-10" color="surface">
      <img v-if="config.sign?.accentImage" :src="config.sign.accentImage" alt="" class="d-block mx-auto mb-4" style="max-height: 64px; max-width: 100%" data-test="sign-accent-image" />
      <h4 class="text-headline-small font-weight-bold text-center">
        {{ signupStepTitle }}
      </h4>
      <p class="text-body-medium text-medium-emphasis text-center mt-1" :class="signupStep === 'form' ? 'mb-8' : 'mb-4'">
        <template v-if="signupStep === 'form'">
          Already have an account?
          <router-link :to="signinLinkTo" class="text-primary font-weight-bold text-decoration-none">Sign in</router-link>
        </template>
        <template v-else-if="signupStep === 'emailVerification'">We sent a verification link to <strong>{{ email }}</strong></template>
        <template v-else-if="signupStep === 'organizationSetup'">One last step — set up the workspace where your work will live.</template>
        <template v-else-if="signupStep === 'organizationWelcome'">{{ organizationWelcomeMessage }}</template>
      </p>

      <!-- Discrete progress bar (step 2+ only) -->
      <v-progress-linear
        v-if="signupStep !== 'form'"
        :model-value="signupProgressValue"
        color="primary"
        height="3"
        :class="config.vuetify.theme.rounded"
        class="mb-6"
      ></v-progress-linear>

      <!-- OAuth providers (only on step 1) -->
      <div v-if="signupStep === 'form' && serverConfig?.sign?.up !== false" class="d-flex flex-column ga-3 mb-6">
        <v-btn
          variant="flat"
          :href="serverConfig?.oAuth?.google ? oAuthUrl('google') : undefined"
          :disabled="!serverConfig?.oAuth?.google"
          :class="config.vuetify.theme.rounded"
          class="text-none text-body-medium text-white"
          style="background-color: #4285F4"
          size="large"
          block
        >
          <v-icon start icon="fab fa-google" size="small"></v-icon>
          Continue with Google
        </v-btn>
        <v-btn
          variant="flat"
          :href="serverConfig?.oAuth?.apple ? oAuthUrl('apple') : undefined"
          :disabled="!serverConfig?.oAuth?.apple"
          :class="config.vuetify.theme.rounded"
          class="text-none text-body-medium text-white"
          style="background-color: #000000"
          size="large"
          block
        >
          <v-icon start icon="fab fa-apple" size="small"></v-icon>
          Continue with Apple
        </v-btn>
      </div>

      <!-- Divider (only on step 1) -->
      <div v-if="signupStep === 'form' && serverConfig?.sign?.up !== false" class="d-flex align-center ga-4 mb-6">
        <v-divider></v-divider>
        <span class="text-label-medium text-medium-emphasis text-no-wrap">or continue with email</span>
        <v-divider></v-divider>
      </div>

      <!-- Registration disabled -->
      <v-alert v-if="serverConfig?.sign?.up === false && !invite?.valid && !inviteChecking" type="warning" variant="tonal" class="mb-4" :class="config.vuetify.theme.rounded">
        <span class="text-body-medium">Registration is currently disabled.</span>
      </v-alert>

      <!-- Email verification step -->
      <template v-else-if="signupStep === 'emailVerification'">
        <div class="d-flex flex-column align-center ga-4 my-4">
          <v-icon icon="fa-solid fa-envelope" size="x-large" color="primary"></v-icon>
          <p class="text-body-medium text-center">Check your inbox and click the verification link to continue.</p>
          <v-btn
            variant="tonal"
            color="primary"
            :class="config.vuetify.theme.rounded"
            class="text-none text-body-medium"
            :loading="resending"
            :disabled="resent"
            @click="resendVerification"
          >
            {{ resent ? 'Sent' : 'Resend' }}
          </v-btn>
        </div>
      </template>

      <!-- Organization welcome -->
      <template v-else-if="signupStep === 'organizationWelcome'">
        <v-btn color="primary" variant="flat" :class="config.vuetify.theme.rounded" class="text-none text-body-medium" size="large" block @click="proceedToApp">
          Get Started
        </v-btn>
      </template>

      <!-- Organization setup -->
      <template v-else-if="signupStep === 'organizationSetup'">
        <component
          :is="organizationSetupComponent"
          :default-name="deducedFirstName"
          @created="onOrganizationCreated"
        />
      </template>

      <!-- Credentials form -->
      <template v-else-if="serverConfig === null || serverConfig?.sign?.up === true || invite?.valid">
        <v-alert v-if="invite?.valid" type="success" variant="tonal" class="mb-4" :class="config.vuetify.theme.rounded" data-test="signup-invite-banner">
          <span class="text-body-medium">{{ invite.organization?.name ? `You're joining ${invite.organization.name}.` : "You've been invited." }} Create your account below.</span>
        </v-alert>
        <v-alert
          v-if="signupError"
          type="error"
          variant="tonal"
          closable
          class="mb-4"
          :class="config.vuetify.theme.rounded"
          @click:close="signupError = null"
        >
          {{ signupError }}
        </v-alert>
        <v-form ref="form" v-model="valid">
          <label class="text-label-large font-weight-medium d-block mb-1">Email address</label>
          <v-text-field
            v-model="email"
            :rules="[rules.required, rules.mail]"
            :readonly="Boolean(invite?.valid && invite.email)"
            placeholder="name@example.com"
            variant="outlined"
            density="comfortable"
            class="mb-4"
            required
            hide-details="auto"
          ></v-text-field>
          <label class="text-label-large font-weight-medium d-block mb-1">Password</label>
          <v-text-field
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            :rules="[rules.password]"
            :append-inner-icon="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
            placeholder="Create a password"
            variant="outlined"
            density="comfortable"
            class="mb-6"
            required
            hide-details="auto"
            @click:append-inner="showPassword = !showPassword"
          ></v-text-field>
          <v-btn
            :flat="config.vuetify.theme.flat"
            :disabled="valid !== true"
            color="primary"
            variant="flat"
            :class="config.vuetify.theme.rounded"
            class="text-none text-body-medium"
            size="large"
            block
            @click="validate"
          >
            Continue
          </v-btn>
        </v-form>
        <p v-if="config.sign?.upNotice" class="text-body-small text-medium-emphasis text-center mt-4 mb-0" data-test="signup-notice">{{ config.sign.upNotice }}</p>
      </template>
    </v-card>
  </v-container>
</template>

<script>
/**
 * Module dependencies.
 */
import { useTheme } from 'vuetify';
import { required, email } from '../../../lib/helpers/rules';
import config, { apiBase } from '../../../lib/services/config';
import { useAuthStore, deduceNamesFromEmail } from '../stores/auth.store';
import { usePageHead } from '../../../lib/composables/usePageHead';
import { isSafeRedirect, savePostAuthRedirect, clearPostAuthRedirect, resolvePostAuthRedirect, withRedirectQuery } from '../lib/postAuthRedirect';
import { useSignupSteps } from '../../../lib/composables/useSignupSteps';
import { sanitizeApiError } from '../../../lib/helpers/apiError';
/**
 * Component definition.
 */
export default {
  /**
   * @desc Give the sign-up page its own search title and description, and
   * expose the sign-up steps registered by optional modules.
   * @returns {{ signupSteps: import('vue').Ref<Array<{_id: string, component: object}>> }}
   */
  setup() {
    usePageHead({
      title: 'Sign up',
      description: config.app?.title ? `Create your ${config.app.title} account.` : 'Create your account.',
    });
    const { extras: signupSteps } = useSignupSteps();
    return { signupSteps };
  },
  /**
   * @desc Initialize signup view reactive state including form fields, OAuth URL,
   * validation rules, and signupError for API error display.
   * @returns {Object} Component reactive data.
   */
  data() {
    const theme = useTheme();
    return {
      theme,
      valid: false,
      serverConfig: undefined,
      inviteToken: (() => { const q = this.$route.query.inviteToken; return (Array.isArray(q) ? q[0] : q) || null; })(),
      inviteChecking: !!((() => { const q = this.$route.query.inviteToken; return (Array.isArray(q) ? q[0] : q) || null; })()),
      invite: null, // { valid, email, organization } once verified (organization = { name } for an org invite)
      signupStep: 'form',
      organizationWelcomeMessage: '',
      resending: false,
      resent: false,
      email: '',
      password: '',
      signupError: null,
      showPassword: false,
      oAuth: `${apiBase()}/${config.api.endPoints.auth}`,
      rules: {
        required: required(),
        mail: email(),
        password: required('Password is required'),
      },
    };
  },
  computed: {
    /**
     * @desc Organization setup step component, registered by the organizations
     * module (`organizations.app.js`) while it is active; null otherwise.
     * @returns {object|null}
     */
    organizationSetupComponent() {
      return this.signupSteps.find((step) => step._id === 'organizationSetup')?.component || null;
    },
    /**
     * @desc Compute the signup step title based on the current step.
     * @returns {string} Title for the current signup step.
     */
    signupStepTitle() {
      switch (this.signupStep) {
        case 'emailVerification':
          return 'Check your inbox';
        case 'organizationSetup':
          return 'Set up your workspace';
        case 'organizationWelcome':
          return "You're all set!";
        default:
          return 'Create your account';
      }
    },
    /**
     * @desc Compute the progress bar value based on the current step.
     * @returns {number} Progress percentage.
     */
    signupProgressValue() {
      switch (this.signupStep) {
        case 'emailVerification':
          return 50;
        case 'organizationSetup':
          return 66;
        case 'organizationWelcome':
          return 100;
        default:
          return 33;
      }
    },
    /**
     * @desc Deduce first name from the email for org name pre-fill.
     * @returns {string} Deduced first name or empty string.
     */
    deducedFirstName() {
      const { firstName } = deduceNamesFromEmail(this.email);
      return firstName;
    },
    themeName() {
      return this.theme.name;
    },
    /**
     * @desc Cross-link to /signin, forwarding the current `?redirect=` when it's a
     * safe same-origin path — a guest who already has an account must not lose the
     * intended destination by taking the "Sign in" link instead of submitting here.
     * @returns {{ path: string, query: Object }}
     */
    signinLinkTo() {
      return withRedirectQuery('/signin', this.$route.query.redirect);
    },
  },
  /**
   * Fetch server auth config on component creation. Persists a safe `?redirect=`
   * to localStorage FIRST (covers the OAuth/Google/Apple buttons below, which
   * navigate away and drop the query string entirely — see postAuthRedirect.js).
   * When `?redirect=` is absent or unsafe, CLEARS any existing record instead —
   * on a shared browser, a record planted by an attacker link (opened, then
   * abandoned) must not outlive its author and hijack the next unrelated
   * person who lands here and authenticates.
   * @returns {Promise<void>}
   */
  async created() {
    if (isSafeRedirect(this.$route.query.redirect)) {
      savePostAuthRedirect(this.config, this.$route.query.redirect);
    } else {
      clearPostAuthRedirect(this.config);
    }
    const authStore = useAuthStore();
    this.serverConfig = await authStore.fetchServerConfig();
    if (this.inviteToken) {
      this.invite = await authStore.verifyInvite(this.inviteToken);
      if (this.invite?.valid && this.invite.email) this.email = this.invite.email;
      this.inviteChecking = false;
    }
    // If already logged in (e.g. page refresh after signup), redirect appropriately
    if (authStore.isLoggedIn) {
      if (authStore.user?.currentOrganization) {
        this.pushAfterAuth();
      } else if (this.serverConfig?.organizations?.enabled) {
        this.$router.push('/organization-required');
      }
    }
  },
  methods: {
    /**
     * @desc Sign-up URL of an OAuth provider. Carries the invite token of the link the
     * person came from, so they join the organization that invited them.
     * @param {string} provider - 'google' or 'apple'
     * @returns {string}
     */
    oAuthUrl(provider) {
      return `${this.oAuth}/${provider}${this.inviteToken ? `?inviteToken=${encodeURIComponent(this.inviteToken)}` : ''}`;
    },
    /**
     * @desc Navigate to the post-auth destination. Prefers the live `?redirect=`
     * query (same-tab form submit) and falls back to the persisted record — the
     * only source left once a step away from the tab dropped the query string.
     * `consumePostAuthRedirect` always clears the record, so an honored query
     * never leaves a stale one behind for a later, unrelated auth event.
     * Falls back to config.sign.route when neither is present.
     * Matches signin.view.vue's redirect-honor pattern.
     * @returns {void}
     */
    pushAfterAuth() {
      const redirect = resolvePostAuthRedirect(this.config, this.$route.query.redirect);
      this.$router.push(redirect || this.config.sign.route);
    },
    /**
     * @desc Validate and submit the signup form, then handle organization flow.
     * Names are deduced from email in the store's signup action.
     * @returns {Promise<void>}
     */
    async validate() {
      this.signupError = null;
      const form = await this.$refs.form.validate();
      if (form.valid) {
        const authStore = useAuthStore();
        try {
          const result = await authStore.signup({
            email: this.email,
            password: this.password,
            ...(this.inviteToken ? { inviteToken: this.inviteToken } : {}),
          });

          if (!result) return;

          // Email verification required — pause before org setup
          if (result.emailVerificationRequired) {
            this.signupStep = 'emailVerification';
            return;
          }

          // Check if organizations are enabled in server config
          if (this.serverConfig?.organizations?.enabled) {
            if (result.pendingJoin && result.organization) {
              // Domain matched — pending join request sent to admin
              const organizationName = result.organization.name || result.organization.slug || 'the organization';
              this.organizationWelcomeMessage = `Your request to join "${organizationName}" has been sent. An admin will review it shortly.`;
              this.signupStep = 'organizationWelcome';
            } else if (result.organization) {
              // Backend joined an invited organization (joined) or auto-created one
              const organizationName = result.organization.name || result.organization.slug || 'your organization';
              this.organizationWelcomeMessage = result.joined
                ? `Welcome! You've joined ${organizationName}.`
                : `Welcome! Your organization "${organizationName}" has been created.`;
              this.signupStep = 'organizationWelcome';
            } else if (result.organizationSetupRequired && this.organizationSetupComponent) {
              // Manual organization setup needed
              this.signupStep = 'organizationSetup';
            } else {
              // Organizations enabled but no setup needed — proceed normally
              this.pushAfterAuth();
            }
          } else {
            // Organizations not enabled — proceed as usual
            this.pushAfterAuth();
          }
        } catch (err) {
          this.signupError = this.signupErrorMessage(err);
        }
      }
    },
    /**
     * @desc Resolve an API signup failure to a short user-facing message.
     * @param {Error & { response?: { data?: object|string } }} error
     * @returns {string}
     */
    signupErrorMessage(error) {
      const data = error?.response?.data;
      if (typeof data === 'string' && data.trim()) return data;
      // The API error envelope carries the precise reason in `description`
      // (e.g. signup disabled) while `message` is often generic — prefer it.
      // Both go through sanitizeApiError: an unsafe server text (stack trace, DB path) is dropped.
      const safeText = sanitizeApiError(error, '', 'description').trim() || sanitizeApiError(error, '', 'message').trim();
      if (safeText) return safeText;
      if (typeof data?.error === 'string' && data.error.trim()) return data.error;
      if (Array.isArray(data?.errors) && data.errors.length > 0) {
        return data.errors
          .map((entry) => entry?.message || entry?.msg || entry?.error || (typeof entry === 'string' ? entry : 'An unknown error occurred'))
          .filter(Boolean)
          .join(' ');
      }
      return 'Unable to create your account. Please try again.';
    },
    /**
     * @desc Handle successful organization creation from the setup component.
     * @param {Object} organization - The created organization object
     * @returns {void}
     */
    onOrganizationCreated(organization) {
      this.organizationWelcomeMessage = `Welcome! Your organization "${organization.name}" has been created.`;
      this.signupStep = 'organizationWelcome';
    },
    /**
     * @desc Navigate to the main application after signup and org setup.
     * @returns {Promise<void>}
     */
    async proceedToApp() {
      // Soft-refresh (token(), never throws) to pick up the new org context.
      // refreshAbilities() signs out + rethrows on any failure — at this final
      // onboarding click a transient error would silently eject a brand-new user.
      const authStore = useAuthStore();
      await authStore.token();
      // If user has no org yet (pending join), go to organization-required page
      if (!authStore.user?.currentOrganization && this.serverConfig?.organizations?.enabled) {
        this.$router.push('/organization-required');
      } else {
        this.pushAfterAuth();
      }
    },
    /**
     * @desc Resend the verification email to the user.
     * @returns {Promise<void>}
     */
    async resendVerification() {
      this.resending = true;
      const authStore = useAuthStore();
      try {
        await authStore.resendVerification();
        this.resent = true;
      } catch {
        // silently handle — button stays enabled for retry
      } finally {
        this.resending = false;
      }
    },
    reset() {
      this.$refs.form.reset();
    },
  },
};
</script>
