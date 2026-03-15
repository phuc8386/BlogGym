// Authentication Service
import { ApiClient, API_AUTH } from '../utils/api'
import type { User } from '../types'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

export const authService = {
  /**
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    return ApiClient.post<AuthResponse>(API_AUTH.register(), data)
  },

  /**
   * Login user
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    return ApiClient.post<AuthResponse>(API_AUTH.login(), data)
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
    return ApiClient.get<User>(API_AUTH.me())
  },
}

