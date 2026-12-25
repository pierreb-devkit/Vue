import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { VCard } from 'vuetify/components';
import vuetify from '../vuetify';
import config from '../../../config/index.js';

describe('vuetify plugin', () => {
  it('exports a vuetify instance', () => {
    expect(vuetify).toBeDefined();
  });

  it('has an install method (valid Vue plugin)', () => {
    expect(typeof vuetify.install).toBe('function');
  });

  it('gives every card the configured flat look and radius', () => {
    const wrapper = mount({ render: () => h(VCard) }, { global: { plugins: [vuetify] } });
    const classes = wrapper.find('.v-card').classes();
    expect(classes).toContain('v-card--flat');
    expect(classes).toContain('rounded-lg');
  });

  it('uses the text colours of the config, not the ones Vuetify picks', () => {
    const { themes } = config.vuetify.theme;
    let checked = 0;
    for (const name of Object.keys(themes)) {
      const applied = vuetify.theme.themes.value[name].colors;
      const colors = themes[name].colors ?? {};
      const configured = Object.entries(colors).filter(([key]) => /^on[A-Z]/.test(key));
      for (const [key, value] of configured) {
        const vuetifyKey = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
        expect(applied[vuetifyKey]).toBe(colors[vuetifyKey] ?? value);
        expect(applied[key]).toBe(value);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
