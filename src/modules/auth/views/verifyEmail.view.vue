<template>
  <v-container :max-width="config.vuetify.theme.maxWidth">
    <v-row align="start" justify="center">
      <v-card class="mt-8 pa-8" width="100%" color="surface">
        <v-col cols="12">
          <h4 class="text-headline-small font-weight-bold">Email Verification</h4>
          <v-divider class="mt-3"></v-divider>
        </v-col>
        <v-container>
          <v-row>
            <v-col cols="12">
              <v-progress-linear v-if="loading" indeterminate color="primary"></v-progress-linear>
              <v-alert v-if="success && !redirecting" type="success" variant="tonal" class="mt-4" :class="config.vuetify.theme.rounded">
                <span class="text-body-medium">{{ successMessage }}</span>
              </v-alert>
              <v-alert v-if="redirecting" type="info" variant="tonal" class="mt-4" :class="config.vuetify.theme.rounded">
                <span class="text-body-medium">Redirecting...</span>
              </v-alert>
              <v-alert v-if="signinRequired" type="info" variant="tonal" class="mt-4" :class="config.vuetify.theme.rounded">
                <span class="text-body-medium">
                  Sign in to finish verifying your email. If you did not choose the password of this account, use “Forgot password” on the next page. If you did not expect this email, ignore it.
                </span>
              </v-alert>
              <v-alert v-if="error" type="error" variant="tonal" class="mt-4" :class="config.vuetify.theme.rounded">
                <span class="text-body-medium">{{ errorMessage }}</span>
              </v-alert>
            </v-col>
          </v-row>
          <p v-if="!loading" class="text-body-medium mt-6">
            <a v-if="refused" href="#" class="text-primary font-weight-bold text-decoration-none" @click.prevent="switchAccount">
              Sign in with another account
            </a>
            <router-link v-else :to="signinLinkTo" class="text-primary font-weight-bold text-decoration-none">
              {{ signinRequired ? 'Sign in and verify my email' : 'Back to Sign In' }}
            </router-link>
          </p>
        </v-container>
      </v-card>
    </v-row>
  </v-container>
</template>

<script>
/**
 * Module dependencies.
 */
import { useTheme } from 'vuetify';
import { useAuthStore } from '../stores/auth.store';
import { isModuleActive } from '../../../lib/helpers/modules';
import { isSafeRedirect, peekPostAuthRedirect, resolvePostAuthRedirect, withRedirectQuery } from '../lib/postAuthRedirect';
import { sanitizeApiError } from '../../../lib/helpers/apiError';
/**
 * @desc The page the person first wanted. The sign-in saves its return path, which is this
 * very page when the link was opened before: read the wanted page inside it instead.
 * @param {string|null} path - A safe redirect path, or null.
 * @returns {string|null}
 */
const wantedPage = (path) => {
  const url = path && new URL(path, window.location.origin);
  if (!url || !/^\/verify-email(\/|$)/.test(url.pathname)) return path;
  const inner = url.searchParams.get('redirect');
  return isSafeRedirect(inner) ? wantedPage(inner) : null;
};
/**
 * Component definition.
 */
