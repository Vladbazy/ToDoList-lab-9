import { defineStore } from 'pinia';
import { useUserStore } from './user.js';

export const useTodoStore = defineStore('todo', {
  state: () => ({
    tasksByUser: {},
  }),
  getters: {
    tasksForCurrentUser(state) {
      const userId = useUserStore().currentUser?.id;
      return userId ? state.tasksByUser[userId] ?? [] : [];
    },
  },
  actions: {
    addTask(title) {
      const userId = useUserStore().currentUser?.id;
      const trimmedTitle = title.trim();
      if (!userId || !trimmedTitle) return;

      const tasks = this.tasksByUser[userId] ??= [];
      tasks.push({ id: crypto.randomUUID(), title: trimmedTitle, done: false });
    },

    renameTask(id, title) {
      const task = this.tasksForCurrentUser.find(candidate => candidate.id === id);
      const trimmedTitle = title.trim();
      if (task && trimmedTitle) task.title = trimmedTitle;
    },

    setTaskDone(id, done) {
      const task = this.tasksForCurrentUser.find(candidate => candidate.id === id);
      if (task) task.done = done;
    },

    removeTask(id) {
      const tasks = this.tasksForCurrentUser;
      const index = tasks.findIndex(task => task.id === id);
      if (index !== -1) tasks.splice(index, 1);
    },
  },
  persist: { key: 'todo-lab7-tasks' },
});
