// Post Service
import { ApiClient, API_POST, getApiUrl } from '../utils/api'
import type { Post } from '../types'

export interface CreatePostRequest {
  content: string
  hashtags?: string[]
  image?: string
  video?: string
}

export interface UpdatePostRequest {
  content?: string
  image?: string
  video?: string
}

export const postService = {
  /**
   * Get all posts (feed)
   */
  async getPosts(): Promise<Post[]> {
    // Use getApiUrl to construct full URL
    return ApiClient.get<Post[]>(getApiUrl('/api/posts'))
  },

  /**
   * Get a single post by ID
   */
  async getPostById(id: string | number): Promise<Post> {
    return ApiClient.get<Post>(getApiUrl(`/api/posts/${id}`))
  },

  /**
   * Create a new post
   */
  async createPost(data: CreatePostRequest): Promise<Post> {
    return ApiClient.post<Post>(getApiUrl('/api/posts'), data)
  },

  /**
   * Like a post
   */
  async likePost(id: string | number): Promise<void> {
    return ApiClient.post<void>(API_POST.like(id))
  },

  /**
   * Update a post
   */
  async updatePost(id: string | number, data: UpdatePostRequest): Promise<Post> {
    return ApiClient.put<Post>(API_POST.update(id), data)
  },

  /**
   * Delete a post
   */
  async deletePost(id: string | number): Promise<void> {
    return ApiClient.delete<void>(API_POST.delete(id))
  },
}

