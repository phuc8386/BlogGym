# 📱 Messaging API Integration Guide

Tài liệu này hướng dẫn chi tiết về việc tích hợp Messaging API (REST + WebSocket) vào GymBlog Frontend.

## 🎯 Tính Năng Đã Tích Hợp

- ✅ **REST API** - Gửi, nhận, lấy tin nhắn
- ✅ **WebSocket** - Real-time messaging
- ✅ **JWT Authentication** - Bảo mật tất cả requests
- ✅ **Auto Reconnect** - Tự động kết nối lại WebSocket
- ✅ **Error Handling** - Xử lý lỗi toàn bộ
- ✅ **TypeScript** - Type safety 100%
- ✅ **Caching** - LocalStorage caching cho token

## 📂 File Structure

```
gymblog-frontend/
├── .env                                    # ✅ Environment variables (updated)
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx                # ✅ Updated with token state
│   ├── services/
│   │   ├── messageService.ts              # ✅ NEW - REST API service
│   │   ├── authService.ts
│   │   └── ...
│   ├── utils/
│   │   ├── websocketService.ts            # ✅ NEW - WebSocket service
│   │   ├── api.ts                         # ✅ Updated with apiCall()
│   │   └── ...
│   ├── pages/
│   │   └── ChatPage.tsx                   # ✅ Updated with API integration
│   ├── types/
│   │   └── index.ts                       # ✅ Updated with Message types
│   ├── hooks/
│   │   └── useToken.ts                    # ✅ NEW - Token hook
│   └── ...
├── examples/
│   └── messaging-examples.tsx             # 📚 Code examples
├── MESSAGING_API_GUIDE.md                 # 📖 Detailed API guide
├── INTEGRATION_SUMMARY.md                 # 📋 Integration summary
├── SETUP_CHECKLIST.md                     # ✅ Setup checklist
└── README.md                              # This file
```

## 🚀 Quick Start

### 1. Cài Đặt Ban Đầu

```bash
# Clone/navigate vào project
cd gymblog-frontend

# Cài dependencies
npm install

# Kiểm tra .env có đúng config
cat .env | grep MESSAGE
```

### 2. Chạy Frontend

```bash
npm run dev
# Server chạy tại http://localhost:5173
```

### 3. Chạy Backend

```bash
# Đảm bảo backend running tại http://localhost:8080
# Backend cần hỗ trợ:
#   - REST API: POST/GET /api/messages
#   - WebSocket: ws://localhost:8080/ws
```

### 4. Test Messaging

```typescript
// Trong component:
import { messageService } from '@/services/messageService'
import { wsService } from '@/utils/websocketService'
import { useAuth } from '@/contexts/AuthContext'

function ChatComponent() {
  const { user, token } = useAuth()

  // Send message
  const send = async () => {
    const msg = await messageService.sendMessage('userId123', 'Hello!')
  }

  // Receive real-time
  useEffect(() => {
    if (user && token) {
      wsService.connect(user.id, token)
      wsService.onMessage((msg) => console.log('New:', msg))
    }
  }, [user, token])
}
```

## 📡 API Endpoints

### REST API

| Method | Endpoint | Dùng |
|--------|----------|------|
| POST | `/api/messages` | Gửi tin nhắn |
| GET | `/api/messages` | Lấy danh sách cuộc hội thoại |
| GET | `/api/messages/conversation/{userId}` | Lấy lịch sử cuộc trò chuyện |
| PATCH | `/api/messages/{id}/read` | Đánh dấu tin nhắn đã đọc |
| DELETE | `/api/messages/{id}` | Xóa tin nhắn |

### WebSocket

| Event | Destination | Dùng |
|-------|-------------|------|
| Send | `/app/chat.send` | Gửi tin nhắn real-time |
| Subscribe | `/user/{userId}/queue/messages` | Nhận tin nhắn real-time |

## 🔐 Authentication

Tất cả requests tự động gắn JWT token:

```
Authorization: Bearer <jwt_token>
```

Token được lưu trong:
- `localStorage` - Nếu user chọn "Remember me"
- `sessionStorage` - Nếu user không chọn "Remember me"

## 🔧 Services & Hooks

### messageService

```typescript
// Gửi tin nhắn
await messageService.sendMessage(recipientId, content)

// Lấy conversations
const convs = await messageService.getMessages(page, limit)

// Lấy conversation history
const msgs = await messageService.getConversation(userId, page, limit)

// Đánh dấu đã đọc
await messageService.markAsRead(messageId)

// Xóa tin nhắn
await messageService.deleteMessage(messageId)
```

### wsService

```typescript
// Connect
await wsService.connect(userId, token)

// Send real-time message
wsService.sendMessage(recipientId, content)

// Listen to messages
wsService.onMessage((message) => { ... })

// Listen to connection changes
wsService.onConnectionChange((connected) => { ... })

// Disconnect
wsService.disconnect()

// Check connection status
const isConnected = wsService.isConnected()
```

### useAuth Hook

```typescript
const { user, token, login, logout } = useAuth()

// user: Thông tin user hiện tại
// token: JWT token
// login: Đăng nhập
// logout: Đăng xuất
```

## 📚 Documentation

Đọc thêm chi tiết tại:

1. **[MESSAGING_API_GUIDE.md](./MESSAGING_API_GUIDE.md)**
   - API documentation đầy đủ
   - Kiểu dữ liệu
   - Cách sử dụng từng endpoint
   - Error handling

2. **[INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)**
   - Tóm tắt những thay đổi
   - Kiến trúc hệ thống
   - Flow gửi/nhận tin nhắn
   - Security notes

3. **[SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)**
   - Checklist setup
   - Backend requirements
   - Testing guide
   - Troubleshooting

