<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import type { AuthError } from '../types/user'

const props = defineProps<{ registration?: boolean }>()
const route = useRoute()
const router = useRouter()
const user = useUserStore()
const form = ref<HTMLFormElement | null>(null)
const email = ref('')
const password = ref('')
const confirmation = ref('')
const error = ref<AuthError | null>(null)
const submitting = ref(false)

async function submit() {
  if (submitting.value) return
  submitting.value = true
  error.value = null

  try {
    error.value =
      (props.registration
        ? await user.register(email.value, password.value, confirmation.value)
        : await user.login(email.value, password.value)) ?? null

    if (error.value) {
      const { field } = error.value
      await nextTick()
      const input = field ? form.value?.elements.namedItem(field) : null
      if (input instanceof HTMLInputElement) input.focus()
      return
    }

    await router.replace(
      props.registration
        ? { name: 'login', query: { registered: '1' } }
        : { name: 'todo' }
    )
  } catch {
    error.value = {
      message: 'Не удалось выполнить действие. Попробуйте ещё раз.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <h1 class="page-title mb-6">{{ registration ? 'Регистрация' : 'Вход' }}</h1>
  <p
    v-if="!registration && route.query.registered === '1'"
    class="mb-4 text-muted"
    role="status"
  >
    Аккаунт создан. Теперь войдите с вашим email и паролем.
  </p>
  <form
    ref="form"
    class="panel grid max-w-md gap-4"
    novalidate
    @submit.prevent="submit"
  >
    <div>
      <label class="field-label" for="auth-email">Email</label>
      <input
        id="auth-email"
        v-model="email"
        class="text-field"
        name="email"
        type="email"
        autocomplete="username"
        autocapitalize="none"
        required
        :aria-invalid="error?.field === 'email' || undefined"
        :aria-describedby="error?.field === 'email' ? 'auth-error' : undefined"
      />
    </div>
    <div>
      <label class="field-label" for="auth-password">Пароль</label>
      <input
        id="auth-password"
        v-model="password"
        class="text-field"
        name="password"
        type="password"
        :autocomplete="registration ? 'new-password' : 'current-password'"
        required
        :aria-invalid="error?.field === 'password' || undefined"
        :aria-describedby="
          error?.field === 'password' ? 'auth-error' : undefined
        "
      />
    </div>
    <div v-if="registration">
      <label class="field-label" for="auth-confirmation"
        >Подтверждение пароля</label
      >
      <input
        id="auth-confirmation"
        v-model="confirmation"
        class="text-field"
        name="confirmation"
        type="password"
        autocomplete="new-password"
        required
        :aria-invalid="error?.field === 'confirmation' || undefined"
        :aria-describedby="
          error?.field === 'confirmation' ? 'auth-error' : undefined
        "
      />
    </div>
    <p v-if="error" id="auth-error" class="text-error" role="alert">
      {{ error.message }}
    </p>
    <button
      class="button button-primary min-h-[2.875rem] justify-self-start px-3.5 py-2.5"
      type="submit"
      :aria-disabled="submitting || undefined"
    >
      {{ registration ? 'Зарегистрироваться' : 'Войти' }}
    </button>
  </form>
</template>
