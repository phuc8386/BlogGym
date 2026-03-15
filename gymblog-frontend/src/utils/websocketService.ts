import type { ChatMessage } from '../types'

const WS_URL = import.meta.env.VITE_WS_URL
const WS_CHAT_SEND = import.meta.env.VITE_WS_CHAT_SEND
const WS_USER_QUEUE = import.meta.env.VITE_WS_USER_QUEUE

type MessageListener = (message: ChatMessage) => void
type ConnectionListener = (connected: boolean) => void

export class WebSocketService {
  private ws: WebSocket | null = null
  private url: string
  private messageListeners: Set<MessageListener> = new Set()
  private connectionListeners: Set<ConnectionListener> = new Set()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 3000
  private subscriptionId: string | null = null
  private stompConnected = false

  constructor() {
    this.url = WS_URL
  }

  /**
   * Kết nối WebSocket
   */
  connect(userId: string, token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Thêm token vào URL
        const wsUrl = `${this.url}?token=${token}`

        this.ws = new WebSocket(wsUrl)

        this.ws.onopen = () => {
          console.log('WebSocket connected')
          this.reconnectAttempts = 0
          this.notifyConnectionListeners(true)

          // Subscribe tới queue tin nhắn của user
          this.subscribe(userId, token)
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('Error parsing WebSocket message:', error)
          }
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error)
          this.notifyConnectionListeners(false)
          reject(error)
        }

        this.ws.onclose = () => {
          console.log('WebSocket disconnected')
          this.stompConnected = false
          this.notifyConnectionListeners(false)
          this.attemptReconnect(userId, token)
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * Gửi tin nhắn qua WebSocket
   */
  sendMessage(recipientId: string, content: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('WebSocket is not connected')
      return
    }

    const message = {
      destination: WS_CHAT_SEND,
      body: JSON.stringify({
        recipientId,
        content,
        timestamp: new Date().toISOString(),
      }),
    }

    this.ws.send(JSON.stringify(message))
  }

  /**
   * Subscribe tới tin nhắn real-time
   */
  private subscribe(userId: string, token: string): void {
    const subscription = {
      id: `sub-${userId}-${Date.now()}`,
      destination: `${WS_USER_QUEUE}/${userId}/queue/messages`,
      headers: {
        authorization: `Bearer ${token}`,
      },
    }

    this.subscriptionId = subscription.id

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(subscription))
      this.stompConnected = true
    }
  }

  /**
   * Unsubscribe khỏi tin nhắn
   */
  unsubscribe(): void {
    if (!this.ws || !this.subscriptionId) return

    const unsubscribe = {
      id: this.subscriptionId,
      command: 'UNSUBSCRIBE',
    }

    this.ws.send(JSON.stringify(unsubscribe))
  }

  /**
   * Xử lý tin nhắn từ server
   */
  private handleMessage(data: any): void {
    if (data.type === 'message' || data.senderId) {
      const chatMessage: ChatMessage = {
        id: data.id || `msg-${Date.now()}`,
        senderId: data.senderId,
        recipientId: data.recipientId,
        content: data.content,
        timestamp: data.timestamp || new Date().toISOString(),
        seen: data.seen || false,
      }
      this.notifyMessageListeners(chatMessage)
    }
  }

  /**
   * Thêm listener cho tin nhắn
   */
  onMessage(listener: MessageListener): () => void {
    this.messageListeners.add(listener)
    return () => {
      this.messageListeners.delete(listener)
    }
  }

  /**
   * Thêm listener cho trạng thái kết nối
   */
  onConnectionChange(listener: ConnectionListener): () => void {
    this.connectionListeners.add(listener)
    return () => {
      this.connectionListeners.delete(listener)
    }
  }

  /**
   * Thông báo tới tất cả message listeners
   */
  private notifyMessageListeners(message: ChatMessage): void {
    this.messageListeners.forEach((listener) => {
      try {
        listener(message)
      } catch (error) {
        console.error('Error in message listener:', error)
      }
    })
  }

  /**
   * Thông báo tới tất cả connection listeners
   */
  private notifyConnectionListeners(connected: boolean): void {
    this.connectionListeners.forEach((listener) => {
      try {
        listener(connected)
      } catch (error) {
        console.error('Error in connection listener:', error)
      }
    })
  }

  /**
   * Thử kết nối lại
   */
  private attemptReconnect(userId: string, token: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(
        `Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`
      )

      setTimeout(() => {
        this.connect(userId, token).catch((error) => {
          console.error('Reconnection failed:', error)
        })
      }, this.reconnectDelay)
    } else {
      console.error('Max reconnection attempts reached')
    }
  }

  /**
   * Disconnect WebSocket
   */
  disconnect(): void {
    this.unsubscribe()
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.stompConnected = false
  }

  /**
   * Kiểm tra xem WebSocket có kết nối không
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN && this.stompConnected
  }
}

// Export singleton instance
export const wsService = new WebSocketService()
