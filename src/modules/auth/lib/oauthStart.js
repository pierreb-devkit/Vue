/**
 * Module dependencies.
 */
import config, { apiBase } from '../../../lib/services/config';
import { getAttribution } from '../../../lib/helpers/attribution';

/**
 * @desc Address that starts a sign-in with an OAuth provider. The person leaves for the
 * provider's site, so what a new account needs travels in the query: the token of the
 * invite link they came from, and the first-touch attribution kept for this session.
 * A guest can create an account from the sign-in page too: both pages use it.
 * @param {string} provider - 'google' or 'apple'
 * @param {string|null} [inviteToken] - token of the invite link, if any
 * @returns {string}
 */
export function oauthStartUrl(provider, inviteToken) {
  const params = new URLSearchParams();
  if (inviteToken) params.set('inviteToken', inviteToken);
  const attribution = getAttribution();
  if (attribution) params.set('attribution', JSON.stringify(attribution));
  const query = params.toString();
  return `${apiBase()}/${config.api.endPoints.auth}/${provider}${query ? `?${query}` : ''}`;
}
