// Admin Service
import { ApiClient, API_ADMIN } from '../utils/api'
import type { User, Post } from '../types'

export interface AdminStats {
  totalUsers: number
  newUsersToday: number
  totalPosts: number
  newPostsToday: number
  totalVisits: number
  flaggedPosts: number
  activeUsers: number
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  role?: 'user' | 'admin'
  avatar?: string
}

export interface UpdatePostRequest {
  content?: string
  hashtags?: string[]
  image?: string
  video?: string
}

export const adminService = {
  /**
   * Get admin statistics
   */
  async getStats(): Promise<AdminStats> {
    return ApiClient.get<AdminStats>(API_ADMIN.stats())
  },

  /**
   * Get all users
   */
  async getUsers(): Promise<User[]> {
    return ApiClient.get<User[]>(API_ADMIN.users.list())
  },

  /**
   * Update user
   */
  async updateUser(id: string | number, data: UpdateUserRequest): Promise<User> {
    return ApiClient.put<User>(API_ADMIN.users.update(id), data)
  },

  /**
   * Delete user
   */
  async deleteUser(id: string | number): Promise<void> {
    return ApiClient.delete<void>(API_ADMIN.users.delete(id))
  },

  /**
   * Get all posts
   */
  async getPosts(): Promise<Post[]> {
    return ApiClient.get<Post[]>(API_ADMIN.posts.list())
  },

  /**
   * Update post
   */
  async updatePost(id: string | number, data: UpdatePostRequest): Promise<Post> {
    return ApiClient.put<Post>(API_ADMIN.posts.update(id), data)
  },

  /**
   * Delete post
   */
  async deletePost(id: string | number): Promise<void> {
    return ApiClient.delete<void>(API_ADMIN.posts.delete(id))
  },
}

