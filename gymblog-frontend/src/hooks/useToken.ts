/**
 * Hook để lấy token JWT từ AuthContext
 * Sử dụng để kết nối WebSocket và gửi requests API cần authentication
 */
export function useToken(): string | null {
  const localStorage_token = localStorage.getItem('token') || sessionStorage.getItem('token')
  return localStorage_token
}
