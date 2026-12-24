import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { createRouter, createWebHistory } from 'vue-router';
import { setActivePinia, createPinia } from 'pinia';
import { createHead } from '@unhead/vue/client';
import { renderSSRHead } from '@unhead/vue/server';
import { useDocsStore } from '../stores/docs.store';

vi.mock('@/config', () => ({
  default: {
    api: { protocol: 'https', host: 'api.example.com', port: '', base: 'api' },
    docs: {
      home: { title: 'Documentation' },
      reference: {
        icon: 'fa-solid fa-code',
        title: 'API reference',
        subtitle: 'Every endpoint.',
        tagGuides: { Items: 'getting-started' },
      },
    },
  },
}));

import DocsReference from '../views/docs.reference.view.vue';

/**
 * Create a Vuetify instance with all components and directives for test mounts.
 * @returns {import('vuetify').Vuetify}
 */
const vuetify = () => createVuetify({ components, directives });

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/docs', name: 'docs', component: { template: '<div />' } },
    { path: '/docs/api', name: 'reference', component: { template: '<div />' } },
    { path: '/docs/:category/:slug', name: 'article', component: { template: '<div />' } },
  ],
});

// Minimal global stub for the markdown plugin component (registered app-wide in
// main.js, absent in the unit mount) — renders its `source` so assertions work.
const VMarkdown = {
  name: 'VMarkdown',
  props: { source: { type: String, default: '' } },
  template: '<div class="vmarkdown-stub">{{ source }}</div>',
};

const spec = {
  info: { title: 'Example API', version: '2.1.0' },
  tags: [{ name: 'Items', description: 'Item CRUD.' }],
  paths: {
    '/api/items': {
      get: {
        tags: ['Items'],
        summary: 'List items',
        security: [{ apiKeyAuth: [] }],
        parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }],
        responses: { 200: { description: 'OK' }, 401: { description: 'Unauthenticated' } },
      },
    },
  },
};

const tree = {
  categories: [
    {
      slug: 'getting-started',
      title: 'Getting Started',
      order: 1,
      articles: [{ slug: 'install', title: 'Install', order: 1 }],
    },
  ],
};

/**
 * Mount DocsReference with the docs store pre-seeded.
 * @param {{ specData?: Object|null, treeData?: Object|null }} [opts]
 * @returns {import('@vue/test-utils').VueWrapper}
 */
const mountReference = ({ specData = spec, treeData = tree } = {}) => {
  const store = useDocsStore();
  // Seed the caches so fetchTree/fetchSpec short-circuit (no axios call).
  store.tree = treeData;
  store.spec = specData;
  return mount(DocsReference, {
    global: { plugins: [vuetify(), router], components: { VMarkdown } },
  });
};

