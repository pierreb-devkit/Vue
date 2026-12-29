import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAdminStore } from '../stores/admin.store';
import axios from '../../../lib/services/axios';

// Mock axios
vi.mock('../../../lib/services/axios', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock config
vi.mock('../../../lib/services/config', async () => {
  const { formatApiUrl } = await import('../../../lib/services/apiUrl.js');
  const api = { protocol: 'http', host: 'localhost', port: '3000', base: 'api' };
  return {
    default: { api, cookie: { prefix: 'devkit' } },
    apiBase: () => formatApiUrl(api),
  };
});

describe('Admin Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should initialize with default state', () => {
    const store = useAdminStore();
    expect(store.users).toEqual([]);
    expect(store.organizations).toEqual([]);
    expect(store.error).toBeNull();
    expect(store.readiness).toEqual([]);
    expect(store.auditLogs).toEqual([]);
    expect(store.auditTotal).toBe(0);
    expect(store.user).toEqual({
      firstName: '',
      lastName: '',
      bio: '',
      position: '',
      email: '',
      avatar: '',
      roles: [],
      memberships: [],
      updated: '',
      created: '',
    });
  });

  describe('getUsers', () => {
    it('should fetch and set users', async () => {
      const store = useAdminStore();
      const mockUsers = [
        { id: '1', firstName: 'John' },
        { id: '2', firstName: 'Jane' },
      ];

      axios.get.mockResolvedValueOnce({ data: { data: mockUsers } });

      await store.getUsers('0&10');

      expect(store.users).toEqual(mockUsers);
    });

    it('should handle error and set error state', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce(new Error('Failed'));

      await store.getUsers('0&10');

      expect(store.users).toEqual([]);
      expect(store.error).toBe('Failed to load data. Please try again.');
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should set error from API response message', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce({ response: { data: { description: 'Forbidden' } } });

      await store.getUsers('0&10');

      expect(store.error).toBe('Forbidden');
      consoleErrorSpy.mockRestore();
    });

    it('should clear error on next action call', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce(new Error('Failed'));
      await store.getUsers('0&10');
      expect(store.error).toBe('Failed to load data. Please try again.');

      axios.get.mockResolvedValueOnce({ data: { data: [] } });
      await store.getUsers('0&10');
      expect(store.error).toBeNull();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getUser', () => {
    it('should fetch and set a single user', async () => {
      const store = useAdminStore();
      const mockUser = { id: '1', firstName: 'John', email: 'john@example.com' };

      axios.get.mockResolvedValueOnce({ data: { data: mockUser } });

      await store.getUser({ id: '1' });

      expect(store.user).toEqual(mockUser);
    });

    it('should handle error, set error state, and reset user', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      store.user = {
        firstName: 'Stale',
        lastName: 'Data',
        email: 'stale@example.com',
        bio: '',
        position: '',
        avatar: '',
        roles: [],
        memberships: [],
        updated: '',
        created: '',
      };

      axios.get.mockRejectedValueOnce(new Error('Not found'));

      await store.getUser({ id: '999' });

      expect(store.error).toBe('Failed to load data. Please try again.');
      expect(store.user).toEqual({
        firstName: '',
        lastName: '',
        bio: '',
        position: '',
        email: '',
        avatar: '',
        roles: [],
        memberships: [],
        updated: '',
        created: '',
      });
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getOrganizations', () => {
    it('should fetch organizations with params', async () => {
      const store = useAdminStore();
      const mockOrgs = [{ id: '1', name: 'Org1' }];

      axios.get.mockResolvedValueOnce({ data: { data: mockOrgs } });

      await store.getOrganizations('0&10');

      expect(store.organizations).toEqual(mockOrgs);
    });

    it('should fetch organizations without params', async () => {
      const store = useAdminStore();
      const mockOrgs = [{ id: '1', name: 'Org1' }];

      axios.get.mockResolvedValueOnce({ data: { data: mockOrgs } });

      await store.getOrganizations();

      expect(store.organizations).toEqual(mockOrgs);
    });

    it('should handle error and set error state', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce(new Error('Failed'));

      await store.getOrganizations('0&10');

      expect(store.organizations).toEqual([]);
      expect(store.error).toBe('Failed to load data. Please try again.');
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getReadiness', () => {
    it('should fetch and set readiness data', async () => {
      const store = useAdminStore();
      const mockReadiness = [
        { category: 'config', status: 'ok', message: 'Domain configured' },
        { category: 'security', status: 'warning', message: 'JWT secret is default' },
      ];

      axios.get.mockResolvedValueOnce({ data: { data: mockReadiness } });

      await store.getReadiness();

      expect(store.readiness).toEqual(mockReadiness);
    });

    it('should clear stale data on error', async () => {
      const store = useAdminStore();
      store.readiness = [{ category: 'config', status: 'ok', message: 'stale' }];

      axios.get.mockRejectedValueOnce(new Error('Failed'));

      await store.getReadiness();

      expect(store.readiness).toEqual([]);
    });

    it('should set error state when readiness fetch fails', async () => {
      const store = useAdminStore();

      axios.get.mockRejectedValueOnce(new Error('Network error'));

      await store.getReadiness();

      expect(store.error).toBe('Failed to load data. Please try again.');
    });
  });

  describe('getStats', () => {
    const users = { total: 3, weeks: [{ week: '2026-11-16', count: 1 }] };
    const organizations = { total: 2, weeks: [{ week: '2026-11-16', count: 0 }] };
    const audit = { total: 5, weeks: [], topActions: [], activeUsers: { current: 1, previous: 0, periodWeeks: 4 } };
    const recent = [{ id: 'a1', action: 'auth.signin' }];

    const mockRoutes = (fail = []) =>
      axios.get.mockImplementation((url) => {
        const key = url.endsWith('/admin/users/stats')
          ? 'users'
          : url.endsWith('/admin/organizations/stats')
            ? 'organizations'
            : url.endsWith('/audit/stats')
              ? 'audit'
              : url.includes('/audit?perPage=')
                ? 'recent'
                : null;
        if (!key || fail.includes(key)) return Promise.reject(new Error(`fail ${url}`));
        const data = { users, organizations, audit, recent: { data: recent, total: 1 } }[key];
        return Promise.resolve({ data: { data } });
      });

    it('should load every source', async () => {
      const store = useAdminStore();
      mockRoutes();

      await store.getStats();

      expect(store.stats).toEqual({ users, organizations, audit, recent });
      expect(store.statsErrors).toEqual([]);
      axios.get.mockReset();
    });

    it('should skip the activity sources when audit is off', async () => {
      const store = useAdminStore();
      mockRoutes();

      await store.getStats({ audit: false });

      expect(axios.get).toHaveBeenCalledTimes(2);
      const urls = axios.get.mock.calls.map(([url]) => url);
      expect(urls.some((u) => u.endsWith('/admin/users/stats'))).toBe(true);
      expect(urls.some((u) => u.endsWith('/admin/organizations/stats'))).toBe(true);
      expect(store.stats.users).toEqual(users);
      expect(store.stats.organizations).toEqual(organizations);
      expect(store.stats.audit).toBeNull();
      expect(store.stats.recent).toBeNull();
      axios.get.mockReset();
    });

    it('should skip the organizations source when the module is off', async () => {
      const store = useAdminStore();
      mockRoutes();

      await store.getStats({ organizations: false });

      const urls = axios.get.mock.calls.map(([url]) => url);
      expect(urls.some((u) => u.endsWith('/admin/organizations/stats'))).toBe(false);
      expect(urls).toHaveLength(3);
      expect(store.stats.organizations).toBeNull();
      expect(store.stats.users).toEqual(users);
      axios.get.mockReset();
    });

    it('should keep the sources that loaded when one route fails', async () => {
      const store = useAdminStore();
      mockRoutes(['organizations', 'audit']);

      await store.getStats();

      expect(store.stats.users).toEqual(users);
      expect(store.stats.organizations).toBeNull();
      expect(store.stats.audit).toBeNull();
      expect(store.stats.recent).toEqual(recent);
      expect(store.statsErrors).toEqual(['organizations', 'audit']);
      axios.get.mockReset();
    });
  });

  describe('getStats refresh rules', () => {
    it('should clear a stale shared error and retry only the named source', async () => {
      const store = useAdminStore();
      store.error = 'Users failed';
      store.stats = { users: { total: 1, weeks: [] }, organizations: null, audit: null, recent: null };
      store.statsErrors = ['organizations'];
      axios.get.mockResolvedValue({ data: { data: { total: 2, weeks: [] } } });

      await store.getStats({ only: ['organizations'] });

      expect(axios.get).toHaveBeenCalledTimes(1);
      expect(store.error).toBeNull();
      expect(store.stats.users.total).toBe(1);
      expect(store.stats.organizations.total).toBe(2);
      expect(store.statsErrors).toEqual([]);
      axios.get.mockReset();
    });

    it('should ignore an older answer that lands after a newer one', async () => {
      const store = useAdminStore();
      let failFirst;
      axios.get.mockImplementationOnce(() => new Promise((_, reject) => (failFirst = reject)));
      const first = store.getStats({ audit: false, only: ['users'] });
      axios.get.mockResolvedValueOnce({ data: { data: { total: 9, weeks: [] } } });
      await store.getStats({ audit: false, only: ['users'] });
      failFirst(new Error('late'));
      await first;

      expect(store.stats.users.total).toBe(9);
      expect(store.statsErrors).not.toContain('users');
      axios.get.mockReset();
    });

    it('should ignore an older success that lands after a newer one', async () => {
      const store = useAdminStore();
      let resolveFirst;
      axios.get.mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)));
      const first = store.getStats({ audit: false, only: ['users'] });
      axios.get.mockResolvedValueOnce({ data: { data: { total: 9, weeks: [] } } });
      await store.getStats({ audit: false, only: ['users'] });
      resolveFirst({ data: { data: { total: 1, weeks: [] } } });
      await first;

      expect(store.stats.users.total).toBe(9);
      axios.get.mockReset();
    });

    it('should keep recent activity an empty list when the reply has no rows', async () => {
      const store = useAdminStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });
      await store.getStats({ only: ['recent'] });

      expect(store.stats.recent).toEqual([]);
      axios.get.mockReset();
    });
  });

  describe('sanitizeApiError', () => {
    it('should expose safe short user-facing API messages', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce({ response: { data: { description: 'User not found' } } });

      await store.getUsers('0&10');

      expect(store.error).toBe('User not found');
      consoleErrorSpy.mockRestore();
    });

    it('should redact messages containing internal details like stack traces', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce({
        response: { data: { description: 'Error: at Object.<anonymous> (/app/path/to/file.js:42)' } },
      });

      await store.getUsers('0&10');

      expect(store.error).toBe('Failed to load data. Please try again.');
      consoleErrorSpy.mockRestore();
    });

    it('should redact messages longer than 200 characters', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.get.mockRejectedValueOnce({
        response: { data: { description: 'x'.repeat(201) } },
      });

      await store.getUsers('0&10');

      expect(store.error).toBe('Failed to load data. Please try again.');
      consoleErrorSpy.mockRestore();
    });

    it('should allow messages of exactly 200 characters', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const safeMsg = 'x'.repeat(200);

      axios.get.mockRejectedValueOnce({
        response: { data: { description: safeMsg } },
      });

      await store.getUsers('0&10');

      expect(store.error).toBe(safeMsg);
      consoleErrorSpy.mockRestore();
    });
  });

  describe('updateUser', () => {
    it('should update an existing user', async () => {
      const store = useAdminStore();
      store.user = {
        firstName: 'Old',
        lastName: 'Name',
        bio: '',
        position: '',
        email: 'old@example.com',
        avatar: '',
        roles: ['user'],
        memberships: [],
        updated: '',
        created: '',
      };

      const updatedUser = { firstName: 'New', lastName: 'Name', email: 'new@example.com' };

      axios.put.mockResolvedValueOnce({ data: { data: updatedUser } });

      await store.updateUser({ id: '123' }, { firstName: 'New', email: 'new@example.com' });

      expect(store.user).toMatchObject(updatedUser);
    });

    // Regression: toggleUserRole from the admin users list passes only { roles }
    // as formData while store.user is the untouched defaultUser() placeholder.
    // Merging the two would send empty firstName/lastName/email and _.assignIn
    // on the server wipes those fields in DB. Payload must be the patch alone.
    it('sends only the provided patch, never the stale store.user placeholder', async () => {
      const store = useAdminStore();
      axios.put.mockResolvedValueOnce({ data: { data: { id: '123', roles: ['user', 'admin'] } } });

      await store.updateUser({ id: '123' }, { roles: ['user', 'admin'] });

      expect(axios.put).toHaveBeenCalledWith(expect.stringContaining('/admin/users/123'), { roles: ['user', 'admin'] });
    });

    it('should handle error and set error state', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.put.mockRejectedValueOnce(new Error('Failed'));

      await expect(store.updateUser({ id: '123' })).rejects.toThrow('Failed');

      expect(store.error).toBe('Failed to load data. Please try again.');
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('deleteUser', () => {
    it('should delete a user and reset state', async () => {
      const store = useAdminStore();
      store.user = { firstName: 'To', lastName: 'Delete', email: 'del@example.com' };

      axios.delete.mockResolvedValueOnce({ data: { success: true } });

      await store.deleteUser({ id: '999' });

      expect(store.user).toEqual({
        firstName: '',
        lastName: '',
        bio: '',
        position: '',
        email: '',
        avatar: '',
        roles: [],
        memberships: [],
        updated: '',
        created: '',
      });
    });

    it('should handle error and set error state', async () => {
      const store = useAdminStore();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      axios.delete.mockRejectedValueOnce(new Error('Failed'));

      await expect(store.deleteUser({ id: '999' })).rejects.toThrow('Failed');

      expect(store.error).toBe('Failed to load data. Please try again.');
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  // Audit API response shape: responses.success() wraps AuditRepository.list() result as
  // { type: 'success', message: '...', data: { data: Array, total, page, perPage } }
  // so axios sees res.data = { type, message, data: { data, total, page, perPage } }
  describe('getAuditLogs', () => {
    it('should default the total to 0 when the reply has none', async () => {
      const store = useAdminStore();
      axios.get.mockResolvedValueOnce({ data: { data: {} } });
      await store.getAuditLogs();
      expect(store.auditLogs).toEqual([]);
      expect(store.auditTotal).toBe(0);
    });

    it('should fetch and set audit logs', async () => {
      const store = useAdminStore();
      const mockLogs = [
        { _id: '1', action: 'auth.login', userId: 'u1', ip: '127.0.0.1' },
        { _id: '2', action: 'auth.logout', userId: 'u2', ip: '127.0.0.2' },
      ];

      axios.get.mockResolvedValueOnce({
        data: { data: { data: mockLogs, total: 42, page: 1, perPage: 20 } },
      });

      await store.getAuditLogs({ page: 1, perPage: 20 });

      expect(store.auditLogs).toEqual(mockLogs);
      expect(store.auditTotal).toBe(42);
    });

    it('should pass filters as query parameters', async () => {
      const store = useAdminStore();

      axios.get.mockResolvedValueOnce({
        data: { data: { data: [], total: 0, page: 1, perPage: 20 } },
      });

      await store.getAuditLogs({ action: 'auth.login', userId: 'abc123abc123abc123abc123', page: 2, perPage: 10 });

      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('action=auth.login'));
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('userId=abc123abc123abc123abc123'));
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('page=2'));
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('perPage=10'));
    });

    it('should handle error and clear audit logs', async () => {
      const store = useAdminStore();
      store.auditLogs = [{ _id: '1', action: 'stale' }];
      store.auditTotal = 10;

      axios.get.mockRejectedValueOnce(new Error('Failed'));

      await store.getAuditLogs();

      expect(store.auditLogs).toEqual([]);
      expect(store.auditTotal).toBe(0);
      expect(store.error).toBe('Failed to load data. Please try again.');
    });

    it('should handle pagination state correctly', async () => {
      const store = useAdminStore();
      const mockLogs = [{ _id: '1', action: 'test' }];

      axios.get.mockResolvedValueOnce({
        data: { data: { data: mockLogs, total: 100, page: 3, perPage: 10 } },
      });

      await store.getAuditLogs({ page: 3, perPage: 10 });

      expect(store.auditLogs).toEqual(mockLogs);
      expect(store.auditTotal).toBe(100);
    });

    it('should call audit endpoint without query params when no filters', async () => {
      const store = useAdminStore();

      axios.get.mockResolvedValueOnce({
        data: { data: { data: [], total: 0, page: 1, perPage: 20 } },
      });

      await store.getAuditLogs();

      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/audit'));
    });
  });
});

describe('admin store — currentBreadcrumb', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('defaults to null', () => {
    const store = useAdminStore();
    expect(store.currentBreadcrumb).toBeNull();
  });

  it('setBreadcrumb stores a shallow-copied payload', () => {
    const store = useAdminStore();
    const payload = { title: 'Jane Doe', titleClass: 'text-capitalize' };
    store.setBreadcrumb(payload);
    expect(store.currentBreadcrumb).toEqual(payload);
    expect(store.currentBreadcrumb).not.toBe(payload); // shallow copy
  });

  it('clearBreadcrumb() resets to null', () => {
    const store = useAdminStore();
    store.setBreadcrumb({ title: 'X' });
    store.clearBreadcrumb();
    expect(store.currentBreadcrumb).toBeNull();
  });

  it('setBreadcrumb(null) clears the breadcrumb', () => {
    const store = useAdminStore();
    store.setBreadcrumb({ title: 'X' });
    store.setBreadcrumb(null);
    expect(store.currentBreadcrumb).toBeNull();
  });

  it('sends no request for an invalid user id', async () => {
    const store = useAdminStore();
    await store.getUser({ id: 'a/b' });
    expect(store.error).toBeTruthy();
    await expect(store.updateUser({ id: 'a/b' }, { firstName: 'X' })).rejects.toThrow('Invalid id');
    await expect(store.deleteUser({ id: 'a/b' })).rejects.toThrow('Invalid id');
    expect(axios.get).not.toHaveBeenCalled();
    expect(axios.put).not.toHaveBeenCalled();
    expect(axios.delete).not.toHaveBeenCalled();
  });
});
