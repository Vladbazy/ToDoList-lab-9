export interface Account {
  id: string
  email: string
  salt: number[]
  passwordHash: number[]
}

export interface UserState {
  accounts: Account[]
  currentUserId: Account['id'] | null
}

export interface AuthError {
  field?: 'email' | 'password' | 'confirmation'
  message: string
}