describe('docs.reference.view', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('renders a group per tag with its endpoints', async () => {
    const wrapper = mountReference();
    await flushPromises();
    const groups = wrapper.findAll('[data-test="docs-reference-group"]');
    expect(groups).toHaveLength(1);
    expect(wrapper.find('[data-test="docs-reference-group-title"]').text()).toBe('Items');
    expect(wrapper.findAll('[data-test="docs-reference-endpoint"]')).toHaveLength(1);
    expect(wrapper.find('[data-test="docs-reference-method"]').text()).toBe('GET');
  });

  it('gives the API reference its own search title and description from config', async () => {
    const head = createHead();
    const store = useDocsStore();
    store.tree = tree;
    store.spec = spec;
    mount(DocsReference, { global: { plugins: [vuetify(), router, head], components: { VMarkdown } } });
    await flushPromises();
    const { headTags } = await renderSSRHead(head);
    expect(headTags).toContain('<title>API reference</title>');
    expect(headTags).toContain('<meta name="description" content="Every endpoint.">');
  });

  it('marks the error and empty states so the prerender build refuses to ship them', async () => {
    const store = useDocsStore();
    store.fetchTree = vi.fn().mockResolvedValue(tree);
    store.fetchSpec = vi.fn().mockImplementation(async () => {
      store.error = 'Network Error';
      return null;
    });
    const wrapper = mount(DocsReference, {
      global: { plugins: [vuetify(), router], components: { VMarkdown } },
    });
    await flushPromises();
    expect(wrapper.find('[data-test="docs-reference-error"]').attributes()).toHaveProperty('data-prerender-error');
  });

  it('shows the spec version', async () => {
    const wrapper = mountReference();
    await flushPromises();
    expect(wrapper.find('[data-test="docs-reference-version"]').text()).toContain('2.1.0');
  });

  it('renders a guide cross-link when the tag maps to a known category', async () => {
    const wrapper = mountReference();
    await flushPromises();
    const link = wrapper.find('[data-test="docs-reference-guide-link"]');
    expect(link.exists()).toBe(true);
    expect(link.attributes('href')).toBe('/docs/getting-started/install');
  });

  it('omits the guide cross-link when the tree lacks the mapped category', async () => {
    const wrapper = mountReference({ treeData: { categories: [] } });
    await flushPromises();
    expect(wrapper.find('[data-test="docs-reference-guide-link"]').exists()).toBe(false);
  });

  /** A spec whose first operation holds a request and a response example; the second holds neither. */
  const exampleSpec = {
    tags: [{ name: 'Items' }],
    paths: {
      '/api/items': {
        post: {
          tags: ['Items'],
          requestBody: {
            content: {
              'application/json': {
                schema: { type: 'object', required: ['name'], properties: { name: { type: 'string', description: 'Item name' } } },
                example: { name: 'First' },
              },
            },
          },
          responses: {
            200: { description: 'Created', content: { 'application/json': { example: { id: '1' } } } },
            422: { description: 'Invalid' },
          },
        },
        delete: {
          tags: ['Items'],
          requestBody: { $ref: '#/components/requestBodies/Missing' },
          responses: { 204: { description: 'Deleted' } },
        },
      },
    },
  };

  /**
   * Mount with a spec and open every endpoint panel (panel text renders lazily).
   * @param {Object} [specData] - The spec to render.
   * @returns {Promise<import('@vue/test-utils').VueWrapper>}
   */
  const mountOpen = async (specData = exampleSpec) => {
    const wrapper = mountReference({ specData });
    await flushPromises();
    for (const title of wrapper.findAll('.v-expansion-panel-title')) {
      await title.trigger('click');
    }
    await flushPromises();
    return wrapper;
  };

  it('renders the request example, the body fields and the answer card apart', async () => {
    const wrapper = await mountOpen();
    const [post] = wrapper.findAll('[data-test="docs-reference-endpoint"]');
    expect(post.find('[data-test="docs-reference-body"]').text()).toContain('Item name');
    const request = post.find('[data-test="docs-reference-request-example"]');
    expect(request.text()).toContain('Request');
    expect(request.find('[data-test="docs-reference-request-example"] code').text()).toContain('"name": "First"');
    const answers = post.findAll('[data-test="docs-reference-response-example"]');
    expect(answers).toHaveLength(1);
    expect(answers[0].text()).toContain('Response 200');
    expect(answers[0].find('code').text()).toContain('"id": "1"');
  });

  it('renders no example card when the spec holds none', async () => {
    const wrapper = await mountOpen();
    const [, remove] = wrapper.findAll('[data-test="docs-reference-endpoint"]');
    expect(remove.text()).toContain('Accepts a JSON request body.');
    expect(remove.find('[data-test="docs-reference-request-example"]').exists()).toBe(false);
    expect(remove.find('[data-test="docs-reference-response-example"]').exists()).toBe(false);
    expect(remove.find('[data-test="docs-reference-body"]').exists()).toBe(false);
  });

  it('shows allowed values and defaults in both tables, and only the description when the spec has neither', async () => {
    const schemas = {
      status: { type: 'string', description: 'Status', enum: ['open', 'done', ''], default: 'open' },
      done: { type: 'boolean', description: 'Done', default: false },
      rank: { type: 'integer', description: 'Rank', default: 0 },
      note: { type: 'string', description: 'Note', default: '' },
      owner: { type: 'string', description: 'Owner', default: null },
      tags: { type: 'array', description: 'Tags', default: ['a', 'b'] },
      sort: { type: 'object', description: 'Sort', enum: [{ by: 'name' }, null], default: { by: 'name' } },
      empty: { type: 'string', description: 'Empty', enum: [] },
      title: { type: 'string', description: 'Title' },
    };
    const wrapper = await mountOpen({
      paths: {
        '/api/items': {
          post: {
            parameters: Object.entries(schemas).map(([name, { description, ...schema }]) => ({ name, in: 'query', description, schema })),
            requestBody: { content: { 'application/json': { schema: { type: 'object', properties: schemas } } } },
            responses: {},
          },
        },
      },
    });
    for (const table of ['docs-reference-params', 'docs-reference-body']) {
      const cells = wrapper.findAll(`[data-test="${table}"] tbody tr`).map((row) => {
        const cell = row.findAll('td').at(-1);
        return [cell.element.firstChild.textContent.trim(), ...cell.findAll('div').map((line) => line.text())];
      });
      expect(cells).toEqual([
        ['Status', 'Allowed: open, done, ""', 'Default: open'],
        ['Done', 'Default: false'],
        ['Rank', 'Default: 0'],
        ['Note', 'Default: ""'],
        ['Owner', 'Default: null'],
        ['Tags', 'Default: ["a","b"]'],
        ['Sort', 'Allowed: {"by":"name"}, null', 'Default: {"by":"name"}'],
        ['Empty'],
        ['Title'],
      ]);
    }
  });

  it('shows the empty state when the spec is unavailable', async () => {
    const store = useDocsStore();
    store.tree = tree;
    // Stub both actions so onMounted resolves without axios + leaves spec null.
    store.fetchTree = vi.fn().mockResolvedValue(tree);
    store.fetchSpec = vi.fn().mockResolvedValue(null);
    const wrapper = mount(DocsReference, {
      global: { plugins: [vuetify(), router], components: { VMarkdown } },
    });
    await flushPromises();
    expect(wrapper.find('[data-test="docs-reference-empty"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="docs-reference-empty"]').attributes()).toHaveProperty('data-prerender-error');
    expect(wrapper.find('[data-test="docs-reference-group"]').exists()).toBe(false);
  });
});
