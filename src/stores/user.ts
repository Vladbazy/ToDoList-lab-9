import { defineStore } from 'pinia'
import type { Account, AuthError, UserState } from '../types/user'
import { deserializeUser } from './persistence'

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function isEmailValid(email: string) {
  const parts = email.split('@')
  if (parts.length !== 2 || email.length > 254) return false

  const [local, domain] = parts
  if (!local || !domain) return false
  const labels = domain.split('.')
  const localPartValid =
    local.length <= 64 &&
    /^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/.test(local) &&
    !local.startsWith('.') &&
    !local.endsWith('.') &&
    !local.includes('..')
  const domainValid =
    labels.length >= 2 &&
    labels.every((label) =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)
    )

  return localPartValid && domainValid
}

async function derivePassword(
  password: string,
  salt: number[]
): Promise<number[]> {
  const passwordKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: Uint8Array.from(salt),
      iterations: 600_000,
      hash: 'SHA-256'
    },
    passwordKey,
    256
  )
  return Array.from(new Uint8Array(bits))
}

const invalidEmail: AuthError = {
  field: 'email',
  message: 'Введите email в формате name@example.test.'
}
const duplicateEmail: AuthError = {
  field: 'email',
  message: 'Аккаунт с таким email уже зарегистрирован.'
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    accounts: [],
    currentUserId: null
  }),
  getters: {
    currentUser: (state): Account | null =>
      state.accounts.find((account) => account.id === state.currentUserId) ??
      null
  },
  actions: {
    async register(
      emailInput: string,
      password: string,
      confirmation: string
    ): Promise<AuthError | undefined> {
      const email = normalizeEmail(emailInput)
      if (!isEmailValid(email)) return invalidEmail
      if (!password.trim())
        return { field: 'password', message: 'Введите пароль.' }
      if (password !== confirmation) {
        return { field: 'confirmation', message: 'Пароли не совпадают.' }
      }
      if (this.accounts.some((account) => account.email === email))
        return duplicateEmail

      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      const passwordHash = await derivePassword(password, salt)
      if (this.accounts.some((account) => account.email === email))
        return duplicateEmail

      this.accounts.push({ id: crypto.randomUUID(), email, salt, passwordHash })
      return undefined
    },

    async login(
      emailInput: string,
      password: string
    ): Promise<AuthError | undefined> {
      const email = normalizeEmail(emailInput)
      if (!isEmailValid(email)) return invalidEmail
      if (!password.trim())
        return { field: 'password', message: 'Введите пароль.' }

      const account = this.accounts.find(
        (candidate) => candidate.email === email
      )
      if (account) {
        const hash = await derivePassword(password, account.salt)
        if (hash.every((byte, index) => byte === account.passwordHash[index])) {
          this.currentUserId = account.id
          return
        }
      }

      return { field: 'password', message: 'Неверный email или пароль.' }
    },

    logout() {
      this.currentUserId = null
    }
  },
  persist: {
    key: 'todo-lab7-user',
    serializer: { serialize: JSON.stringify, deserialize: deserializeUser }
  }
})
