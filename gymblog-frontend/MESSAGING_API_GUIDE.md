# Hướng Dẫn Sử Dụng Messaging API

## 📋 Tổng Quan

Các API nhắn tin đã được tích hợp đầy đủ vào ứng dụng với hỗ trợ:
- **REST APIs** cho gửi/nhận tin nhắn
- **WebSocket** cho real-time messaging
- **JWT Authentication** cho tất cả requests

## 🔧 Cấu Hình

### Biến Môi Trường (.env)

```env
# Message APIs
VITE_API_MESSAGE_SEND=/api/messages
VITE_API_MESSAGE_GET=/api/messages
VITE_API_MESSAGE_CONVERSATION=/api/messages/conversation

# WebSocket APIs
VITE_WS_URL=ws://localhost:8080/ws
VITE_WS_CHAT_SEND=/app/chat.send
VITE_WS_USER_QUEUE=/user
```

## 📡 REST API Endpoints

### 1. Gửi Tin Nhắn
```typescript
POST /api/messages
Body: {
  recipientId: string,
  content: string
}
Headers: Authorization: Bearer <JWT_TOKEN>
```

**Sử dụng:**
```typescript
import { messageService } from '@/services/messageService'

const message = await messageService.sendMessage('userId123', 'Nội dung tin nhắn')
```

### 2. Lấy Danh Sách Tin Nhắn
```typescript
GET /api/messages?page=1&limit=20
Headers: Authorization: Bearer <JWT_TOKEN>
```

**Sử dụng:**
```typescript
const conversations = await messageService.getMessages(1, 20)
```

### 3. Lấy Lịch Sử Cuộc Trò Chuyện
```typescript
GET /api/messages/conversation/{userId}?page=1&limit=50
Headers: Authorization: Bearer <JWT_TOKEN>
```

**Sử dụng:**
```typescript
const messages = await messageService.getConversation('userId123', 1, 50)
```

## 🔌 WebSocket API

### Kết Nối WebSocket

**URL:** `ws://localhost:8080/ws?token=<JWT_TOKEN>`

**Sử dụng:**
```typescript
import { wsService } from '@/utils/websocketService'

// Kết nối
await wsService.connect(userId, token)

// Kiểm tra trạng thái kết nối
if (wsService.isConnected()) {
  console.log('WebSocket đang kết nối')
}

// Disconnect
wsService.disconnect()
```

### Gửi Tin Nhắn Real-time

**Destination:** `/app/chat.send`

**Message Format:**
```json
{
  "destination": "/app/chat.send",
  "body": {
    "recipientId": "string",
    "content": "string",
    "timestamp": "ISO-8601 timestamp"
  }
}
```

**Sử dụng:**
```typescript
wsService.sendMessage('recipientUserId', 'Nội dung tin nhắn')
```

### Nhận Tin Nhắn Real-time

**Subscribe:** `/user/{userId}/queue/messages`

**Sử dụng:**
```typescript
// Lắng nghe tin nhắn
const unsubscribe = wsService.onMessage((message) => {
  console.log('Tin nhắn mới:', message)
  // Handle message
})

// Dừng lắng nghe
unsubscribe()
```

### Lắng Nghe Trạng Thái Kết Nối

```typescript
// Lắng nghe sự thay đổi trạng thái kết nối
const unsubscribe = wsService.onConnectionChange((connected) => {
  console.log('WebSocket connected:', connected)
})

// Dừng lắng nghe
unsubscribe()
```

## 💾 Dịch Vụ Tin Nhắn (Message Service)

### Tệp: `src/services/messageService.ts`

```typescript
// Gửi tin nhắn
sendMessage(recipientId: string, content: string): Promise<Message>

// Lấy danh sách tin nhắn
getMessages(page?: number, limit?: number): Promise<Conversation[]>

// Lấy lịch sử cuộc trò chuyện
getConversation(userId: string, page?: number, limit?: number): Promise<Message[]>

// Đánh dấu tin nhắn đã đọc
markAsRead(messageId: string): Promise<void>

// Xóa tin nhắn
deleteMessage(messageId: string): Promise<void>
```

## 🌐 WebSocket Service

### Tệp: `src/utils/websocketService.ts`

