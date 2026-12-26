import { defineStore } from 'pinia'
import type { Task, TodoState } from '../types/task'
import { deserializeTodo } from './persistence'
import { useUserStore } from './user'

export const useTodoStore = defineStore('todo', {
  state: (): TodoState => ({
    tasksByUser: {}
  }),
  getters: {
    tasksForCurrentUser(state): Task[] {
      const userId = useUserStore().currentUser?.id
      return userId ? (state.tasksByUser[userId] ?? []) : []
    }
  },
  actions: {
    addTask(title: string) {
      const userId = useUserStore().currentUser?.id
      const trimmedTitle = title.trim()
      if (!userId || !trimmedTitle) return

      const tasks = (this.tasksByUser[userId] ??= [])
      tasks.push({ id: crypto.randomUUID(), title: trimmedTitle, done: false })
    },

    renameTask(id: Task['id'], title: string) {
      const task = this.tasksForCurrentUser.find(
        (candidate) => candidate.id === id
      )
      const trimmedTitle = title.trim()
      if (task && trimmedTitle) task.title = trimmedTitle
    },

    setTaskDone(id: Task['id'], done: boolean) {
      const task = this.tasksForCurrentUser.find(
        (candidate) => candidate.id === id
      )
      if (task) task.done = done
    },

    removeTask(id: Task['id']) {
      const tasks = this.tasksForCurrentUser
      const index = tasks.findIndex((task) => task.id === id)
      if (index !== -1) tasks.splice(index, 1)
    }
  },
  persist: {
    key: 'todo-lab7-tasks',
    serializer: { serialize: JSON.stringify, deserialize: deserializeTodo }
  }
})
