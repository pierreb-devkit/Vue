import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { gunzipSync } from 'node:zlib';

/**
 * Runs the REAL PostHog SDK and reads the requests it sends: a property the SDK adds
 * in a later version is covered here, not only the ones the helper tests list.
 */
const sent = [];

/**
 * @desc Read a request body as text (the SDK sends JSON, gzip or base64).
 * @param {*} body - Body given to `fetch`.
 * @returns {Promise<string>} The text.
 */
const readBody = async (body) => {
  if (!body) return '';
  const bytes = Buffer.from(body.arrayBuffer ? await body.arrayBuffer() : body);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) return gunzipSync(bytes).toString();
  const text = decodeURIComponent(bytes.toString().replace(/^data=/, ''));
  return text.startsWith('{') ? text : Buffer.from(text, 'base64').toString();
};

describe('events sent by the PostHog SDK', () => {
  beforeAll(async () => {
    vi.stubGlobal('XMLHttpRequest', undefined);
    vi.stubGlobal('fetch', async (url, options) => {
      sent.push(`${url}\n${await readBody(options?.body)}`);
      return new Response('{}', { status: 200 });
    });
    // The page-leave event goes out as a beacon.
    vi.spyOn(navigator, 'sendBeacon').mockImplementation((url, body) => {
      readBody(body).then((text) => sent.push(`${url}\n${text}`));
      return true;
    });
    window.history.replaceState({}, '', '/verify-email/SECRET?token=SECRET&inviteToken=SECRET&tab=1');
    Object.defineProperty(document, 'referrer', { value: 'https://app.example.com/reset?token=SECRET&from=mail', configurable: true });

    vi.resetModules();
    const { default: posthog } = await import('posthog-js');
    const { default: posthogPlugin } = await import('../posthog');
    const { identify } = await import('../../helpers/analytics');
    const init = posthog.init.bind(posthog);
    // The SDK drops events from a test browser, and batches the others.
    vi.spyOn(posthog, 'init').mockImplementation((key, options) => init(key, { ...options, opt_out_useragent_filter: true, request_batching: false, disable_external_dependency_loading: true }));
    const analytics = { posthog: { key: 'phc_test', host: 'https://ph.example.com', autoCapture: true, capturePageleave: true, featureFlags: true } };
    posthogPlugin.install({ config: { globalProperties: { config: { analytics } } } });

    posthog.opt_in_capturing();
    posthog.capture('$pageview', { $current_url: '/verify-email/SECRET' });
    identify('user-1', { plan: 'free', from: '/reset?token=SECRET' });
    posthog.setPersonProperties({ plan: 'pro' });
    posthog.capture('$exception', { $exception_message: 'No match for /reset?token=SECRET', route: { path: '/verify-email/SECRET' } });
    posthog.captureException(new Error('No match for /verify-email?token=SECRET'));
    posthog.reloadFeatureFlags();
    await vi.waitFor(() => expect(sent.some((request) => request.includes('/flags/') && request.includes('$initial_current_url'))).toBe(true));
    window.dispatchEvent(new Event('pagehide'));
    await vi.waitFor(() => expect(sent.join()).toContain('$pageleave'));
  });

  afterAll(() => {
    vi.unstubAllGlobals();
    delete document.referrer;
  });

  it.each(['$pageview', '$identify', '$set', '$exception', '$pageleave'])('sends %s', (name) => {
    expect(sent.join()).toContain(`"event":"${name}"`);
  });

  it('sends the page and the first page without the one-time part of the link', () => {
    const all = sent.join('\n');
    expect(all).toContain('/verify-email/REDACTED?tab=1');
    expect(all).toContain('$initial_current_url');
    expect(all).toContain('https://app.example.com/reset?from=mail');
    expect(all).not.toContain('SECRET');
  });
});
