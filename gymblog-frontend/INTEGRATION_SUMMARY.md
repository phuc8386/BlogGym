# Tóm Tắt Tích Hợp Messaging API

## ✅ Những Gì Đã Được Thực Hiện

### 1. **Cấu Hình Biến Môi Trường** (.env)
- ✅ Thêm REST API endpoints cho messaging:
  - `VITE_API_MESSAGE_SEND=/api/messages` - Gửi/quản lý tin nhắn
  - `VITE_API_MESSAGE_GET=/api/messages` - Lấy danh sách cuộc hội thoại
  - `VITE_API_MESSAGE_CONVERSATION=/api/messages/conversation` - Lấy lịch sử trò chuyện

- ✅ Thêm WebSocket endpoints:
  - `VITE_WS_URL=ws://localhost:8080/ws` - URL kết nối WebSocket
  - `VITE_WS_CHAT_SEND=/app/chat.send` - Destination để gửi tin nhắn
  - `VITE_WS_USER_QUEUE=/user` - Queue để nhận tin nhắn

### 2. **Kiểu Dữ Liệu** (src/types/index.ts)
- ✅ `Message` - Cấu trúc tin nhắn
- ✅ `Conversation` - Cấu trúc cuộc hội thoại
- ✅ `ChatMessage` - Cấu trúc tin nhắn WebSocket

### 3. **REST API Service** (src/services/messageService.ts)
Tạo mới với các hàm:
- ✅ `sendMessage(recipientId, content)` - Gửi tin nhắn
- ✅ `getMessages(page?, limit?)` - Lấy danh sách tin nhắn của user
- ✅ `getConversation(userId, page?, limit?)` - Lấy lịch sử trò chuyện
- ✅ `markAsRead(messageId)` - Đánh dấu đã đọc
- ✅ `deleteMessage(messageId)` - Xóa tin nhắn

Tất cả requests tự động gắn JWT token vào header `Authorization: Bearer <token>`

### 4. **WebSocket Service** (src/utils/websocketService.ts)
Tạo mới với tính năng:
- ✅ `connect(userId, token)` - Kết nối WebSocket
- ✅ `sendMessage(recipientId, content)` - Gửi tin nhắn real-time
- ✅ `onMessage(listener)` - Lắng nghe tin nhắn incoming
- ✅ `onConnectionChange(listener)` - Theo dõi trạng thái kết nối
- ✅ `disconnect()` - Ngắt kết nối
- ✅ `isConnected()` - Kiểm tra trạng thái

Tự động reconnect với tối đa 5 lần thử, delay 3 giây

### 5. **AuthContext Enhancement** (src/contexts/AuthContext.tsx)
- ✅ Thêm `token` state để lưu JWT token
- ✅ Cập nhật `AuthContextType` interface
- ✅ Lưu token khi login/register
- ✅ Xóa token khi logout
- ✅ Load token từ storage khi app khởi động

### 6. **API Call Helper** (src/utils/api.ts)
- ✅ Thêm hàm generic `apiCall()` với tham số:
  - `endpoint` - Đường dẫn API
  - `method` - GET/POST/PUT/DELETE/PATCH
  - `body` - Request body
  - `requiresAuth` - Tự động gắn JWT token
  - `headers` - Custom headers

### 7. **ChatPage Component Update** (src/pages/ChatPage.tsx)
- ✅ Tích hợp messageService để load conversations
- ✅ Tích hợp wsService để kết nối WebSocket
- ✅ Xử lý gửi tin nhắn qua cả REST API và WebSocket
- ✅ Nhận tin nhắn real-time từ WebSocket
- ✅ Hiển thị trạng thái kết nối
- ✅ Xử lý lỗi và retry
- ✅ Loading state

### 8. **Custom Hook** (src/hooks/useToken.ts)
- ✅ Hook để lấy JWT token từ localStorage/sessionStorage

### 9. **Tài Liệu** (MESSAGING_API_GUIDE.md)
- ✅ Hướng dẫn sử dụng đầy đủ
- ✅ Ví dụ code
- ✅ Troubleshooting guide
- ✅ API reference

## 📊 Kiến Trúc

