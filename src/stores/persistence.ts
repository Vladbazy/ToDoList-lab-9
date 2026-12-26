import type { Task, TodoState } from '../types/task'
import type { Account, UserState } from '../types/user'

function parse(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return undefined
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    !Object.hasOwn(Object.prototype, value)
  )
}

function isBytes(value: unknown, length: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every(
      (byte: unknown) =>
        typeof byte === 'number' &&
        Number.isInteger(byte) &&
        byte >= 0 &&
        byte <= 255
    )
  )
}

function isAccount(value: unknown): value is Account {
  return (
    isRecord(value) &&
    isId(value.id) &&
    typeof value.email === 'string' &&
    value.email.length > 0 &&
    isBytes(value.salt, 16) &&
    isBytes(value.passwordHash, 32)
  )
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    isId(value.id) &&
    typeof value.title === 'string' &&
    typeof value.done === 'boolean'
  )
}

export function deserializeUser(value: string): UserState {
  const data = parse(value)
  const accounts =
    isRecord(data) && Array.isArray(data.accounts)
      ? data.accounts.filter(isAccount)
      : []
  const currentUserId =
    isRecord(data) && isId(data.currentUserId) ? data.currentUserId : null

  return {
    accounts,
    currentUserId: accounts.some((account) => account.id === currentUserId)
      ? currentUserId
      : null
  }
}

export function deserializeTodo(value: string): TodoState {
  const data = parse(value)
  const tasksByUser: TodoState['tasksByUser'] = {}

  if (isRecord(data) && isRecord(data.tasksByUser)) {
    for (const [id, tasks] of Object.entries(data.tasksByUser)) {
      if (isId(id) && Array.isArray(tasks))
        tasksByUser[id] = tasks.filter(isTask)
    }
  }

  return { tasksByUser }
}