4. **[examples/messaging-examples.tsx](./examples/messaging-examples.tsx)**
   - 10 ví dụ code sử dụng
   - Complete chat example
   - Error handling patterns

## 🌐 Cấu Hình .env

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:8080

# Message APIs
VITE_API_MESSAGE_SEND=/api/messages
VITE_API_MESSAGE_GET=/api/messages
VITE_API_MESSAGE_CONVERSATION=/api/messages/conversation

# WebSocket APIs
VITE_WS_URL=ws://localhost:8080/ws
VITE_WS_CHAT_SEND=/app/chat.send
VITE_WS_USER_QUEUE=/user
```

## 🧪 Testing

### Manual Testing

1. **Mở DevTools** (F12)
2. **Network Tab** - Filter "WS" để thấy WebSocket
3. **Console** - Xem logs và errors
4. **Test Flow**:
   ```
   1. Login
   2. Vào Chat page
   3. Thấy conversations load
   4. Select conversation
   5. Thấy messages load
   6. Type message + Send
   7. Message appear immediately
   8. Receive message từ orang lain real-time
   ```

### Automated Testing

```bash
# Lint
npm run lint

# Type check
npm run type-check

# Build
npm run build
```

## 🐛 Troubleshooting

### Problem: "Failed to fetch"
```
Solution:
1. Pastikan backend running: curl http://localhost:8080
2. Check CORS configuration
3. Verify .env variables
```

### Problem: WebSocket tidak connect
```
Solution:
1. Check URL: wscat -c 'ws://localhost:8080/ws'
2. Verify token
3. Check firewall/proxy
4. See console logs
```

### Problem: Token always expired
```
Solution:
1. Check token TTL
2. Verify system clock
3. Check token generation on backend
4. Decode token: jwt.io
```

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                  React Component                 │
│            (ChatPage, MessageInput, etc)        │
└────────────────┬──────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
┌──────────────────┐  ┌──────────────────┐
│   Message        │  │   WebSocket      │
│   Service        │  │   Service        │
│  (REST API)      │  │ (Real-time)      │
└────────┬─────────┘  └────────┬─────────┘
         │                     │
         │ JWT Token           │ JWT Token
         │ (Auto-added)        │ (Query param)
         │                     │
    ┌────▼─────────────────────▼────┐
    │      API Call Helper           │
    │     (Error Handling)           │
    └────┬──────────────────────────┘
         │
    ┌────▼─────────────────────┐
    │   AuthContext            │
    │   (Token Management)     │
    └────┬──────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │         HTTP/WebSocket            │
    │   (To Backend at :8080)           │
    └───────────────────────────────────┘
```

## 📊 Data Flow

### Sending Message:
```
User Input
    ↓
handleSendMessage()
    ↓
messageService.sendMessage()
    ↓
apiCall() [REST]
    ↓
Backend API
    ↓
Saved to DB
    ↓
Response (Message)
    ↓
Update UI
    ↓
(Optional) wsService.sendMessage() [Real-time]
```

### Receiving Message:
```
Backend broadcasts via WebSocket
    ↓
wsService receives (subscribed to /user/{id}/queue/messages)
    ↓
wsService.onMessage() listeners called
    ↓
Update local messages state
    ↓
UI re-renders
    ↓
User sees new message immediately
```

## ✅ Checklist Sebelum Production

- [ ] Backend API ready
- [ ] WebSocket endpoint working
- [ ] CORS configured
- [ ] JWT token generation working
- [ ] Database schema ready
- [ ] Environment variables set
- [ ] All tests passing
- [ ] Error handling implemented
- [ ] Logging setup
- [ ] Performance tested
- [ ] Security review done
- [ ] Documentation updated

## 🚨 Important Notes

1. **Token Management**: Token tersimpan di localStorage/sessionStorage dan otomatis digunakan di semua requests
2. **WebSocket Auto-Reconnect**: Jika koneksi terputus, akan retry hingga 5 kali dengan delay 3 detik
3. **Error Handling**: Semua errors di-log ke console dan handled gracefully
4. **Real-time Sync**: WebSocket digunakan untuk real-time, REST API untuk persistence
5. **TypeScript**: Seluruh kode di-type dengan proper interfaces

## 💡 Best Practices

```typescript
// ✅ DO: Use services
import { messageService } from '@/services/messageService'
const msg = await messageService.sendMessage(id, content)

// ❌ DON'T: Make direct API calls
const msg = await fetch('/api/messages', ...)

// ✅ DO: Handle errors
try {
  await messageService.sendMessage(id, content)
} catch (error) {
  console.error('Failed:', error)
  setError(error.message)
}

// ❌ DON'T: Ignore errors
await messageService.sendMessage(id, content)

// ✅ DO: Use hooks for auth
const { user, token } = useAuth()

// ❌ DON'T: Access localStorage directly
const token = localStorage.getItem('token')
```

## 📞 Support

Jika ada pertanyaan atau issue:

1. Baca [MESSAGING_API_GUIDE.md](./MESSAGING_API_GUIDE.md)
2. Cek [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)
3. Lihat [examples/messaging-examples.tsx](./examples/messaging-examples.tsx)
4. Check console logs (F12)
5. Check Network tab untuk API/WS calls
6. Verify backend logs
7. Test API dengan curl/Postman

## 🎉 Summary

Messaging API sudah terintegrasi penuh dengan:
- ✅ REST API untuk CRUD operations
- ✅ WebSocket untuk real-time messaging
- ✅ JWT authentication
- ✅ Error handling
- ✅ TypeScript support
- ✅ Complete documentation
- ✅ Code examples

**Status: ✅ Ready to Use!**

---

**Last Updated:** 2024
**Version:** 1.0.0
**Maintained By:** Development Team
