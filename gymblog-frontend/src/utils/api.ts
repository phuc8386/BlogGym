// API Utility - Helper functions for backend API endpoints
// File: src/utils/api.ts

/**
 * Get the base API URL from environment variables
 */
export const getBaseUrl = (): string => {
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
}

/**
 * Construct full API URL from endpoint path
 */
export const getApiUrl = (endpoint: string): string => {
  const baseUrl = getBaseUrl()
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  return `${baseUrl}${cleanEndpoint}`
}

// ==================== Authentication APIs ====================
export const API_AUTH = {
  register: () => getApiUrl(import.meta.env.VITE_API_AUTH_REGISTER || '/api/auth/register'),
  login: () => getApiUrl(import.meta.env.VITE_API_AUTH_LOGIN || '/api/auth/login'),
  me: () => getApiUrl(import.meta.env.VITE_API_AUTH_ME || '/api/auth/me'),
}

// ==================== User APIs ====================
export const API_USER = {
  getById: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_USER_GET || '/api/users'}/${id}`),
  updateProfile: () => 
    getApiUrl(import.meta.env.VITE_API_USER_PROFILE_UPDATE || '/api/users/profile'),
}

// ==================== Search APIs ====================
export const API_SEARCH = {
  search: (query: string, limit: number = 10) => {
    const params = new URLSearchParams({ query, limit: limit.toString() })
    return getApiUrl(`${import.meta.env.VITE_API_SEARCH || '/api/search'}?${params.toString()}`)
  },
}

// ==================== Post APIs ====================
export const API_POST = {
  like: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_POST_LIKE || '/api/posts'}/${id}/like`),
  update: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_POST_UPDATE || '/api/posts'}/${id}`),
  delete: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_POST_DELETE || '/api/posts'}/${id}`),
}

// ==================== Comment APIs ====================
export const API_COMMENT = {
  create: () => 
    getApiUrl(import.meta.env.VITE_API_COMMENT_CREATE || '/api/comments'),
  getByPost: (postId: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_COMMENT_GET_BY_POST || '/api/comments/post'}/${postId}`),
  like: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_COMMENT_LIKE || '/api/comments'}/${id}/like`),
  delete: (id: string | number) => 
    getApiUrl(`${import.meta.env.VITE_API_COMMENT_DELETE || '/api/comments'}/${id}`),
}

// ==================== Admin APIs ====================
export const API_ADMIN = {
  stats: () => 
    getApiUrl(import.meta.env.VITE_API_ADMIN_STATS || '/api/admin/stats'),
  users: {
    list: () => 
      getApiUrl(import.meta.env.VITE_API_ADMIN_USERS || '/api/admin/users'),
    update: (id: string | number) => 
      getApiUrl(`${import.meta.env.VITE_API_ADMIN_USERS_UPDATE || '/api/admin/users'}/${id}`),
    delete: (id: string | number) => 
      getApiUrl(`${import.meta.env.VITE_API_ADMIN_USERS_DELETE || '/api/admin/users'}/${id}`),
  },
  posts: {
    list: () => 
      getApiUrl(import.meta.env.VITE_API_ADMIN_POSTS || '/api/admin/posts'),
    update: (id: string | number) => 
      getApiUrl(`${import.meta.env.VITE_API_ADMIN_POSTS_UPDATE || '/api/admin/posts'}/${id}`),
    delete: (id: string | number) => 
      getApiUrl(`${import.meta.env.VITE_API_ADMIN_POSTS_DELETE || '/api/admin/posts'}/${id}`),
  },
}

/**
 * API Client - Helper functions for making HTTP requests
 */
export class ApiClient {
  private static getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  /**
   * Handle API response and errors
   */
  /**
   * Check if response is HTML (usually means wrong endpoint or redirect)
   */
  private static isHtmlResponse(text: string): boolean {
    return text.trim().startsWith('<!') || text.includes('<html')
  }

  private static async handleResponse<T>(response: Response, url: string): Promise<T> {
    if (!response.ok) {
      let errorMessage = `Request to ${url} failed: ${response.statusText}`
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        // If response is not JSON, use status text
      }
      throw new Error(errorMessage)
    }
    
    // Get response text first to check if it's HTML
    const text = await response.text()
    
    // Check if response is HTML (usually means wrong endpoint)
    if (this.isHtmlResponse(text)) {
      throw new Error(
        `Endpoint không tồn tại hoặc đang redirect. ` +
        `URL: ${url}\n` +
        `Response là HTML thay vì JSON. ` +
        `Vui lòng kiểm tra endpoint trong backend.`
      )
    }
    
