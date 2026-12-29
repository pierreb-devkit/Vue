/**
 * Module dependencies.
 */
import { defineStore } from 'pinia';
import axios from '../../../lib/services/axios';
import { apiBase } from '../../../lib/services/config';
import { pathId } from '../../../lib/services/apiUrl';
import { capture } from '../../../lib/helpers/analytics';
import { createLogger } from '../../../lib/helpers/logger';
import { sanitizeApiError } from '../../../lib/helpers/apiError';

const logger = createLogger('invitations');

/**
 * Store definition — platform signup invitations (admin management + account
 * "Referrals" surface). Talks to the canonical `/api/invitations` mount served
 * by the standalone Node `invitations` module (the legacy `/api/auth/invitations`
 * alias is being retired). Replaces the invitation actions previously hosted in
 * `admin.store.js` as part of the invitations↔org decouple (P6).
 */
export const useInvitationsStore = defineStore('invitations', {
  state: () => ({
    invitations: [],
    // Personal referral code (Node#4212): null until loaded, and stays null when the
    // referral feature is disabled (the server then omits it) — the link is hidden.
    referralCode: null,
    error: null,
  }),

  actions: {
    /**
     * @desc Load the signed-in user's personal referral code from `GET /users/me`.
     * Failure is silent by design: no code means the shareable link stays hidden.
     * @returns {Promise<void>}
     */
    async getReferralCode() {
      try {
        const res = await axios.get(`${apiBase()}/users/me`);
        this.referralCode = res.data?.data?.referralCode || null;
      } catch (err) {
        this.referralCode = null;
        logger.error(err);
      }
    },

    /**
     * @desc Load all signup invitations (admin). Backend returns the full list
     * (no server pagination), newest first, with token stripped.
     * @returns {Promise<void>}
     */
    async getInvitations() {
      this.error = null;
      try {
        const res = await axios.get(`${apiBase()}/invitations`);
        this.invitations = res.data.data;
      } catch (err) {
        this.invitations = [];
        this.error = sanitizeApiError(err, undefined, 'description');
        logger.error(err);
      }
    },

    /**
     * @desc Create + email a platform signup invitation for an email. Used by
     * both the admin management tab and the account "Referrals" tab — the
     * backend CASL policy decides who is allowed (platform admins today;
     * regular users once the referral ability is granted in a later phase).
     * Re-emits the `invitation_created` analytics event so the funnel parity is
     * preserved after the org `invitation_sent` capture is dropped (P7).
     * @param {string} email
     * @returns {Promise<Object>} the created invitation — includes the one-time
     * `token` (the list endpoint strips it; copy-link surfaces MUST read it here)
     */
    async createInvitation(email) {
      this.error = null;
      try {
        const res = await axios.post(`${apiBase()}/invitations`, { email });
        capture('invitation_created', { source: 'platform' });
        return res.data.data;
      } catch (err) {
        this.error = sanitizeApiError(err, 'Could not send the invitation. Please try again.', 'description');
        logger.error(err);
        throw err;
      }
    },

    /**
     * @desc Re-send the invitation email for a still-pending invitation. The
     * backend re-uses the EXISTING token (no regeneration), so a previously
     * shared link stays valid. Success/error toast is fired by the axios POST
     * interceptor.
     * @param {string} id
     * @returns {Promise<Object>} the resent invitation
     */
    async resendInvitation(id) {
      this.error = null;
      try {
        const res = await axios.post(`${apiBase()}/invitations/${pathId(id)}/resend`);
        return res.data.data;
      } catch (err) {
        this.error = sanitizeApiError(err, 'Could not resend the invitation. Please try again.', 'description');
        logger.error(err);
        throw err;
      }
    },

    /**
     * @desc Revoke a signup invitation by id.
     * @param {string} id
     * @returns {Promise<void>}
     */
    async deleteInvitation(id) {
      this.error = null;
      try {
        await axios.delete(`${apiBase()}/invitations/${pathId(id)}`);
      } catch (err) {
        this.error = sanitizeApiError(err, 'Could not revoke the invitation. Please try again.', 'description');
        logger.error(err);
        throw err;
      }
    },
  },
});

/**
 * Exports.
 */
export default useInvitationsStore;
