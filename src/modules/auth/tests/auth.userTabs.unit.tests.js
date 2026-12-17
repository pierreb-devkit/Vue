import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../lib/services/config', () => ({ default: { cookie: { prefix: 'devkit' } } }));

describe('userTabs', () => {
  let channels;
  let reload;

  /**
   * @desc Load the helper as a new tab would: its own module state.
   * @returns {Promise<Function>} announceUser of that tab
   */
  const openTab = async () => {
    vi.resetModules();
    return (await import('../lib/userTabs')).announceUser;
  };

  beforeEach(() => {
    channels = [];
    reload = vi.fn();
    vi.stubGlobal('BroadcastChannel', class {
      constructor(name) {
        this.name = name;
        channels.push(this);
      }

      postMessage(data) {
        channels.filter((c) => c !== this && c.name === this.name).forEach((c) => c.onmessage({ data }));
      }
    });
    vi.stubGlobal('location', { reload });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('reloads the tab that still holds another user, and only that one', async () => {
    const oldTab = await openTab();
    oldTab({ id: 'alice' });
    const newTab = await openTab();
    newTab({ _id: 'bob' });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the same user opens or refreshes another tab', async () => {
    const one = await openTab();
    one({ id: 'alice' });
    const two = await openTab();
    two({ id: 'alice' });
    one({ id: 'alice', firstName: 'Al' });
    expect(reload).not.toHaveBeenCalled();
  });

  it('opens no channel without a user id', async () => {
    const tab = await openTab();
    tab(null);
    tab({});
    expect(channels).toHaveLength(0);
  });

  it('does nothing in a browser without BroadcastChannel', async () => {
    vi.stubGlobal('BroadcastChannel', undefined);
    const tab = await openTab();
    expect(() => tab({ id: 'alice' })).not.toThrow();
  });

  it('never breaks the sign-in when the browser refuses the channel', async () => {
    vi.stubGlobal('BroadcastChannel', class {
      constructor() {
        throw new Error('SecurityError');
      }
    });
    const tab = await openTab();
    expect(() => tab({ id: 'alice' })).not.toThrow();
  });
});