    // Handle empty responses
    if (!text || text.trim() === '') {
      // Trả về array rỗng nếu response rỗng
      return [] as T
    }
    
    // Parse JSON
    try {
      return JSON.parse(text) as T
    } catch (error) {
      throw new Error(`Invalid JSON response from ${url}`)
    }
  }

  /**
   * Handle network errors
   */
  private static handleNetworkError(error: any): never {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error(
        `Không thể kết nối đến server. Vui lòng kiểm tra:\n` +
        `1. Backend server đã chạy chưa?\n` +
        `2. URL trong file .env có đúng không? (${getBaseUrl()})\n` +
        `3. CORS đã được cấu hình đúng chưa?`
      )
    }
    throw error
  }

  /**
   * GET request
   */
  static async get<T>(url: string): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      })
      return this.handleResponse<T>(response, url)
    } catch (error) {
      return this.handleNetworkError(error)
    }
  }

  /**
   * POST request
   */
  static async post<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      })
      return this.handleResponse<T>(response, url)
    } catch (error) {
      return this.handleNetworkError(error)
    }
  }

  /**
   * PUT request
   */
  static async put<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      })
      return this.handleResponse<T>(response, url)
    } catch (error) {
      return this.handleNetworkError(error)
    }
  }

  /**
   * DELETE request
   */
  static async delete<T>(url: string): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      })
      return this.handleResponse<T>(response, url)
    } catch (error) {
      return this.handleNetworkError(error)
    }
  }
}

/**
 * Example usage:
 * 
 * // Authentication
 * const registerData = await ApiClient.post(API_AUTH.register(), { name, email, password })
 * const loginData = await ApiClient.post(API_AUTH.login(), { email, password })
 * const userData = await ApiClient.get(API_AUTH.me())
 * 
 * // Users
 * const user = await ApiClient.get(API_USER.getById(123))
 * const updatedProfile = await ApiClient.put(API_USER.updateProfile(), { name, avatar })
 * 
 * // Posts
 * await ApiClient.post(API_POST.like(456))
 * await ApiClient.put(API_POST.update(456), { content: 'Updated content' })
 * await ApiClient.delete(API_POST.delete(456))
 * 
 * // Comments
 * const comment = await ApiClient.post(API_COMMENT.create(), { postId: 456, content: 'Great post!' })
 * const comments = await ApiClient.get(API_COMMENT.getByPost(456))
 * await ApiClient.delete(API_COMMENT.delete(789))
 * 
 * // Admin
 * const stats = await ApiClient.get(API_ADMIN.stats())
 * const users = await ApiClient.get(API_ADMIN.users.list())
 * await ApiClient.put(API_ADMIN.users.update(123), { role: 'admin' })
 * await ApiClient.delete(API_ADMIN.users.delete(123))
 */

/**
 * Generic API call function
 * Used by services for consistent error handling and token management
 */
export interface ApiCallOptions {
  endpoint: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: any
  requiresAuth?: boolean
  headers?: HeadersInit
}

function isHtmlResponse(text: string): boolean {
  return text.trim().startsWith('<!') || text.includes('<html')
}

export async function apiCall<T = any>(options: ApiCallOptions): Promise<T> {
  const {
    endpoint,
    method = 'GET',
    body,
    requiresAuth = false,
    headers: customHeaders = {},
  } = options

  try {
    const url = getApiUrl(endpoint)
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...customHeaders,
    }

    // Add JWT token to headers if authentication is required
    if (requiresAuth) {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    // Use ApiClient's response handling logic
    if (!response.ok) {
      let errorMessage = `Request to ${url} failed: ${response.statusText}`
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        // If response is not JSON, use status text
      }
      throw new Error(errorMessage)
    }

    const text = await response.text()

    // Check if response is HTML (usually means wrong endpoint)
    if (isHtmlResponse(text)) {
      throw new Error(
        `Endpoint không tồn tại hoặc đang redirect. ` +
        `URL: ${url}\n` +
        `Response là HTML thay vì JSON.`
      )
    }

    // Handle empty responses
    if (!text || text.trim() === '') {
      return [] as T
    }

    // Parse JSON
    return JSON.parse(text) as T
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error(
        `Không thể kết nối đến server. Vui lòng kiểm tra:\n` +
        `1. Backend server đã chạy chưa?\n` +
        `2. URL trong file .env có đúng không? (${getBaseUrl()})\n` +
        `3. CORS đã được cấu hình đúng chưa?`
      )
    }
    throw error
  }
}