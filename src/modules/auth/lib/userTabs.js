/**
 * Module dependencies.
 */
import config from '../../../lib/services/config';

/** Id of the user whose data this page holds. Kept after a sign-out: the data may still be on screen. */
let pageUserId = null;
let channel = null;

/**
 * @desc Say which user this page just loaded. The session cookie is shared by every tab,
 * so a tab still holding another user's data would send its requests, and save its forms,
 * as the new user: it reloads.
 * @param {Object} user - The signed-in user.
 * @returns {void}
 */
export function announceUser(user) {
  const id = user?.id || user?._id;
  if (!id || id === pageUserId || typeof BroadcastChannel === 'undefined') return;
  pageUserId = id;
  try {
    if (!channel) {
      channel = new BroadcastChannel(`${config.cookie.prefix}User`);
      channel.onmessage = ({ data }) => {
        if (data !== pageUserId) window.location.reload();
      };
    }
    channel.postMessage(id);
  } catch {
    // Channel refused by the browser: the other tabs do not reload, the sign-in must still work.
  }
}
