/**
 * Error codes whose description the API writes for the person. It holds an organization name,
 * so its words and its length say nothing about its safety: it is shown as sent.
 */
const READABLE_CODES = ['ORGANIZATION_NEEDS_NEW_OWNER', 'ORGANIZATION_HAS_LIVE_SUBSCRIPTION'];

/**
 * Sanitize API error messages to avoid leaking internal details (stack traces, DB paths, etc.).
 * @param {unknown} err - The caught error object.
 * @param {string} [fallback] - Message returned when the API message is missing or unsafe.
 * @param {'message'|'description'} [field] - Body field to read. The API puts the HTTP
 *   title in `message` ("Bad Request") and the human reason in `description`.
 * @returns {string} A safe, user-facing error message.
 */
export const sanitizeApiError = (err, fallback = 'Failed to load data. Please try again.', field = 'message') => {
  const raw = err?.response?.data?.[field];
  const msg = typeof raw === 'string' ? raw : '';
  if (msg && field === 'description' && READABLE_CODES.includes(err.response.data.errorCode)) return msg;
  if (msg && msg.length <= 200 && !/\b(collection|stack)\b|E11000|Error:|^\s*at\s+|\/[a-z]+\/|\.[jt]s:\d+/.test(msg)) {
    return msg;
  }
  return fallback;
};
