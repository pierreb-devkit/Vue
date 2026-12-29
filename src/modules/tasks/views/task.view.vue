<template>
  <v-container fluid>
    <!-- Header -->
    <PageHeader icon="fa-solid fa-check" :title="task.title || 'New Task'" title-class="text-capitalize">
      <template #actions>
        <v-btn v-if="loaded" color="error" variant="tonal" :class="config.vuetify.theme.rounded" class="text-none text-body-medium mr-2" @click="remove">
          <v-icon icon="fa-solid fa-trash" size="small" class="mr-2"></v-icon>
          Delete
        </v-btn>
        <v-btn v-if="loaded" :disabled="!save" color="primary" variant="flat" :class="config.vuetify.theme.rounded" class="text-none text-body-medium" @click="update()">
          <v-icon icon="fa-solid fa-save" size="small" class="mr-2"></v-icon>
          Save
        </v-btn>
      </template>
    </PageHeader>
    <!-- Form -->
    <v-row class="pa-2 mt-0">
      <v-col cols="12" sm="12" md="6" lg="8" xl="9">
        <v-card class="pa-6" color="surface">
          <v-form ref="form" v-model="valid">
            <v-row>
              <v-col cols="12">
                <v-text-field v-model="title" :rules="[rules.required]" label="Title" required></v-text-field>
                <v-text-field v-model="description" :rules="[rules.required]" label="Description" required></v-text-field>
              </v-col>
            </v-row>
            <v-row v-if="!id && !task.id">
              <v-btn :disabled="!valid" color="success" class="mr-4" @click="create">Validate</v-btn>
            </v-row>
          </v-form>
        </v-card>
      </v-col>
      <taskComponent :item="{ title, description }"></taskComponent>
    </v-row>
  </v-container>
</template>

<script>
/**
 * Module dependencies.
 */
import { useTheme } from 'vuetify';
import { required } from '../../../lib/helpers/rules';
import { isRecord } from '../../../lib/services/apiUrl';
import { useTasksStore } from '../stores/tasks.store';
import taskComponent from '../components/task.component.vue';
import PageHeader from '../../core/components/core.pageHeader.component.vue';

/**
 * Component definition.
 */
export default {
  components: {
    taskComponent,
    PageHeader,
  },
  data() {
    const theme = useTheme();
    return {
      theme,
      // vue
      save: null,
      // Description
      valid: false,
      rules: {
        required: required(),
      },
      // request
      loading: false,
    };
  },
  computed: {
    /**
     * @desc The task id the route names, or null on the create page.
     * @returns {string|null}
     */
    id() {
      return this.$route.params.id || null;
    },
    themeName() {
      return this.theme.name;
    },
    task() {
      const tasksStore = useTasksStore();
      return tasksStore.task;
    },
    /**
     * @desc True once the task on screen is the one the route names. Save and
     *       Delete show only then.
     * @returns {boolean}
     */
    loaded() {
      return isRecord(this.task, this.id);
    },
    result() {
      const tasksStore = useTasksStore();
      return tasksStore.result;
    },
    title: {
      get() {
        return this.task.title;
      },
      set(title) {
        const tasksStore = useTasksStore();
        tasksStore.task.title = title;
        this.save = true;
      },
    },
    description: {
      get() {
        return this.task.description;
      },
      set(description) {
        const tasksStore = useTasksStore();
        tasksStore.task.description = description;
        this.save = true;
      },
    },
  },
  watch: {
    /**
     * @desc Load the new task when the route id changes (component instance reuse).
     * @returns {Promise<void>}
     */
    async id() {
      await this.loadTask();
    },
  },
  /**
   * @desc Load the task on first display.
   * @returns {Promise<void>}
   */
  async created() {
    await this.loadTask();
  },
  methods: {
    /**
     * @desc Reset the task and fetch the one the route names, if any.
     * @returns {Promise<void>}
     */
    async loadTask() {
      const tasksStore = useTasksStore();
      tasksStore.resetTask();
      this.save = null;
      if (!this.id) return;
      try {
        await tasksStore.getTask({ id: this.id });
        this.save = false;
      } catch {
        // The axios interceptor shows the error snackbar.
      }
    },
    async create() {
      const form = await this.$refs.form.validate();
      if (form.valid) {
        const tasksStore = useTasksStore();
        try {
          await tasksStore.createTask(this.task);
          this.save = false;
          this.$router.push('/tasks');
        } catch {
          // The axios interceptor shows the error snackbar.
        }
      }
    },
    async update() {
      if (!this.loaded) return;
      const form = await this.$refs.form.validate();
      if (form.valid) {
        const tasksStore = useTasksStore();
        try {
          await tasksStore.updateTask({ id: this.id });
          this.save = false;
          this.$router.push('/tasks');
        } catch {
          // The axios interceptor shows the error snackbar.
        }
      }
    },
    async remove() {
      if (!this.loaded) return;
      const form = await this.$refs.form.validate();
      if (form.valid) {
        const tasksStore = useTasksStore();
        try {
          await tasksStore.deleteTask({ id: this.id });
          this.$router.push('/tasks');
        } catch {
          // The axios interceptor shows the error snackbar.
        }
      }
    },
  },
};
</script>
