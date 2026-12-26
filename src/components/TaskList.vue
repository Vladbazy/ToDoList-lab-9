<script setup lang="ts">
import { ref } from 'vue'
import type { Task } from '../types/task'
import TaskItem from './TaskItem.vue'

defineProps<{ tasks: Task[] }>()
const emit = defineEmits<{
  toggle: [id: Task['id'], checkbox: HTMLInputElement]
  edit: [opener: HTMLButtonElement, task: Task]
  remove: [id: Task['id']]
}>()
const list = ref<HTMLUListElement | null>(null)

function focusCheckbox(index: number) {
  list.value?.children
    .item(index)
    ?.querySelector<HTMLInputElement>('input[type="checkbox"]')
    ?.focus()
}

defineExpose({ focusCheckbox })
</script>

<template>
  <ul ref="list" class="mt-5 grid list-none gap-3 p-0" role="list">
    <TaskItem
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      @toggle="emit('toggle', task.id, $event)"
      @edit="emit('edit', $event, task)"
      @remove="emit('remove', task.id)"
    />
  </ul>
</template>
