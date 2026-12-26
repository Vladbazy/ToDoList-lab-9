<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useUserStore } from './stores/user'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const main = ref<HTMLElement | null>(null)
const dark = ref(false)

try {
  dark.value = localStorage.getItem('todo-theme') === 'dark'
} catch {
  // The light theme is available when browser storage is disabled.
}

watch(
  dark,
  (enabled) => {
    document.documentElement.dataset.theme = enabled ? 'dark' : 'light'
  },
  { immediate: true }
)

function toggleTheme() {
  dark.value = !dark.value
  try {
    localStorage.setItem('todo-theme', dark.value ? 'dark' : 'light')
  } catch {
    // The current page can still switch themes.
  }
}

watch(
  () => route.name,
  async () => {
    await nextTick()
    main.value?.focus()
  }
)

function logout() {
  user.logout()
  router.replace({ name: 'login' })
}
</script>

<template>
  <header class="border-b border-line bg-surface">
    <div
      class="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3 min-[480px]:px-6"
    >
      <nav
        aria-label="Основная навигация"
        class="flex flex-wrap items-center gap-2"
      >
        <RouterLink
          v-if="user.currentUser"
          class="nav-link"
          :to="{ name: 'todo' }"
          >Задачи</RouterLink
        >
        <template v-else>
          <RouterLink class="nav-link" :to="{ name: 'login' }">Вход</RouterLink>
          <RouterLink class="nav-link" :to="{ name: 'register' }"
            >Регистрация</RouterLink
          >
        </template>
        <RouterLink class="nav-link" :to="{ name: 'about' }"
          >О приложении</RouterLink
        >
      </nav>
      <div class="flex min-w-0 flex-wrap items-center gap-2">
        <button
          class="button button-secondary min-h-10 px-2.5 py-1 text-sm"
          type="button"
          :aria-pressed="dark"
          @click="toggleTheme"
        >
          Тёмная тема
        </button>
        <button
          v-if="user.currentUser"
          class="button button-secondary min-h-10 px-2.5 py-1 text-sm"
          type="button"
          @click="logout"
        >
          Выйти
        </button>
      </div>
    </div>
  </header>
  <main
    ref="main"
    class="mx-auto max-w-3xl px-4 py-8 min-[480px]:px-6 min-[480px]:py-12"
    tabindex="-1"
  >
    <RouterView />
  </main>
</template>