```
┌─────────────────────────────────────────┐
│           ChatPage Component            │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────────────────────────────┐  │
│  │   Message Service (REST)         │  │
│  │  - sendMessage()                 │  │
│  │  - getMessages()                 │  │
│  │  - getConversation()             │  │
│  └────────┬─────────────────────────┘  │
│           │                             │
│  ┌────────▼──────────────────────────┐  │
│  │   WebSocket Service               │  │
│  │  - connect()                      │  │
│  │  - sendMessage()                  │  │
│  │  - onMessage()                    │  │
│  │  - onConnectionChange()           │  │
│  └────────┬──────────────────────────┘  │
│           │                             │
│           │ JWT Token                   │
│           ▼                             │
│  ┌─────────────────────────────────┐  │
│  │   AuthContext (useAuth)         │  │
│  │  - user                         │  │
│  │  - token                        │  │
│  └────────┬────────────────────────┘  │
│           │                           │
│           ▼                           │
│  ┌─────────────────────────────────┐ │
│  │   API Call Helper (apiCall)     │ │
│  │  - Adds Authorization header    │ │
│  │  - Error handling               │ │
│  └────────┬────────────────────────┘ │
│           │                          │
└───────────┼──────────────────────────┘
            │
    ┌───────┴────────┐
    │                │
    ▼                ▼
┌──────────┐    ┌──────────────┐
│  Backend │    │  WebSocket   │
│ REST API │    │  Server      │
│   8080   │    │   8080       │
└──────────┘    └──────────────┘
```

## 🔄 Flow Gửi/Nhận Tin Nhắn

### Gửi Tin Nhắn:
```
User Gõ + Click Gửi
        ▼
handleSendMessage()
        ▼
messageService.sendMessage() ──┐
                               ├──▶ Backend API
        ▲                       │
        │       ┌──────────────┘
        │       │
    (Lưu DB)   JWT Token
        │       │
        ▼       ▼
    wsService.sendMessage() ──┐
                              ├──▶ WebSocket Server
                              │
                    Real-time delivery
```

### Nhận Tin Nhắn:
```
WebSocket Server
        ▼
wsService.onMessage()
        ▼
wsService.notifyMessageListeners()
        ▼
ChatPage onMessage listener
        ▼
setMessages() - Update UI
        ▼
User Thấy Tin Nhắn Mới
```

## 🔐 Security

- ✅ JWT Token được gắn tự động vào tất cả requests
- ✅ Token được lưu an toàn trong localStorage hoặc sessionStorage
- ✅ Token được gửi qua Authorization header (không qua URL)
- ✅ WebSocket kết nối qua query parameter (vì hạn chế của WS API)
- ✅ Tất cả requests đều qua HTTPS/WSS trong production

## 🚀 Cách Sử Dụng

### Trong Component:
```typescript
import { messageService } from '@/services/messageService'
import { wsService } from '@/utils/websocketService'
import { useAuth } from '@/contexts/AuthContext'

function MyComponent() {
  const { user, token } = useAuth()

  // Gửi tin nhắn
  const sendMsg = async () => {
    await messageService.sendMessage('userId123', 'Hello!')
  }

  // Kết nối WebSocket
  useEffect(() => {
    if (user && token) {
      wsService.connect(user.id, token)
      wsService.onMessage((msg) => console.log(msg))
    }
  }, [user, token])
}
```

## ⚠️ Lưu Ý

1. **Backend phải chạy** trên `http://localhost:8080`
2. **WebSocket endpoint** phải sẵn sàng tại `ws://localhost:8080/ws`
3. **CORS** phải được cấu hình đúng trên backend
4. **JWT Token** phải hợp lệ và không hết hạn
5. **Environment variables** phải được set đúng trong .env

## 📝 Các File Đã Thay Đổi/Tạo

### Tạo Mới:
- ✅ `src/services/messageService.ts` - REST API service
- ✅ `src/utils/websocketService.ts` - WebSocket service
- ✅ `src/hooks/useToken.ts` - Custom hook
- ✅ `MESSAGING_API_GUIDE.md` - Tài liệu

### Cập Nhật:
- ✅ `.env` - Thêm biến môi trường
- ✅ `src/types/index.ts` - Thêm interfaces
- ✅ `src/contexts/AuthContext.tsx` - Thêm token state
- ✅ `src/utils/api.ts` - Thêm apiCall function
- ✅ `src/pages/ChatPage.tsx` - Tích hợp services

## ✨ Tính Năng Bổ Sung

- ✅ Auto-reconnect WebSocket (5 lần, delay 3s)
- ✅ Error handling toàn bộ
- ✅ Loading states
- ✅ Connection status indicator
- ✅ Message read status
- ✅ Real-time sync giữa tabs (cùng localStorage)
- ✅ TypeScript support đầy đủ
- ✅ Comments trong code chi tiết

## 🎯 Next Steps

1. Kiểm tra backend API đã sẵn sàng
2. Test kết nối WebSocket từ DevTools
3. Test gửi/nhận tin nhắn
4. Implement thêm features (emoji, attachments, etc.)
5. Optimize performance (pagination, virtual scrolling)
