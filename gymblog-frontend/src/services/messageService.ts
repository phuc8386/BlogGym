import type { Message, Conversation } from '../types'
import { apiCall } from '../utils/api'

const API_MESSAGE_SEND = import.meta.env.VITE_API_MESSAGE_SEND
const API_MESSAGE_GET = import.meta.env.VITE_API_MESSAGE_GET
const API_MESSAGE_CONVERSATION = import.meta.env.VITE_API_MESSAGE_CONVERSATION

export const messageService = {
  /**
   * Gửi tin nhắn
   * POST /api/messages
   */
  sendMessage: async (recipientId: string, content: string): Promise<Message> => {
    return apiCall({
      endpoint: API_MESSAGE_SEND,
      method: 'POST',
      body: {
        recipientId,
        content,
      },
      requiresAuth: true,
    })
  },

  /**
   * Lấy danh sách tin nhắn của user hiện tại
   * GET /api/messages
   */
  getMessages: async (page?: number, limit?: number): Promise<Conversation[]> => {
    const params = new URLSearchParams()
    if (page) params.append('page', page.toString())
    if (limit) params.append('limit', limit.toString())

    return apiCall({
      endpoint: `${API_MESSAGE_GET}?${params.toString()}`,
      method: 'GET',
      requiresAuth: true,
    })
  },

  /**
   * Lấy lịch sử cuộc trò chuyện với 1 user
   * GET /api/messages/conversation/{userId}
   */
  getConversation: async (userId: string, page?: number, limit?: number): Promise<Message[]> => {
    const params = new URLSearchParams()
    if (page) params.append('page', page.toString())
    if (limit) params.append('limit', limit.toString())

    return apiCall({
      endpoint: `${API_MESSAGE_CONVERSATION}/${userId}?${params.toString()}`,
      method: 'GET',
      requiresAuth: true,
    })
  },

  /**
   * Đánh dấu tin nhắn đã đọc
   */
  markAsRead: async (messageId: string): Promise<void> => {
    return apiCall({
      endpoint: `${API_MESSAGE_SEND}/${messageId}/read`,
      method: 'PATCH',
      requiresAuth: true,
    })
  },

  /**
   * Xóa tin nhắn
   */
  deleteMessage: async (messageId: string): Promise<void> => {
    return apiCall({
      endpoint: `${API_MESSAGE_SEND}/${messageId}`,
      method: 'DELETE',
      requiresAuth: true,
    })
  },
}
