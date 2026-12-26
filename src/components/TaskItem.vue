<script setup lang="ts">
import { useId } from 'vue'
import type { Task } from '../types/task'

defineProps<{ task: Task }>()
const emit = defineEmits<{
  toggle: [checkbox: HTMLInputElement]
  edit: [opener: HTMLButtonElement]
  remove: []
}>()
const checkboxId = useId()

function toggle(event: Event) {
  if (event.currentTarget instanceof HTMLInputElement)
    emit('toggle', event.currentTarget)
}

function edit(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLButtonElement)
    emit('edit', event.currentTarget)
}
</script>

<template>
  <li
    class="grid items-center gap-3 rounded-lg border border-line bg-surface p-3 min-[480px]:grid-cols-[minmax(0,1fr)_auto] min-[480px]:px-4"
  >
    <div class="flex items-center gap-3">
      <input
        :id="checkboxId"
        :checked="task.done"
        class="task-toggle m-0 size-5 flex-none cursor-pointer accent-accent"
        type="checkbox"
        @change="toggle"
      />
      <label
        :for="checkboxId"
        :data-done="task.done"
        class="[overflow-wrap:anywhere] data-[done=true]:text-muted data-[done=true]:line-through"
        >{{ task.title }}</label
      >
    </div>
    <div class="flex flex-wrap items-center gap-2 ps-8 min-[480px]:ps-0">
      <button
        class="button button-secondary min-h-8 px-2.5 py-1 text-sm"
        type="button"
        :aria-label="`Редактировать «${task.title}»`"
        @click="edit"
      >
        Редактировать
      </button>
      <button
        class="button button-secondary min-h-8 px-2.5 py-1 text-sm"
        type="button"
        :aria-label="`Удалить «${task.title}»`"
        @click="emit('remove')"
      >
        Удалить
      </button>
    </div>
  </li>
</template>
