/**
 * Pure API URL formatter.
 * No imports — safe to use from contexts that cannot pull in the app config
 * (e.g. the E2E harness, which resolves protocol/host/port/base on its own
 * with fallbacks before the app config exists).
 */

/**
 * @param {{ protocol: string, host: string, port: number|string, base: string }} parts
 * @returns {string} The `protocol://host:port/base` prefix (e.g. `http://localhost:3000/api`).
 */
export const formatApiUrl = ({ protocol, host, port, base }) => `${protocol}://${host}:${port}/${base}`;

/**
 * Check an id before it goes into an API path. An id is one path segment made of
 * letters, digits, `_` and `-` (database ids and UUIDs fit); anything else throws,
 * so the request is never sent.
 * @param {string|number} id - The record id, often read from the page address.
 * @returns {string} The same id, safe to put between two slashes.
 */
export const pathId = (id) => {
  const segment = String(id ?? '');
  if (!/^[\w-]+$/.test(segment)) throw new Error('Invalid id');
  return segment;
};

/**
 * Tell whether a loaded record is the one the page address names. A page shows its
 * Save and Delete only then, so they always act on the record on screen.
 * @param {{ id?: string, _id?: string }|null} record - The loaded record.
 * @param {string|null} id - The id from the page address.
 * @returns {boolean} True when both ids are set and equal.
 */
export const isRecord = (record, id) => Boolean(id) && String(record?.id || record?._id || '') === String(id);
