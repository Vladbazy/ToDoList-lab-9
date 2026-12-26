<script setup lang="ts">
defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [query: string] }>()

function updateQuery(event: Event) {
  if (event.currentTarget instanceof HTMLInputElement) {
    emit('update:modelValue', event.currentTarget.value)
  }
}
</script>

<template>
  <div class="min-w-0 flex-1">
    <label class="field-label" for="task-search">Поиск по названию</label>
    <input
      id="task-search"
      :value="modelValue"
      class="text-field"
      type="search"
      placeholder="Поиск задач"
      @input="updateQuery"
    />
  </div>
</template>
