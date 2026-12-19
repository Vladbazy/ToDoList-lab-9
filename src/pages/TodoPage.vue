<script setup>
import { computed, nextTick, ref } from 'vue';
import TaskDialog from '../components/TaskDialog.vue';
import TaskList from '../components/TaskList.vue';
import TaskSearch from '../components/TaskSearch.vue';
import { useTodoStore } from '../stores/todo.js';
import { useUserStore } from '../stores/user.js';

const todo = useTodoStore();
const user = useUserStore();
const search = ref('');
const dialog = ref(null);
const addButton = ref(null);
const taskList = ref(null);
let dialogOpener;

const query = computed(() => search.value.trim().toLocaleLowerCase('ru'));
const visibleTasks = computed(() => todo.tasksForCurrentUser
  .filter(task => task.title.toLocaleLowerCase('ru').includes(query.value))
  .sort((first, second) => Number(first.done) - Number(second.done)));

function openDialog(opener, task) {
  dialogOpener = opener;
  dialog.value = { id: task?.id ?? null, title: task?.title ?? '' };
}

async function closeDialog() {
  const opener = dialogOpener;
  dialog.value = null;
  dialogOpener = null;
  await nextTick();
  (opener?.isConnected ? opener : addButton.value)?.focus();
}

function saveTask(title) {
  if (dialog.value.id === null) {
    todo.addTask(title);
  } else {
    todo.renameTask(dialog.value.id, title);
  }
}

async function toggleTask(id, checkbox) {
  todo.setTaskDone(id, checkbox.checked);
  await nextTick();
  checkbox.focus();
}

async function removeTask(id) {
  const index = visibleTasks.value.findIndex(task => task.id === id);
  todo.removeTask(id);
  await nextTick();

  const neighborIndex = Math.min(index, visibleTasks.value.length - 1);
  if (neighborIndex >= 0) {
    taskList.value.focusCheckbox(neighborIndex);
  } else {
    addButton.value.focus();
  }
}
</script>

<template>
  <header class="mb-6">
    <h1 class="page-title mb-1">Список задач</h1>
    <p class="text-sm text-muted [overflow-wrap:anywhere]">{{ user.currentUser?.email }}</p>
  </header>

  <div class="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-end">
    <TaskSearch v-model="search" />
    <button
      ref="addButton"
      class="button button-primary min-h-[2.875rem] px-3.5 py-2.5 text-[.9375rem]"
      type="button"
      @click="openDialog($event.currentTarget)"
    >
      Добавить задачу
    </button>
  </div>

  <div role="status">
    <p v-if="!visibleTasks.length" class="mt-5 text-muted">
      {{ query ? 'Задачи не найдены.' : 'Задач пока нет.' }}
    </p>
  </div>
  <TaskList
    v-if="visibleTasks.length"
    ref="taskList"
    :tasks="visibleTasks"
    @toggle="toggleTask"
    @edit="openDialog"
    @remove="removeTask"
  />

  <TaskDialog
    v-if="dialog"
    :initial-title="dialog.title"
    :editing="dialog.id !== null"
    @save="saveTask"
    @close="closeDialog"
  />
</template>
