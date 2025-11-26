export interface User {
  id: string
  username: string
  email: string
  name: string
  roleName: string
  gender?: boolean
  saldo?: number
  createdAt?: string
  updatedAt?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  id: string
  username: string
  email: string
  name: string
  roleName: string
}

