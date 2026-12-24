import { describe, it, expect, beforeEach } from 'vitest';
import { apiBase } from '../../../lib/services/config';
import { ATTRIBUTION_SS_KEY } from '../../../lib/helpers/attribution';
import { oauthStartUrl } from '../lib/oauthStart';

const store = (record) => sessionStorage.setItem(ATTRIBUTION_SS_KEY, JSON.stringify(record));

describe('oauthStartUrl', () => {
  beforeEach(() => sessionStorage.clear());

  it('is the bare start address without a token nor an attribution', () => {
    expect(oauthStartUrl('google')).toBe(`${apiBase()}/auth/google`);
  });

  it('carries both, encoded', () => {
    store({ landingPath: '/pricing?a=1&b=2' });
    const { searchParams } = new URL(oauthStartUrl('apple', 'to&k en'));
    expect(searchParams.get('inviteToken')).toBe('to&k en');
    expect(JSON.parse(searchParams.get('attribution'))).toEqual({ landingPath: '/pricing?a=1&b=2' });
  });

  it('leaves out an attribution the API would refuse for its size, keeps the invite token', () => {
    store({ landingPath: `/${'%20'.repeat(600)}` });
    expect(oauthStartUrl('google', 'tok')).toBe(`${apiBase()}/auth/google?inviteToken=tok`);
  });
});
