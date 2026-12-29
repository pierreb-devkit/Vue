<template>
  <v-container fluid>
    <v-row class="pa-2 mt-0">
      <v-col cols="12">
        <v-card color="surface" class="pa-6">
          <div class="d-flex align-center justify-end mb-4">
            <v-btn
              v-if="loaded"
              color="error"
              variant="tonal"
              :class="config.vuetify.theme.rounded"
              class="text-none text-body-medium"
              @click="removeConfirm = true"
            >
              <v-icon icon="fa-solid fa-trash" size="small" class="mr-2"></v-icon>Delete
            </v-btn>
          </div>
          <accountUserProfileComponent v-if="loaded" :user="user" @save="update" @avatar-uploaded="onAvatarUploaded" />
        </v-card>
      </v-col>
    </v-row>
    <coreConfirmDialog
      v-model="removeConfirm"
      title="Delete this user?"
      :message="`Are you sure you want to delete ${userLabel}? This action cannot be undone.`"
      confirm-label="Delete"
      confirm-color="error"
      :loading="removing"
      @confirm="remove"
    />
  </v-container>
</template>

<script>
import { useAdminStore } from '../stores/admin.store';
import { isRecord } from '../../../lib/services/apiUrl';
import accountUserProfileComponent from '../../users/components/user.profile.component.vue';
import coreConfirmDialog from '../../core/components/core.confirmDialog.component.vue';

export default {
  name: 'AdminUserView',
  components: { accountUserProfileComponent, coreConfirmDialog },
  data() {
    return { removeConfirm: false, removing: false };
  },
  computed: {
    /**
     * @desc Resolve the route :id param, or null when missing.
     * @returns {string|null}
     */
    id() {
      return this.$route.params.id || null;
    },
    /**
     * @desc Current admin-store user record.
     * @returns {object|null}
     */
    user() {
      return useAdminStore().user;
    },
    /**
     * @desc True once the user on screen is the one the route names. The form and
     *       the Delete button show only then.
     * @returns {boolean}
     */
    loaded() {
      return isRecord(this.user, this.id);
    },
    /**
     * @desc Name and email of the loaded user, shown in the delete confirmation.
     * @returns {string}
     */
    userLabel() {
      const name = [this.user?.firstName, this.user?.lastName].filter(Boolean).join(' ');
      const email = this.user?.email || '';
      return name && email ? `${name} (${email})` : name || email || 'this user';
    },
  },
  watch: {
    id: {
      immediate: true,
      /**
       * @desc Reload the admin-store user whenever the route :id param changes.
       * @returns {Promise<void>}
       */
      async handler() {
        await this.loadUser();
      },
    },
    user: {
      immediate: true,
      /**
       * @desc Keep the admin layout breadcrumb in sync with the current user record.
       * @param {object|null} u - Updated user record from the store.
       * @returns {void}
       */
      handler(u) { this.publishBreadcrumb(u); },
    },
  },
  /**
   * @desc Clear the admin layout breadcrumb so the layout header reverts to its
   *       default state after leaving the user detail page.
   * @returns {void}
   */
  beforeUnmount() {
    useAdminStore().clearBreadcrumb();
  },
  methods: {
    /**
     * @desc Publish the user's name (or email fallback) as the admin layout's
     *       current breadcrumb. Clears the breadcrumb when `u` is null/blank
     *       so the previous user's title does not persist during navigation
     *       between user detail pages (component instance reuse on route change).
     * @param {object|null} u - The current user record.
     */
    publishBreadcrumb(u) {
      if (!u || (!u.firstName && !u.lastName && !u.email)) {
        useAdminStore().clearBreadcrumb();
        return;
      }
      const title = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
      useAdminStore().setBreadcrumb({ title, titleClass: 'text-capitalize' });
    },
    /**
     * @desc Reset the admin-store user record and re-fetch the targeted user.
     * @returns {Promise<void>}
     */
    async loadUser() {
      const store = useAdminStore();
      store.resetUser();
      if (this.id) {
        await store.getUser({ id: this.id });
      }
    },
    /**
     * @desc Persist a user-profile change via the admin store.
     * @param {object} formData - Form payload from accountUserProfileComponent.
     * @returns {Promise<void>}
     */
    async update(formData) {
      if (!this.loaded) return;
      try {
        await useAdminStore().updateUser({ id: this.id }, formData);
      } catch {
        // The axios interceptor shows the error snackbar.
      }
    },
    /**
     * @desc Refresh the local user record after an avatar upload.
     * @returns {Promise<void>}
     */
    async onAvatarUploaded() {
      if (this.id) await useAdminStore().getUser({ id: this.id });
    },
    /**
     * @desc Confirm-and-execute deletion. Navigates to /admin/users on success
     *       so the list view re-fetches the updated record set.
     * @returns {Promise<void>}
     */
    async remove() {
      if (this.removing || !this.loaded) return;
      this.removing = true;
      try {
        await useAdminStore().deleteUser({ id: this.id });
        this.$router.push('/admin/users');
      } catch {
        // The axios interceptor shows the error snackbar.
      } finally {
        this.removing = false;
      }
    },
  },
};
</script>
