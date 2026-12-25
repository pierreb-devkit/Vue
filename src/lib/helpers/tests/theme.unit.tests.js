import { describe, it, expect, beforeEach, vi } from 'vitest';
import { isDark, style, liquidGlassStyle, overlapStyle, colorModeStyle, sectionStyles, lightenColor, roundedProp, withOnColors } from '../theme.js';

describe('Theme Helpers', () => {
  describe('isDark', () => {
    beforeEach(() => {
      // Reset window.matchMedia
      delete window.matchMedia;
    });

    it('should return true when theme is dark', () => {
      expect(isDark('dark')).toBe(true);
    });

    it('should return false when theme is light', () => {
      expect(isDark('light')).toBe(false);
    });

    it('should return false for unknown or missing theme (light by default)', () => {
      expect(isDark(undefined)).toBe(false);
      expect(isDark(null)).toBe(false);
      expect(isDark('')).toBe(false);
    });

    it('should detect auto dark mode from system preferences (dark)', () => {
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      expect(isDark('auto')).toBe(true);
    });

    it('should detect auto light mode from system preferences (light)', () => {
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      expect(isDark('auto')).toBe(false);
    });

    it('should return false when matchMedia is not available', () => {
      window.matchMedia = undefined;
      expect(isDark('auto')).toBe(false);
    });
  });

  describe('style', () => {
    it('should return empty object when no object provided', () => {
      expect(style('section', null)).toEqual({});
      expect(style('section', undefined)).toEqual({});
    });

    it('should return empty object when object has no style', () => {
      expect(style('section', {})).toEqual({});
    });

    it('should return empty object when style has no matching kind', () => {
      const object = {
        style: {
          card: { background: '#fff' },
        },
      };
      expect(style('section', object)).toEqual({});
    });

    it('should handle hex background color', () => {
      const object = {
        style: {
          section: { background: '#FF5733' },
        },
      };
      expect(style('section', object)).toEqual({
        background: '#FF5733',
      });
    });

    it('should handle linear-gradient background', () => {
      const object = {
        style: {
          section: { background: 'linear-gradient(to right, #fff, #000)' },
        },
      };
      expect(style('section', object)).toEqual({
        'background-image': 'linear-gradient(to right, #fff, #000)',
      });
    });

    it('should handle Vuetify theme color background', () => {
      const object = {
        style: {
          section: { background: 'primary' },
        },
      };
      expect(style('section', object)).toEqual({
        background: 'rgb(var(--v-theme-primary)) !important',
      });
    });

    it('should handle hex color', () => {
      const object = {
        style: {
          section: { color: '#123456' },
        },
      };
      expect(style('section', object)).toEqual({
        color: '#123456',
      });
    });

    it('should handle Vuetify theme color', () => {
      const object = {
        style: {
          section: { color: 'secondary' },
        },
      };
      expect(style('section', object)).toEqual({
        color: 'rgb(var(--v-theme-secondary)) !important',
      });
    });

    it('should handle height and width', () => {
      const object = {
        style: {
          section: {
            height: '100px',
            width: '200px',
          },
        },
      };
      expect(style('section', object)).toEqual({
        height: '100px !important',
        width: '200px !important',
      });
    });

    it('should handle border radius', () => {
      const object = {
        style: {
          section: { borderRadius: '10px' },
        },
      };
      expect(style('section', object)).toEqual({
        'border-radius': '10px !important',
      });
    });

    it('should handle multiple style properties', () => {
      const object = {
        style: {
          section: {
            background: '#FFFFFF',
            color: '#000000',
            height: '300px',
            width: '100%',
            borderRadius: '8px',
          },
        },
      };
      expect(style('section', object)).toEqual({
        background: '#FFFFFF',
        color: '#000000',
        height: '300px !important',
        width: '100% !important',
        'border-radius': '8px !important',
      });
    });
  });

  describe('liquidGlassStyle', () => {
    const mockTheme = {
      global: {
        name: {
          value: 'dark',
        },
      },
      current: {
        colors: {
          background: '#121212',
          surface: '#FFFFFF',
        },
      },
    };

    it('should generate default liquid glass style for dark theme', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme });

      expect(result).toHaveProperty('background');
      expect(result).toHaveProperty('border');
      expect(result).toHaveProperty('borderRadius', '9999px');
      expect(result).toHaveProperty('boxShadow');
      expect(result).toHaveProperty('-webkit-backdrop-filter');
      expect(result).toHaveProperty('backdrop-filter');
    });

    it('should generate liquid glass style for light theme', () => {
      const lightTheme = {
        global: { name: { value: 'light' } },
        current: { colors: { background: '#FFFFFF', surface: '#F5F5F5' } },
      };

      const result = liquidGlassStyle({ vuetifyTheme: lightTheme });

      expect(result).toHaveProperty('background');
      expect(result).toHaveProperty('borderRadius', '9999px');
    });

    it('should handle intensity parameter', () => {
      const result1 = liquidGlassStyle({ vuetifyTheme: mockTheme, intensity: 0 });
      const result2 = liquidGlassStyle({ vuetifyTheme: mockTheme, intensity: 1 });

      expect(result1['-webkit-backdrop-filter']).toContain('blur(6px)');
      expect(result2['-webkit-backdrop-filter']).toContain('blur(18px)');
    });

    it('should handle tint parameter with auto', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, tint: 'auto' });
      expect(result).toHaveProperty('background');
    });

    it('should handle tint parameter with number', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, tint: 0.5 });
      expect(result).toHaveProperty('background');
    });

    it('should handle pill variant', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, variant: 'pill' });
      expect(result.borderRadius).toBe('9999px');
    });

    it('should handle header variant', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, variant: 'header' });
      expect(result.borderRadius).toBe('0');
    });

    it('should handle card variant', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, variant: 'card' });
      expect(result.borderRadius).toBe('16px');
    });

    it('should handle border none', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, border: 'none' });
      expect(result.border).toBe('none');
      expect(result.borderTop).toBeUndefined();
      expect(result.borderBottom).toBeUndefined();
    });

    it('should handle border bottom', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, border: 'bottom' });
      expect(result).toHaveProperty('borderBottom');
      expect(result.borderTop).toBeUndefined();
    });

    it('should handle border top', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, border: 'top' });
      expect(result).toHaveProperty('borderTop');
      expect(result.borderBottom).toBeUndefined();
    });

    it('should handle border all', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, border: 'all' });
      expect(result.border).not.toBe('none');
    });

    it('should use solid background with default opacity', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme });
      expect(result.background).toContain('rgba');
      expect(result.background).toContain('0.50');
    });

    it('should return no shadow when intensity is 0 in light mode', () => {
      const lightTheme = {
        global: { name: { value: 'light' } },
        current: { colors: { background: '#FFFFFF', surface: '#F5F5F5' } },
      };
      const result = liquidGlassStyle({ vuetifyTheme: lightTheme, intensity: 0 });
      expect(result.boxShadow).toBe('none');
    });

    it('should merge extras into result', () => {
      const extras = { color: '#FF0000', padding: '20px' };
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, extras });

      expect(result.color).toBe('#FF0000');
      expect(result.padding).toBe('20px');
    });

    it('should handle missing theme properties gracefully', () => {
      const minimalTheme = {};
      const result = liquidGlassStyle({ vuetifyTheme: minimalTheme });

      expect(result).toHaveProperty('background');
      expect(result).toHaveProperty('borderRadius');
    });

    it('should clamp intensity between 0 and 1', () => {
      const result1 = liquidGlassStyle({ vuetifyTheme: mockTheme, intensity: -0.5 });
      const result2 = liquidGlassStyle({ vuetifyTheme: mockTheme, intensity: 1.5 });

      expect(result1['-webkit-backdrop-filter']).toContain('blur(6px)');
      expect(result2['-webkit-backdrop-filter']).toContain('blur(18px)');
    });

    it('should use solid surface-color background when opacity is provided', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, opacity: 0.5 });
      expect(result.background).toBe('rgba(255,255,255, 0.50)');
    });

    it('should clamp opacity between 0 and 1', () => {
      const result = liquidGlassStyle({ vuetifyTheme: mockTheme, opacity: 1.5 });
      expect(result.background).toBe('rgba(255,255,255, 1.00)');
    });

    it('should clamp tint between -1 and 1', () => {
      const result1 = liquidGlassStyle({ vuetifyTheme: mockTheme, tint: -2 });
      const result2 = liquidGlassStyle({ vuetifyTheme: mockTheme, tint: 2 });

      expect(result1).toHaveProperty('background');
      expect(result2).toHaveProperty('background');
    });
  });

  describe('overlapStyle', () => {
    const mockDisplay = {
      smAndDown: false,
    };

    it('should return empty object when overlap is false', () => {
      expect(overlapStyle(false, mockDisplay)).toEqual({});
    });

    it('should return empty object when overlap is null', () => {
      expect(overlapStyle(null, mockDisplay)).toEqual({});
    });

    it('should return empty object when overlap is undefined', () => {
      expect(overlapStyle(undefined, mockDisplay)).toEqual({});
    });

    it('should return default overlap for desktop when overlap is true', () => {
      const result = overlapStyle(true, mockDisplay);
      expect(result).toEqual({
        'margin-top': '-35vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should return default overlap for mobile when overlap is true', () => {
      const mobileDisplay = { smAndDown: true };
      const result = overlapStyle(true, mobileDisplay);
      expect(result).toEqual({
        'margin-top': '-18vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should handle string overlap value', () => {
      const result = overlapStyle('30vh', mockDisplay);
      expect(result).toEqual({
        'margin-top': '-30vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should handle object overlap for desktop', () => {
      const overlap = { mobile: '15vh', desktop: '50vh' };
      const result = overlapStyle(overlap, mockDisplay);
      expect(result).toEqual({
        'margin-top': '-50vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should handle object overlap for mobile', () => {
      const overlap = { mobile: '15vh', desktop: '50vh' };
      const mobileDisplay = { smAndDown: true };
      const result = overlapStyle(overlap, mobileDisplay);
      expect(result).toEqual({
        'margin-top': '-15vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should use defaults when object overlap is missing values for desktop', () => {
      const overlap = {};
      const result = overlapStyle(overlap, mockDisplay);
      expect(result).toEqual({
        'margin-top': '-35vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should use defaults when object overlap is missing values for mobile', () => {
      const overlap = {};
      const mobileDisplay = { smAndDown: true };
      const result = overlapStyle(overlap, mobileDisplay);
      expect(result).toEqual({
        'margin-top': '-18vh',
        position: 'relative',
        'z-index': '10',
      });
    });

    it('should return empty object for invalid overlap type', () => {
      expect(overlapStyle(123, mockDisplay)).toEqual({});
    });

    it('should handle display without smAndDown property', () => {
      const result = overlapStyle(true, {});
      expect(result['margin-top']).toBe('-35vh');
    });
  });

  describe('colorModeStyle', () => {
    it('should return white text for light mode', () => {
      expect(colorModeStyle('light')).toEqual({ color: '#ffffff' });
    });

    it('should return dark text for dark mode', () => {
      expect(colorModeStyle('dark')).toEqual({ color: 'rgba(0, 0, 0, 0.87)' });
    });

    it('should return empty object for null', () => {
      expect(colorModeStyle(null)).toEqual({});
    });

    it('should return empty object for undefined', () => {
      expect(colorModeStyle(undefined)).toEqual({});
    });
  });

  describe('lightenColor', () => {
    it('should lighten a hex color', () => {
      const result = lightenColor('#808080', 50);
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(result).not.toBe('#808080');
    });

    it('should return lighter color for positive percent', () => {
      const original = '#000000';
      const lightened = lightenColor(original, 30);
      expect(lightened).not.toBe('#000000');
    });

    it('should return darker color for negative percent', () => {
      const original = '#FFFFFF';
      const darkened = lightenColor(original, -30);
      expect(darkened).not.toBe('#FFFFFF');
    });

    it('should return original-ish color for zero percent', () => {
      const original = '#FF5733';
      const result = lightenColor(original, 0);
      expect(result).toBe('#ff5733');
    });

    it('should handle invalid hex color', () => {
      const result = lightenColor('invalid', 50);
      expect(result).toBe('#808080');
    });

    it('should handle color without # prefix', () => {
      const result = lightenColor('FF5733', 20);
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should handle extreme lighten values', () => {
      const result = lightenColor('#000000', 100);
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should handle extreme darken values', () => {
      const result = lightenColor('#FFFFFF', -100);
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  describe('roundedProp', () => {
    it('drops the rounded- prefix of a size class', () => {
      expect(roundedProp('rounded-lg')).toBe('lg');
      expect(roundedProp('rounded-0')).toBe('0');
    });

    it('keeps every token of a multi-token class', () => {
      expect(roundedProp('rounded-t-xl rounded-b-0')).toBe('t-xl b-0');
    });

    it('returns true for the bare rounded class', () => {
      expect(roundedProp('rounded')).toBe(true);
    });

    it('keeps every token of a mixed bare and suffixed list, bare rounded as md', () => {
      expect(roundedProp('rounded rounded-t-0')).toBe('md t-0');
      expect(roundedProp('rounded-t-0 rounded')).toBe('t-0 md');
    });

    it('returns undefined when unset', () => {
      expect(roundedProp('')).toBeUndefined();
      expect(roundedProp(undefined)).toBeUndefined();
    });
  });

  describe('sectionStyles', () => {
    it('paints the section with the theme background and its cards with the surface by default', () => {
      const styles = sectionStyles({});
      expect(styles.section.background).toBe('rgb(var(--v-theme-background))');
      expect(styles.card.background).toBe('rgb(var(--v-theme-surface))');
      expect(styles.background).toBe('rgb(var(--v-theme-background))');
      expect(styles.container).toEqual({});
    });

    it('swaps the two colours for the alternate variant', () => {
      const styles = sectionStyles({ variant: 'alternate' });
      expect(styles.section.background).toBe('rgb(var(--v-theme-surface))');
      expect(styles.card.background).toBe('rgb(var(--v-theme-background))');
    });

    it('keeps a config section background instead of the variant colour', () => {
      const styles = sectionStyles({ style: { section: { background: '#123456' } } });
      expect(styles.section.background).toBe('#123456');
    });

    it('keeps a config gradient without painting a colour under it', () => {
      const gradient = 'linear-gradient(red, blue)';
      const styles = sectionStyles({ style: { section: { background: gradient } } });
      expect(styles.section['background-image']).toBe(gradient);
      expect(styles.section.background).toBeUndefined();
    });

    it('adds the colour mode, the overlap offset and the named card style', () => {
      const styles = sectionStyles(
        { colorMode: 'light', overlap: '10vh', style: { contentCard: { borderRadius: '8px' } } },
        { smAndDown: false },
        'contentCard',
      );
      expect(styles.section.color).toBe('#ffffff');
      expect(styles.container['margin-top']).toBe('-10vh');
      expect(styles.card['border-radius']).toBe('8px !important');
    });

    it('lets the theme colour win over a config card background, as before', () => {
      const styles = sectionStyles({ style: { card: { background: '#abcdef' } } });
      expect(styles.card.background).toBe('rgb(var(--v-theme-surface))');
    });

    it('accepts a missing config', () => {
      expect(sectionStyles(undefined).section.background).toBe('rgb(var(--v-theme-background))');
    });
  });

  describe('withOnColors', () => {
    it('adds the name Vuetify reads and keeps the config name', () => {
      const { dark } = withOnColors({ dark: { dark: true, colors: { error: '#CF6679', onError: '#000000' } } });
      expect(dark).toEqual({ dark: true, colors: { error: '#CF6679', onError: '#000000', 'on-error': '#000000' } });
    });

    it('converts a name of several words', () => {
      expect(withOnColors({ light: { colors: { onSurfaceVariant: '#111111' } } }).light.colors['on-surface-variant']).toBe('#111111');
    });

    it('lets an on-* colour already set win', () => {
      expect(withOnColors({ light: { colors: { 'on-primary': '#222222', onPrimary: '#ffffff' } } }).light.colors['on-primary']).toBe('#222222');
    });

    it('accepts missing themes and a theme without colours', () => {
      expect(withOnColors(undefined)).toEqual({});
      expect(withOnColors({ light: { dark: false } })).toEqual({ light: { dark: false, colors: {} } });
    });
  });
});
