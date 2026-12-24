/**
 * Module dependencies.
 */
import config, { apiBase } from '../../../lib/services/config';
import { getAttribution } from '../../../lib/helpers/attribution';

/** Longest attribution the API keeps, once URL-encoded. */
const MAX_ENCODED_LENGTH = 2500;

/**
 * @desc Address that starts a sign-in with an OAuth provider. The person leaves for the
 * provider's site, so what a new account needs travels in the query: the token of the
 * invite link they came from, and the first-touch attribution kept for this session.
 * A guest can create an account from the sign-in page too: both pages use it.
 * An attribution the API would refuse for its size is left out: an address too long for a
 * proxy would break the sign-in.
 * @param {string} provider - 'google' or 'apple'
 * @param {string|null} [inviteToken] - token of the invite link, if any
 * @returns {string}
 */
export function oauthStartUrl(provider, inviteToken) {
  const params = new URLSearchParams();
  if (inviteToken) params.set('inviteToken', inviteToken);
  const attribution = getAttribution();
  const json = attribution ? JSON.stringify(attribution) : '';
  if (json && encodeURIComponent(json).length <= MAX_ENCODED_LENGTH) params.set('attribution', json);
  const query = params.toString();
  return `${apiBase()}/${config.api.endPoints.auth}/${provider}${query ? `?${query}` : ''}`;
}
