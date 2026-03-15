// Search Service
import { ApiClient, API_SEARCH } from '../utils/api'
import type { Post, User } from '../types'

export interface SearchHashtag {
  id: string
  postCount: number
  createdAt: number
}

export interface SearchResponse {
  posts: Post[]
  users: User[]
  hashtags: SearchHashtag[]
}

export interface SearchParams {
  query: string
  limit?: number
}

export const searchService = {
  /**
   * Search for posts, users, and hashtags
   */
  async search(params: SearchParams): Promise<SearchResponse> {
    const { query, limit = 10 } = params
    
    if (!query || !query.trim()) {
      return { posts: [], users: [], hashtags: [] }
    }

    try {
      const response = await ApiClient.get<SearchResponse>(
        API_SEARCH.search(query.trim(), limit)
      )
      return response || { posts: [], users: [], hashtags: [] }
    } catch (error) {
      console.error('Failed to search:', error)
      throw error
    }
  },
}