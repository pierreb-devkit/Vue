/**
 * Module dependencies.
 */
import posthog from 'posthog-js';

/**
 * @desc Check whether PostHog has been initialized and is ready to capture.
 * @returns {boolean} True when the PostHog SDK instance is loaded.
 */
function isPosthogReady() {
  return !!(posthog && posthog.__loaded);
}

/**
 * @desc Capture an analytics event, guarded by PostHog readiness.
 * @param {string} event - The event name (e.g. 'signup_completed').
 * @param {Object} [properties={}] - Optional properties to attach.
 * @returns {void}
 */
function capture(event, properties = {}) {
  if (!isPosthogReady()) return;
  posthog.capture(event, properties);
}

/**
 * Query params that carry a credential or a one-time secret (an OAuth signed
 * request, authorization code or state, an invite or account mail token). They never reach analytics.
 */
const SENSITIVE_QUERY_PARAMS = ['req', 'code', 'state', 'inviteToken', 'token'];
const SENSITIVE_QUERY_PATTERN = new RegExp(`[?&](${SENSITIVE_QUERY_PARAMS.join('|')})=`);

/** The same params inside a longer text (an error message, a stack), URL-encoded or not. */
const SENSITIVE_QUERY_TEXT = new RegExp(`((?:[?&]|%3F|%26)(?:${SENSITIVE_QUERY_PARAMS.join('|')})(?:=|%3D))(?:(?!%26|%23)[^&#\\s"'\\\\<>])+`, 'gi');

/** Page and API paths whose next segment is a one-time token, URL-encoded or not. */
const SENSITIVE_PATH = /((?:\/|%2F)(?:verify-email|invitations(?:\/|%2F)verify)(?:\/|%2F))(?:(?!%2F|%3F|%23|%26)[^/?#&\s"'\\<>])+/gi;

const PLACEHOLDER_ORIGIN = 'https://placeholder.invalid';

/**
 * @desc Drop the sensitive query params from a route path or a full URL and
 * redact the token segment of a sensitive path,
 * including inside a `redirect` param that carries another path (the sign-in
 * round trip). A full URL keeps its origin.
 * @param {string} input - Route path or URL, with its query and hash.
 * @returns {string} The same path or URL without the sensitive params.
 */
function stripSensitiveParams(input) {
  if (typeof input !== 'string') return input;
  const value = input.replace(SENSITIVE_PATH, '$1REDACTED');
  if (!value.includes('?')) return value;
  let url;
  try {
    url = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    // Unparseable: cannot be cleaned param by param, so drop the whole query and hash.
    return SENSITIVE_QUERY_PATTERN.test(value) ? value.split('?')[0] : value;
  }
  // mailto:, capacitor: and the like are not rebuilt (origin would be "null").
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return value;
  let changed = false;
  SENSITIVE_QUERY_PARAMS.forEach((key) => {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  });
  // Every `redirect` entry is cleaned, not only the first one.
  const entries = [...url.searchParams].map(([key, val]) => {
    if (key !== 'redirect' || !val.startsWith('/')) return [key, val];
    const clean = stripSensitiveParams(val);
    if (clean !== val) changed = true;
    return [key, clean];
  });
  if (changed) url.search = new URLSearchParams(entries).toString();
  // Untouched values go out as they came (re-serializing would re-encode them).
  if (!changed) return value;
  const origin = url.origin === PLACEHOLDER_ORIGIN ? '' : url.origin;
  return `${origin}${url.pathname}${url.search}${url.hash}`;
}

/**
 * @desc Clean one text: a whole address loses its sensitive params; an address
 * inside a longer text gets their values redacted.
 * @param {string} text - Any string an event carries.
 * @returns {string} The text without credentials.
 */
function cleanText(text) {
  const value = /^(?:https?:\/\/|\/)\S*$/i.test(text) ? stripSensitiveParams(text) : text;
  return value.replace(SENSITIVE_QUERY_TEXT, '$1REDACTED').replace(SENSITIVE_PATH, '$1REDACTED');
}

/**
 * @desc Clean every string of an event value, at any depth, object keys included
 * (heatmap data is keyed by the page URL). Two arrays whose keys become the same are merged; for any other value the last one wins.
 * @param {*} value - Event value.
 * @param {string} [name] - Property name holding the value.
 * @returns {*} A cleaned copy; anything but strings, arrays and plain objects goes through as is.
 */
function cleanValue(value, name) {
  if (typeof value === 'string') {
    // An autocapture chain holds the clicked links' href: clean each one as an address.
    const text = name === '$elements_chain'
      ? value.replace(/href="((?:[^"\\]|\\.)*)"/g, (_m, href) => `href="${stripSensitiveParams(href)}"`)
      : value;
    return cleanText(text);
  }
  if (Array.isArray(value)) return value.map((item) => cleanValue(item));
  if (Object.prototype.toString.call(value) !== '[object Object]') return value;
  const clean = {};
  Object.entries(value).forEach(([key, item]) => {
    const cleanKey = cleanText(key);
    // Too late to clean a recording here: its addresses and links are masked while it is captured (PostHog plugin).
    const next = key === '$snapshot_data' ? item : cleanValue(item, key);
    clean[cleanKey] = Array.isArray(clean[cleanKey]) && Array.isArray(next) ? [...clean[cleanKey], ...next] : next;
  });
  return clean;
}

/**
 * @desc PostHog `before_send` hook: cleans every address an event carries, whatever
 * the property (page, referrer, first page, clicked link, web vitals, heatmap,
 * error message and context, person properties), not only the pageviews
 * sent by `capturePageview`.
 * @param {Object|null} event - The event about to be sent.
 * @returns {Object|null} The same event, its addresses cleaned.
 */
function stripSensitiveEventUrls(event) {
  ['properties', '$set', '$set_once'].forEach((key) => {
    if (event?.[key]) event[key] = cleanValue(event[key]);
  });
  return event;
}

/**
 * @desc Capture a `$pageview` event for the given route.
 * The URL sent is stripped of credential query params (`stripSensitiveParams`).
 * @param {import('vue-router').RouteLocationNormalized} to - Target route.
 * @returns {void}
 */
function capturePageview(to) {
  capture('$pageview', {
    $current_url: stripSensitiveParams(to.fullPath),
    title: to.meta?.title || to.name,
  });
}

/**
 * @desc Associate the current session with a distinct user identity.
 * @param {string | null | undefined} distinctId - Unique user identifier (e.g. user._id). Falsy values are ignored (no-op).
 * @param {Object} [properties={}] - Optional user properties (email, plan, etc.).
 * @returns {void}
 */
function identify(distinctId, properties = {}) {
  if (!isPosthogReady()) return;
  if (!distinctId) return;
  posthog.identify(distinctId, properties);
}

/**
 * @desc Reset the PostHog session (on signout). Clears the current distinct ID.
 * @returns {void}
 */
function reset() {
  if (!isPosthogReady()) return;
  posthog.reset();
}

/**
 * Exports.
 */
export { isPosthogReady, capture, capturePageview, identify, reset, stripSensitiveParams, stripSensitiveEventUrls };
export default { isPosthogReady, capture, capturePageview, identify, reset, stripSensitiveParams, stripSensitiveEventUrls };
