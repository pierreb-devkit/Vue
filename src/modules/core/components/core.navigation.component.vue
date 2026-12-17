<template>
  <div v-if="isLoggedIn && hasOrganization" :class="{ 'devkit-nav-mobile': $vuetify.display.mobile }">
    <!-- Mobile drawer acces -->
    <v-btn
      v-if="$vuetify.display.mobile && !drawer"
      :flat="config.vuetify.theme.flat"
      icon
      class="position-fixed"
      :style="{
        color: navColor,
        background: isGlass ? undefined : `color-mix(in srgb, ${navBackground} 60%, transparent)`,
        ...glassButtonStyle,
      }"
      style="top: 7px; left: 5px; z-index: 9999"
      @click="drawer = true"
    >
      <v-icon icon="fa-solid fa-bars"></v-icon>
    </v-btn>
    <!-- Navigation drawer -->
    <v-navigation-drawer
      v-model="drawer"
      :floating="config.vuetify.theme.navigation.drawer.floating"
      :style="drawerStyle"
      :expand-on-hover="$vuetify.display.mobile ? false : config.vuetify.theme.navigation.drawer.expand"
      :rail="$vuetify.display.mobile ? false : config.vuetify.theme.navigation.drawer.rail"
      :temporary="$vuetify.display.mobile"
      :elevation="0"
    >
      <!-- Logo / drawer on mobile-->
      <v-list nav class="bg-transparent pt-4">
        <v-list-item
          class="devkit-logo-item"
          to="/"
        >
          <template #prepend>
            <v-img
              v-if="logoFile"
              :src="logoFile"
              :alt="config.app.title"
              :width="config.header.logo?.width || '32px'"
              :height="config.header.logo?.width || '32px'"
              :style="logoOffsetStyle"
              inline
            ></v-img>
            <v-icon
              v-else-if="config.app.icon"
              :icon="config.app.icon"
              size="large"
              class="ms-n1 opacity-100"
            ></v-icon>
          </template>
          <v-list-item-title class="text-headline-small font-weight-bold">{{ config.app.title }}</v-list-item-title>
        </v-list-item>
      </v-list>
      <v-divider :color="navColor" :thickness="isGlass ? 1 : 3" :opacity="isGlass ? 0.15 : undefined"></v-divider>
      <!-- Navigation -->
      <v-list class="bg-transparent" nav>
        <v-list-item v-for="item in nav" :key="item.path" v-bind="navItemBind(item)">
          <template #prepend>
            <v-icon
              :icon="item.meta.icon"
              :style="{
                color: (item.meta.color && item.meta.color.icon) || navColor,
              }"
              size="small"
            ></v-icon>
          </template>
          <v-list-item-title>{{ item.name }}</v-list-item-title>
        </v-list-item>
      </v-list>
      <!-- Bottom section -->
      <template #append>
        <!-- Extras: ABOVE account row. Registry seam (useNavExtras) — populated
             by optional modules (e.g. billing's compute gauge) so core never
             hard-imports them. Empty when nothing is registered. -->
        <v-list v-if="navExtras.length" nav class="bg-transparent py-0">
          <component :is="extra.component" v-for="extra in navExtras" :key="extra._id" />
        </v-list>
        <!-- Bottom nav items (account row lives here) -->
        <v-list v-if="navBottom.length" class="bg-transparent" nav>
          <v-list-item v-for="item in navBottom" :key="item.path" v-bind="navItemBind(item)">
            <template #prepend>
              <v-icon
                :icon="item.meta.icon"
                :style="{
                  color: (item.meta.color && item.meta.color.icon) || navColor,
                }"
                size="small"
              ></v-icon>
            </template>
            <v-list-item-title>{{ item.name }}</v-list-item-title>
          </v-list-item>
        </v-list>
        <template v-if="!config.vuetify.theme.footer">
          <v-list>
            <v-list-item v-for="({ icon, label, url }, i) in config.header.socials" :key="i" :href="url">
              <template #prepend>
                <v-icon>{{ icon }}</v-icon>
              </template>
              <v-list-item-title>{{ label }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </template>
        <v-divider :color="navColor" :thickness="isGlass ? 1 : 3" :opacity="isGlass ? 0.15 : undefined"></v-divider>
        <!-- Sign out -->
        <v-list class="bg-transparent" nav>
          <v-list-item @click="signout">
            <template #prepend>
              <v-icon
                icon="fa-solid fa-arrow-right"
                size="small"
              ></v-icon>
            </template>
            <v-list-item-title>Sign out</v-list-item-title>
          </v-list-item>
        </v-list>
      </template>
    </v-navigation-drawer>
  </div>
</template>

<script>
/**
 * Module dependencies.
 */
import { useTheme, useDisplay } from 'vuetify';
import { useAuthStore } from '../../auth/stores/auth.store';
import { useCoreStore } from '../stores/core.store';
import { liquidGlassStyle } from '../../../lib/helpers/theme';
import { useNavExtras } from '../../../lib/composables/useNavExtras';
/**
 * Component definition.
 */
export default {
  name: 'DevkitNavigation',
  /**
   * @desc Reads the nav-extras registry (see `useNavExtras`) so core renders
   * whatever optional modules have registered (e.g. billing's compute gauge)
   * without importing them directly.
   * @returns {{ navExtras: import('vue').Ref<Array> }}
   */
  setup() {
    const { extras: navExtras } = useNavExtras();
    return { navExtras };
  },
  data() {
    const theme = useTheme();
    return {
      drawer: !useDisplay().mobile.value,
      theme,
    };
  },
  computed: {
    nav() {
      const coreStore = useCoreStore();
      return coreStore.nav;
    },
    navBottom() {
      const coreStore = useCoreStore();
      return coreStore.navBottom;
    },
    isLoggedIn() {
      const authStore = useAuthStore();
      return authStore.isLoggedIn;
    },
    hasOrganization() {
      const authStore = useAuthStore();
      if (!authStore.serverConfig?.organizations?.enabled) return true;
      return !!authStore.user?.currentOrganization;
    },
    /**
     * @desc Whether the navigation drawer is in rail (collapsed icon-only) mode.
     * True when not on mobile and the drawer rail config is enabled.
     * @returns {Boolean}
     */
    isRail() {
      return !this.$vuetify.display.mobile && !!this.config.vuetify.theme.navigation.drawer.rail;
    },
    /**
     * @desc Logo file — header config takes priority, falls back to app.logoFile.
     * @returns {String|null}
     */
    logoFile() {
      return this.config.header?.logo?.file || this.config.app.logoFile || null;
    },
    /**
     * @desc Keeps the logo centered in the rail whatever its configured width:
     * the base -4px offset centers a 32px logo, wider ones are pulled back by half the extra width.
     * `maxWidth: none` lifts v-img's `max-width: 100%`, which would shrink a wide logo to the rail's prepend slot.
     * @returns {Object}
     */
    logoOffsetStyle() {
      const width = this.config.header?.logo?.width || '32px';
      return { marginInlineStart: `calc(-4px - (${width} - 32px) / 2)`, maxWidth: 'none' };
    },
    /**
     * @desc Whether the liquid glass mode is enabled.
     * @returns {Boolean}
     */
    isGlass() {
      return !!this.config.vuetify.theme.navigation.glass;
    },
    /**
     * @desc Whether the inset floating mode is enabled.
     * @returns {Boolean}
     */
    isInset() {
      return !!this.config.vuetify.theme.navigation.inset;
    },
    /**
     * @desc Text/icon color — theme-aware in glass mode, config-driven otherwise.
     * @returns {String}
     */
    navColor() {
      if (this.isGlass) return this.theme.current.colors.onSurface;
      return this.config.vuetify.theme.navigation.color;
    },
    /**
     * @desc Background color from config (used in non-glass mode).
     * @returns {String}
     */
    navBackground() {
      return this.config.vuetify.theme.navigation.background;
    },
    /**
     * @desc Inline styles for the navigation drawer.
     * @returns {Object} CSS style object
     */
    drawerStyle() {
      if (this.isGlass) {
        const isMobile = this.$vuetify.display.mobile;
        const applyLeftInset = this.isInset && (!isMobile || this.drawer);
        return {
          ...liquidGlassStyle({
            vuetifyTheme: this.theme,
            variant: this.isInset ? 'card' : 'header',
            border: 'none',
            extras: {
              color: this.theme.current.colors.onSurface,
            },
          }),
          ...(this.isInset
            ? {
                marginTop: '12px',
                marginBottom: '12px',
                marginLeft: applyLeftInset ? '12px' : '0',
                marginRight: '12px',
                height: 'calc(100% - 24px)',
                borderRadius: '16px',
              }
            : {}),
        };
      }
      return { background: this.navBackground, color: this.navColor };
    },
    /**
     * @desc Glass style for mobile button (only in glass mode).
     * @returns {Object} CSS style object
     */
    glassButtonStyle() {
      if (!this.isGlass) return {};
      return liquidGlassStyle({
        vuetifyTheme: this.theme,
      });
    },
  },
  created() {
    const coreStore = useCoreStore();
    const authStore = useAuthStore();
    coreStore.refreshNav(authStore.isLoggedIn);
  },
  methods: {
    /**
     * @desc Build the v-bind props for a sidenav item — external link (`meta.href`)
     *       resolves to `{ href, target, rel }` so Vuetify renders an anchor tag
     *       (and never applies the active-route styling), internal routes resolve
     *       to `{ to }` and keep the default router-link behavior.
     * @param {Object} item - Nav item from the core store (route record).
     * @returns {Object} Props bag to spread onto `<v-list-item>`.
     */
    navItemBind(item) {
      if (item?.meta?.href) {
        return {
          href: item.meta.href,
          target: item.meta.target || '_blank',
          rel: item.meta.rel || 'noopener',
        };
      }
      return { to: item.path };
    },
    async signout() {
      const authStore = useAuthStore();
      const coreStore = useCoreStore();

      await authStore.signout();
      coreStore.refreshNav(authStore.isLoggedIn);

      if (this.$route.path !== '/') this.$router.push('/');
    },
  },
};
</script>

<style>
/* The mobile menu button sits above everything at the top left (7px + 48px high). On a
   narrow screen a top snackbar spans the full width, so it starts below the button, less
   the header height it already clears. Not scoped: snackbars live outside this component.
   749px: widest screen where a snackbar (672px max) can still reach the button.
   Not while a full-screen dialog is open: the button is hidden then (rule below). */
@media (max-width: 749px) {
  body:has(.devkit-nav-mobile):not(:has(.v-dialog--fullscreen.v-overlay--active)) .v-snackbar.v-snackbar--top {
    margin-top: max(8px, calc(63px - var(--v-layout-top, 0px)));
  }
}

/* A full-screen dialog has its title where the menu button is. */
body:has(.v-dialog--fullscreen.v-overlay--active) .devkit-nav-mobile > .v-btn {
  visibility: hidden;
}
</style>

<style scoped>
.devkit-logo-item :deep(.v-list-item__overlay) {
  display: none;
}
</style>
