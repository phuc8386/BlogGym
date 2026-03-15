// Comment Service
import { ApiClient, API_COMMENT } from '../utils/api'
import type { Comment } from '../types'

export interface CreateCommentRequest {
  postId: string
  content: string
}

export const commentService = {
  /**
   * Get comments for a post
   */
  async getCommentsByPost(postId: string | number): Promise<Comment[]> {
    try {
      const comments = await ApiClient.get<Comment[]>(API_COMMENT.getByPost(postId))
      return Array.isArray(comments) ? comments : []
    } catch (error) {
      console.error('Failed to get comments:', error)
      throw error
    }
  },

  /**
   * Create a new comment
   */
  async createComment(data: CreateCommentRequest): Promise<Comment> {
    // Validate input
    if (!data.postId || !data.content?.trim()) {
      throw new Error('Post ID và nội dung comment là bắt buộc')
    }

    const requestData = {
      postId: data.postId,
      content: data.content.trim(),
    }

    console.log('commentService.createComment - Request data:', requestData)
    console.log('commentService.createComment - API URL:', API_COMMENT.create())

    try {
      const comment = await ApiClient.post<Comment>(API_COMMENT.create(), requestData)
      console.log('commentService.createComment - Response:', comment)
      return comment
    } catch (error: any) {
      console.error('commentService.createComment - Error:', error)
      console.error('commentService.createComment - Error details:', {
        message: error?.message,
        stack: error?.stack,
        requestData,
      })
      throw error
    }
  },

  /**
   * Like a comment
   */
  async likeComment(id: string | number): Promise<void> {
    try {
      await ApiClient.post<void>(API_COMMENT.like(id))
    } catch (error) {
      console.error('Failed to like comment:', error)
      throw error
    }
  },

  /**
   * Delete a comment
   */
  async deleteComment(id: string | number): Promise<void> {
    try {
      await ApiClient.delete<void>(API_COMMENT.delete(id))
    } catch (error) {
      console.error('Failed to delete comment:', error)
      throw error
    }
  },
}