export default {
  data() {
    const theme = useTheme();
    return {
      theme,
      loading: true,
      success: false,
      error: false,
      redirecting: false,
      signinRequired: false,
      // the API refused the link for the account signed in here: it may belong to another one
      refused: false,
      // read at once: the sign-out of a session that is over clears the saved record
      savedRedirect: peekPostAuthRedirect(this.config),
      successMessage: 'Your email has been verified successfully.',
      errorMessage: '',
    };
  },
  computed: {
    themeName() {
      return this.theme.name;
    },
    /**
     * @desc Cross-link back to /signin, forwarding a still-valid persisted
     * redirect (if any) so the guest's original `?redirect=` intent — dropped
     * by the new-tab email-verification link — carries forward via this OWN
     * internal link instead of being silently lost. `signin.view.vue`'s
     * `created()` re-saves it from the query. Peeking never consumes the
     * record, so it still expires/clears normally if this link isn't used.
     * When the sign-in (or the right account) is what is missing, the link comes back
     * to this page, with the token and that same intent.
     * @returns {{ path: string, query: Object }}
     */
    signinLinkTo() {
      const { redirect: carried } = this.$route.query;
      const redirect = wantedPage(isSafeRedirect(carried) ? carried : this.savedRedirect);
      if (!this.signinRequired && !this.refused) return withRedirectQuery('/signin', redirect);
      const query = new URLSearchParams({ token: this.token, ...(redirect ? { redirect } : {}) });
      return withRedirectQuery('/signin', `/verify-email?${query}`);
    },
    /**
     * @desc The token of the verification link.
     * @returns {string|undefined}
     */
    token() {
      return this.$route.params.token || this.$route.query.token;
    },
  },
  /**
   * Verify the email token on component creation. The API accepts it only from the
   * signed-in owner of the account, so a visitor with no session is asked to sign in.
   * @returns {Promise<void>}
   */
  async created() {
    const authStore = useAuthStore();

    if (!this.token) {
      this.loading = false;
      this.error = true;
      this.errorMessage = 'No verification token provided.';
      return;
    }

    if (!authStore.isLoggedIn) {
      this.loading = false;
      this.signinRequired = true;
      return;
    }

    try {
      await authStore.verifyEmail(this.token);
      this.success = true;
    } catch (err) {
      // 401: the session kept in this browser is over. Clear it before the sign-in link
      // shows: the router sends a person who still looks signed in away from /signin.
      if (err?.response?.status === 401) {
        await authStore.signout(true);
        this.signinRequired = true;
      } else {
        this.error = true;
        this.refused = err?.response?.status === 400;
        this.errorMessage = sanitizeApiError(err, 'Verification failed. The token may be invalid or expired.', 'description');
      }
    } finally {
      this.loading = false;
    }

    if (this.success) {
      try {
        await this.handlePostVerificationRedirect(authStore);
      } catch {
        // Redirect errors should not affect the verified state — stay on page
      }
    }
  },
  methods: {
    /**
     * @desc Sign out, then go to the sign-in page, which comes back to this link.
     * @returns {Promise<void>}
     */
    async switchAccount() {
      const to = this.signinLinkTo;
      await useAuthStore().signout(true);
      this.$router.push(to);
    },
    /**
     * @desc Redirect the signed-in user after a successful email verification.
     * - No org + orgs enabled (API and Vue module) → /organization-required
     * - Has org → the intended page, else the home route
     * - Soft-refresh fails (no user in store) → stay on page
     * @param {Object} authStore - The auth store instance.
     * @returns {Promise<void>}
     */
    async handlePostVerificationRedirect(authStore) {
      // Soft-refresh (token(), never throws) to pick up emailVerified = true.
      // refreshAbilities() signs out + rethrows on failure, which would eject
      // the user who just verified their email.
      await authStore.token();
      if (!authStore.user) {
        // token() swallows failures internally, so a failed soft-refresh
        // leaves the store without a populated user (same isLoggedIn +
        // !user signal the app.router.js guard checks). Stay on this page
        // with the verified-success message instead of showing
        // "Redirecting..." and navigating on stale state.
        return;
      }
      this.redirecting = true;
      const serverConfig = authStore.serverConfig || (await authStore.fetchServerConfig());
      if (!authStore.user?.currentOrganization && serverConfig?.organizations?.enabled && isModuleActive('organizations')) {
        this.$router.push('/organization-required');
      } else {
        // The verification link opens in a NEW TAB — the original `?redirect=`
        // query is gone. Honor the one this page carried through the sign-in, else
        // the localStorage record saved by signup.view.vue (see postAuthRedirect.js);
        // fall back to config.sign.route.
        const redirect = wantedPage(resolvePostAuthRedirect(this.config, this.$route.query.redirect));
        this.$router.push(redirect || this.config.sign.route);
      }
    },
  },
};
</script>
