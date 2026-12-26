export interface Task {
  id: string
  title: string
  done: boolean
}

export interface TodoState {
  tasksByUser: Partial<Record<string, Task[]>>
}