```typescript
// Kết nối
connect(userId: string, token: string): Promise<void>

// Gửi tin nhắn
sendMessage(recipientId: string, content: string): void

// Subscribe tin nhắn
onMessage(listener: MessageListener): () => void

// Listen trạng thái kết nối
onConnectionChange(listener: ConnectionListener): () => void

// Disconnect
disconnect(): void

// Kiểm tra trạng thái kết nối
isConnected(): boolean
```

## 📱 Sử Dụng Trong Component

### ChatPage Component

```typescript
import { messageService } from '@/services/messageService'
import { wsService } from '@/utils/websocketService'
import { useAuth } from '@/contexts/AuthContext'

export function ChatPage() {
  const { user, token } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])

  // Load conversations on mount
  useEffect(() => {
    const loadConversations = async () => {
      const data = await messageService.getMessages()
      setConversations(data)
    }
    if (user && token) {
      loadConversations()
    }
  }, [user, token])

  // Connect WebSocket
  useEffect(() => {
    if (!user || !token) return

    const connectWS = async () => {
      await wsService.connect(user.id, token)
      
      // Listen for incoming messages
      const unsubscribe = wsService.onMessage((message) => {
        setMessages(prev => [...prev, message])
      })

      return () => {
        unsubscribe()
        wsService.disconnect()
      }
    }

    connectWS()
  }, [user, token])

  // Handle send message
  const handleSendMessage = async (recipientId: string, content: string) => {
    try {
      // Send via API
      const message = await messageService.sendMessage(recipientId, content)
      setMessages(prev => [...prev, message])

      // Also send via WebSocket for real-time delivery
      if (wsService.isConnected()) {
        wsService.sendMessage(recipientId, content)
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  return (
    // Component JSX
  )
}
```

## 🔐 Xác Thực (JWT Token)

Tất cả các request cần JWT token trong header:

```
Authorization: Bearer <JWT_TOKEN>
```

**Cách sử dụng token:**
```typescript
import { useAuth } from '@/contexts/AuthContext'

const { token } = useAuth()

// Hoặc lấy từ storage
const token = localStorage.getItem('token') || sessionStorage.getItem('token')
```

## ⚠️ Xử Lý Lỗi

```typescript
try {
  const messages = await messageService.getConversation(userId)
} catch (error) {
  if (error instanceof Error) {
    console.error('Error:', error.message)
    // Handle error:
    // - Kết nối server thất bại
    // - Token hết hạn
    // - Endpoint không tồn tại
  }
}
```

## 📝 Kiểu Dữ Liệu

### Message
```typescript
interface Message {
  id: string
  conversationId?: string
  senderId: string
  recipientId: string
  content: string
  timestamp: string
  seen: boolean
  reactions?: string[]
}
```

### Conversation
```typescript
interface Conversation {
  id: string
  userId: string
  user: User
  lastMessage?: Message
  unreadCount: number
  lastMessageTime?: string
}
```

### ChatMessage (WebSocket)
```typescript
interface ChatMessage {
  id: string
  senderId: string
  recipientId: string
  content: string
  timestamp: string
  seen: boolean
}
```

## 🚀 Chạy Ứng Dụng

1. **Đảm bảo Backend chạy:**
   ```bash
   # Backend phải lắng nghe tại http://localhost:8080
   # WebSocket phải khả dụng tại ws://localhost:8080/ws
   ```

2. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

3. **Chạy frontend:**
   ```bash
   npm run dev
   ```

4. **Kiểm tra kết nối:**
   - Mở DevTools (F12)
   - Vào tab Network và lọc WS (WebSocket)
   - Bạn sẽ thấy kết nối WebSocket được thiết lập

## 🐛 Troubleshooting

### WebSocket không kết nối
- Kiểm tra URL trong .env: `VITE_WS_URL=ws://localhost:8080/ws`
- Kiểm tra backend có chạy không
- Kiểm tra CORS settings trên backend

### Tin nhắn không được nhận
- Kiểm tra token hợp lệ
- Kiểm tra WebSocket đã kết nối
- Kiểm tra logs console cho lỗi

### Token hết hạn
- Token sẽ được lưu trong localStorage hoặc sessionStorage
- Nếu hết hạn, user cần đăng nhập lại
- Backend sẽ return 401 Unauthorized

## 📚 Tài Liệu Tham Khảo

- [REST API Documentation](./API.md)
- [WebSocket Protocol](https://www.rfc-editor.org/rfc/rfc6455)
- [STOMP Protocol (nếu backend dùng)](https://stomp.github.io/stomp-specification-1.2.html)
