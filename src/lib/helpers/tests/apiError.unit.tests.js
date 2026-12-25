import { describe, it, expect } from 'vitest';
import { sanitizeApiError } from '../apiError.js';

const FALLBACK = 'Failed to load data. Please try again.';

describe('apiError Helper', () => {
  describe('sanitizeApiError', () => {
    it('should pass through a clean, short server message', () => {
      const err = { response: { data: { message: 'User not found' } } };
      expect(sanitizeApiError(err)).toBe('User not found');
    });

    it('should redact a message containing a stack frame', () => {
      const err = {
        response: { data: { message: 'Error: at Object.<anonymous> (/app/path/to/file.js:42)' } },
      };
      expect(sanitizeApiError(err)).toBe(FALLBACK);
    });

    it('should redact a message mentioning an internal collection name', () => {
      const err = {
        response: { data: { message: 'E11000 duplicate key error collection: users index: email_1' } },
      };
      expect(sanitizeApiError(err)).toBe(FALLBACK);
    });

    it('should redact a message longer than 200 characters', () => {
      const err = { response: { data: { message: 'x'.repeat(201) } } };
      expect(sanitizeApiError(err)).toBe(FALLBACK);
    });

    it('should allow a message of exactly 200 characters', () => {
      const safeMsg = 'x'.repeat(200);
      const err = { response: { data: { message: safeMsg } } };
      expect(sanitizeApiError(err)).toBe(safeMsg);
    });

    it('should fall back to the generic message when no message is present', () => {
      expect(sanitizeApiError(new Error('Network error'))).toBe(FALLBACK);
      expect(sanitizeApiError({})).toBe(FALLBACK);
      expect(sanitizeApiError(undefined)).toBe(FALLBACK);
    });

    it('should use the caller fallback when given one', () => {
      expect(sanitizeApiError({}, 'Custom fallback')).toBe('Custom fallback');
      expect(sanitizeApiError({ response: { data: { message: 'Safe' } } }, 'Custom fallback')).toBe('Safe');
    });

    it.each(['ORGANIZATION_NEEDS_NEW_OWNER', 'ORGANIZATION_HAS_LIVE_SUBSCRIPTION'])('should show the description of %s whatever the organization name', (errorCode) => {
      for (const name of ['My collection', 'full stack', 'A/b/c', 'x'.repeat(201)]) {
        const description = `"${name}" still has other members.`;
        const data = { message: 'Conflict', description, errorCode };
        expect(sanitizeApiError({ response: { data } }, 'Custom fallback', 'description')).toBe(description);
        expect(sanitizeApiError({ response: { data: { ...data, errorCode: 'CONFLICT' } } }, 'Custom fallback', 'description')).toBe('Custom fallback');
        expect(sanitizeApiError({ response: { data: { message: description, errorCode } } })).toBe(FALLBACK);
      }
      expect(sanitizeApiError({ response: { data: { errorCode, description: { a: 1 } } } }, 'Custom fallback', 'description')).toBe('Custom fallback');
    });

    it('should read the description field when asked, with the same safety check', () => {
      // Real API error body shape (responses.error): HTTP title in `message`, reason in `description`.
      const err = { response: { data: { type: 'error', message: 'Bad Request', code: 400, status: 400, description: 'Password reset token is invalid or has expired.' } } };
      expect(sanitizeApiError(err, 'Custom fallback', 'description')).toBe('Password reset token is invalid or has expired.');
      expect(sanitizeApiError(err)).toBe('Bad Request');
      const unsafe = { response: { data: { message: 'Bad Request', description: 'Error: at handler (/app/x.js:1)' } } };
      expect(sanitizeApiError(unsafe, 'Custom fallback', 'description')).toBe('Custom fallback');
      expect(sanitizeApiError({ response: { data: { message: 'Bad Request' } } }, 'Custom fallback', 'description')).toBe('Custom fallback');
    });
  });
});
