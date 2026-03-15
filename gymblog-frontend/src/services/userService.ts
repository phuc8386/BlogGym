// User Service
import { ApiClient, API_USER } from '../utils/api'
import type { User } from '../types'

export interface UpdateProfileRequest {
  name?: string
  avatar?: string
  bio?: string
}

export const userService = {
  /**
   * Get user by ID
   */
  async getUserById(id: string | number): Promise<User> {
    return ApiClient.get<User>(API_USER.getById(id))
  },

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    return ApiClient.put<User>(API_USER.updateProfile(), data)
  },
}

