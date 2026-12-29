import { describe, it, expect } from 'vitest';
import { formatApiUrl, pathId, isRecord } from '../apiUrl.js';

describe('formatApiUrl', () => {
  it('builds the protocol://host:port/base prefix from its parts', () => {
    expect(formatApiUrl({ protocol: 'http', host: 'localhost', port: 3000, base: 'api' })).toBe(
      'http://localhost:3000/api',
    );
  });

  it('accepts a string port unchanged', () => {
    expect(formatApiUrl({ protocol: 'https', host: 'example.com', port: '443', base: 'api' })).toBe(
      'https://example.com:443/api',
    );
  });
});

describe('pathId', () => {
  it.each(['507f1f77bcf86cd799439011', '1b4e28ba-2fa1-11d2-883f-0016d3cca427', 'org_1', 42])('returns %s as a string', (id) => {
    expect(pathId(id)).toBe(String(id));
  });

  it.each(['a/b', '..', '.', 'a?b', 'a#b', 'a%2Fb', 'a\\b', 'a b', 'a\n', '', null, undefined])('throws on %j', (id) => {
    expect(() => pathId(id)).toThrow('Invalid id');
  });
});

describe('isRecord', () => {
  it('is true when the record carries the id, as `id` or `_id`', () => {
    expect(isRecord({ id: 'a1' }, 'a1')).toBe(true);
    expect(isRecord({ _id: 'a1' }, 'a1')).toBe(true);
  });

  it('is false for another record, no record or no id', () => {
    expect(isRecord({ id: 'b2' }, 'a1')).toBe(false);
    expect(isRecord({}, 'a1')).toBe(false);
    expect(isRecord(null, 'a1')).toBe(false);
    expect(isRecord({}, null)).toBe(false);
  });
});
