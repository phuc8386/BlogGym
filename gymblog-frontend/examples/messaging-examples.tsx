/**
 * Ví Dụ Sử Dụng Messaging API
 * File: examples/messaging-examples.tsx
 */

import { useEffect, useState } from 'react'
import { messageService } from '../src/services/messageService'
import { wsService } from '../src/utils/websocketService'
import { useAuth } from '../src/contexts/AuthContext'
import type { Message, Conversation } from '../src/types'

/**
 * Ví dụ 1: Load conversations khi component mount
 */
export function LoadConversationsExample() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        // Lấy 20 conversations, trang 1
        const data = await messageService.getMessages(1, 20)
        setConversations(data)
      } catch (error) {
        console.error('Failed to load conversations:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div>
      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <ul>
          {conversations.map((conv) => (
            <li key={conv.id}>
              {conv.user.name} - {conv.lastMessage?.content}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * Ví dụ 2: Kết nối WebSocket và nhận tin nhắn real-time
 */
export function WebSocketConnectionExample() {
  const { user, token } = useAuth()
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    if (!user || !token) return

    // Kết nối WebSocket
    wsService.connect(user.id, token).then(
      () => console.log('Connected to WebSocket'),
      (error: any) => console.error('Failed to connect:', error),
    )

    // Lắng nghe tin nhắn incoming
    const unsubscribeMessage = wsService.onMessage((message: Message) => {
      console.log('Received message:', message)
      setMessages((prev) => [...prev, message])
    })

    // Lắng nghe trạng thái kết nối
    const unsubscribeConnection = wsService.onConnectionChange((connected: boolean) => {
      console.log('WebSocket connected:', connected)
      setConnected(connected)
    })

    // Cleanup
    return () => {
      unsubscribeMessage()
      unsubscribeConnection()
      wsService.disconnect()
    }
  }, [user, token])

  return (
    <div>
      <p>Status: {connected ? '✅ Connected' : '❌ Disconnected'}</p>
      <p>Messages received: {messages.length}</p>
      <ul>
        {messages.map((msg) => (
          <li key={msg.id}>
            {msg.senderId}: {msg.content}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Ví dụ 3: Gửi tin nhắn qua REST API
 */
export function SendMessageExample() {
  const [recipientId, setRecipientId] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    try {
      setLoading(true)
      const message = await messageService.sendMessage(recipientId, content)
      console.log('Message sent:', message)
      setContent('') // Clear input
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <input
        value={recipientId}
        onChange={(e) => setRecipientId(e.target.value)}
        placeholder="User ID"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Message"
      />
      <button onClick={handleSend} disabled={loading}>
        {loading ? 'Sending...' : 'Send'}
      </button>
    </div>
  )
}

/**
 * Ví dụ 4: Gửi tin nhắn qua WebSocket (real-time)
 */
export function SendMessageWebSocketExample() {
  const { user, token } = useAuth()
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!user || !token) return
    wsService.connect(user.id, token)
    setConnected(wsService.isConnected())
  }, [user, token])

  const handleSend = (recipientId: string, content: string) => {
    if (!connected) {
      console.error('WebSocket not connected')
      return
    }

    // Gửi qua WebSocket
    wsService.sendMessage(recipientId, content)
    console.log('Message sent via WebSocket')
  }

  return (
    <button
      onClick={() => handleSend('user123', 'Hello from WebSocket!')}
      disabled={!connected}
    >
      {connected ? 'Send via WS' : 'Not Connected'}
    </button>
  )
}

/**
 * Ví dụ 5: Load conversation history
 */
export function LoadConversationHistoryExample() {
  const [userId, setUserId] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  const handleLoadHistory = async () => {
    try {
      setLoading(true)
      // Lấy 50 messages, trang 1
      const data = await messageService.getConversation(userId, 1, 50)
      setMessages(data)
    } catch (error) {
      console.error('Failed to load history:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <input
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="Enter User ID"
      />
      <button onClick={handleLoadHistory} disabled={loading || !userId}>
        {loading ? 'Loading...' : 'Load History'}
      </button>
      <div>
        {messages.map((msg) => (
          <div key={msg.id}>
            <strong>{msg.senderId}:</strong> {msg.content}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Ví dụ 6: Complete chat example
 */
export function CompleteChatExample() {
  const { user, token } = useAuth()
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [wsConnected, setWsConnected] = useState(false)

  // Connect WebSocket
  useEffect(() => {
    if (!user || !token) return

    wsService.connect(user.id, token)

    const unsubscribeMessage = wsService.onMessage((message: Message) => {
      setMessages((prev) => [...prev, message])
    })

    const unsubscribeConnection = wsService.onConnectionChange((connected: boolean) => {
      setWsConnected(connected)
    })

    return () => {
      unsubscribeMessage()
      unsubscribeConnection()
      wsService.disconnect()
    }
  }, [user, token])

  // Load conversation history when user selected
  useEffect(() => {
    const loadHistory = async () => {
      if (!selectedUser) return
      try {
        const data = await messageService.getConversation(selectedUser)
        setMessages(data)
      } catch (error) {
        console.error('Failed to load conversation:', error)
      }
    }

    loadHistory()
  }, [selectedUser])

  // Handle send message
  const handleSend = async () => {
    if (!newMessage.trim() || !selectedUser) return

    try {
      // Send via REST API
      const message = await messageService.sendMessage(selectedUser, newMessage)
      setMessages((prev) => [...prev, message])

      // Also send via WebSocket for real-time
      if (wsConnected) {
        wsService.sendMessage(selectedUser, newMessage)
      }

      setNewMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  return (
    <div>
      <div className="status">
        WebSocket: {wsConnected ? '✅ Connected' : '❌ Disconnected'}
      </div>

      <div className="conversation-list">
        {/* List of conversations */}
        {['user1', 'user2', 'user3'].map((userId) => (
          <button
            key={userId}
            onClick={() => setSelectedUser(userId)}
            style={{
              fontWeight: selectedUser === userId ? 'bold' : 'normal',
            }}
          >
            {userId}
          </button>
        ))}
      </div>

      {selectedUser && (
        <div className="chat">
          <div className="messages">
            {messages.map((msg) => (
              <div key={msg.id} className={msg.senderId === user?.id ? 'own' : 'other'}>
                <p>{msg.content}</p>
                <small>{new Date(msg.timestamp).toLocaleTimeString()}</small>
              </div>
            ))}
          </div>

          <div className="input-area">
            <input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type message..."
            />
            <button onClick={handleSend}>Send</button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Ví dụ 7: Error handling
 */
export function ErrorHandlingExample() {
  const handleSendWithErrorHandling = async (userId: string, content: string) => {
    try {
      const message = await messageService.sendMessage(userId, content)
      console.log('✅ Message sent:', message)
    } catch (error) {
      if (error instanceof Error) {
        // Handle different error types
        if (error.message.includes('Failed to fetch')) {
          console.error('❌ Network error - backend not running')
        } else if (error.message.includes('401')) {
          console.error('❌ Unauthorized - token expired, please login again')
        } else if (error.message.includes('404')) {
          console.error('❌ User not found')
        } else {
          console.error('❌ Error:', error.message)
        }
      }
    }
  }

  return <button onClick={() => handleSendWithErrorHandling('user1', 'test')}>Send</button>
}

/**
 * Ví dụ 8: Token management
 */
export function TokenManagementExample() {
  const { user, token, login, logout } = useAuth()

  return (
    <div>
      {user ? (
        <div>
          <p>Logged in as: {user.name}</p>
          <p>Token: {token ? '✅ Available' : '❌ Missing'}</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button
          onClick={() => login('user@example.com', 'password', false)}
        >
          Login
        </button>
      )}
    </div>
  )
}

/**
 * Ví dụ 9: Pagination
 */
export function PaginationExample() {
  const [page, setPage] = useState(1)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [hasMore, setHasMore] = useState(true)

  const loadMore = async () => {
    try {
      const nextPage = page + 1
      const data = await messageService.getMessages(nextPage, 20)
      if (data.length < 20) {
        setHasMore(false)
      }
      setConversations((prev) => [...prev, ...data])
      setPage(nextPage)
    } catch (error) {
      console.error('Failed to load more:', error)
    }
  }

  return (
    <div>
      <ul>
        {conversations.map((conv) => (
          <li key={conv.id}>{conv.user.name}</li>
        ))}
      </ul>
      {hasMore && <button onClick={loadMore}>Load More</button>}
    </div>
  )
}

/**
 * Ví dụ 10: Message read status
 */
export function MessageReadStatusExample() {
  const [messages, setMessages] = useState<Message[]>([])

  const handleMarkAsRead = async (messageId: string) => {
    try {
      await messageService.markAsRead(messageId)
      // Update local state
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, seen: true } : msg,
        ),
      )
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  return (
    <ul>
      {messages.map((msg) => (
        <li
          key={msg.id}
          onClick={() => handleMarkAsRead(msg.id)}
          style={{
            opacity: msg.seen ? 1 : 0.6,
          }}
        >
          {msg.content}
          {msg.seen ? '✅' : '⏳'}
        </li>
      ))}
    </ul>
  )
}
