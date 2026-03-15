# Checklist Setup & Verification

## ✅ Frontend Setup

### 1. Environment Variables
```bash
# Kiểm tra .env có chứa những biến này:
✓ VITE_API_BASE_URL=http://localhost:8080
✓ VITE_API_MESSAGE_SEND=/api/messages
✓ VITE_API_MESSAGE_GET=/api/messages
✓ VITE_API_MESSAGE_CONVERSATION=/api/messages/conversation
✓ VITE_WS_URL=ws://localhost:8080/ws
✓ VITE_WS_CHAT_SEND=/app/chat.send
✓ VITE_WS_USER_QUEUE=/user
```

### 2. Dependencies
```bash
# Kiểm tra package.json có cài đặt:
✓ react
✓ react-dom
✓ typescript
✓ vite (hoặc build tool khác)
```

### 3. File Structure
```bash
# Kiểm tra những file này đã được tạo:
✓ src/services/messageService.ts
✓ src/utils/websocketService.ts
✓ src/hooks/useToken.ts
✓ src/types/index.ts (updated)
✓ src/contexts/AuthContext.tsx (updated)
✓ src/utils/api.ts (updated)
✓ src/pages/ChatPage.tsx (updated)
```

### 4. No TypeScript Errors
```bash
# Chạy lệnh:
npm run type-check
# Hoặc kiểm tra:
✓ Không có lỗi compiler
✓ Không có lỗi import
✓ Type safety bật
```

## 🔧 Backend Setup (Cần Kiểm Tra)

### 1. API Endpoints
```bash
# Backend phải hỗ trợ:
✓ POST /api/messages (gửi tin nhắn)
✓ GET /api/messages (lấy danh sách cuộc hội thoại)
✓ GET /api/messages/conversation/{userId} (lấy lịch sử)
✓ PATCH /api/messages/{id}/read (đánh dấu đã đọc)
✓ DELETE /api/messages/{id} (xóa tin nhắn)

# Tất cả requests phải:
✓ Require JWT token trong Authorization header
✓ Return 401 nếu token invalid/expired
✓ Return 404 nếu resource không tồn tại
```

### 2. WebSocket Support
```bash
# Backend phải hỗ trợ:
✓ WebSocket endpoint: ws://localhost:8080/ws
✓ STOMP protocol (hoặc raw WebSocket)
✓ Subscribe: /user/{userId}/queue/messages
✓ Send: /app/chat.send
✓ Message format: { senderId, recipientId, content, timestamp }

# WebSocket phải:
✓ Yêu cầu JWT token (từ query param hoặc header)
✓ Tự động reconnect nếu client disconnect
✓ Broadcast messages đến recipient
```

### 3. Database Schema
```bash
# Kiểm tra có bảng/collection:
✓ messages (id, senderId, recipientId, content, timestamp, seen)
✓ conversations (userId, participantId, lastMessage)
✓ users (id, name, email, avatar)

# Relationships:
✓ message.senderId -> users.id
✓ message.recipientId -> users.id
✓ conversation.userId -> users.id
```

### 4. CORS Configuration
```bash
# Backend CORS phải cho phép:
✓ Origin: http://localhost:5173 (hoặc port frontend của bạn)
✓ Methods: GET, POST, PUT, DELETE, PATCH
✓ Headers: Content-Type, Authorization
✓ Credentials: true (nếu dùng cookies)
```

### 5. JWT Authentication
```bash
# Backend phải:
✓ Issue JWT token khi login
✓ Validate token trên tất cả protected routes
✓ Return 401 nếu token expired
✓ Support token refresh (optional)

# Token phải chứa:
✓ userId (claim name có thể khác)
✓ email
✓ role
✓ iat, exp
```

## 🚀 Runtime Checks

### 1. Start Frontend
```bash
npm run dev
# Kiểm tra:
✓ Server chạy trên http://localhost:5173
✓ Không có error trong console
✓ Không có warning về import/export
```

### 2. Start Backend
```bash
# Chạy backend service
# Kiểm tra:
✓ API accessible: curl http://localhost:8080/api/auth/me
✓ WebSocket accessible: ws://localhost:8080/ws
✓ Database connected
✓ Logs không có error
```

### 3. Test REST API
```bash
# Gửi request để test:

# 1. Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}'
# Expect: { "user": {...}, "token": "jwt_token" }

# 2. Get conversations
curl -X GET http://localhost:8080/api/messages \
  -H "Authorization: Bearer <token>"
# Expect: [{ "id": "...", "user": {...}, ... }]

# 3. Send message
curl -X POST http://localhost:8080/api/messages \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"recipientId": "user123", "content": "Hello"}'
# Expect: { "id": "...", "senderId": "...", ... }

# 4. Get conversation history
curl -X GET http://localhost:8080/api/messages/conversation/user123 \
  -H "Authorization: Bearer <token>"
# Expect: [{ "id": "...", "content": "...", ... }]
```

### 4. Test WebSocket
```bash
# Sử dụng WebSocket test client (e.g., wscat):
npm install -g wscat

# Connect
wscat -c 'ws://localhost:8080/ws?token=<jwt_token>'

# Send message (format tergantung backend)
{ "destination": "/app/chat.send", "body": {...} }

# Kiểm tra:
✓ Bisa connect
✓ Bisa send message
✓ Bisa receive message
```

### 5. Test Frontend
```bash
# 1. Terbuka di browser: http://localhost:5173
# 2. DevTools Network tab:
#    ✓ Kihat WS connection (filter: WS)
#    ✓ Kihat API calls dalam XHR
# 3. DevTools Console:
#    ✓ Tidak ada error
#    ✓ Lihat WebSocket messages
# 4. Test Chat:
#    ✓ Login
#    ✓ Load conversations
#    ✓ Select conversation
#    ✓ Send message (via REST)
#    ✓ Receive message (via WebSocket)
#    ✓ See real-time updates
```

## 🐛 Common Issues

### Issue 1: "Failed to fetch"
```
Kemungkinan:
- Backend tidak running
- CORS tidak configured
- URL di .env salah

Solution:
- Pastikan backend running: curl http://localhost:8080
- Check CORS headers dalam response
- Verify .env variables
```

### Issue 2: WebSocket connection failed
```
Kemungkinan:
- WebSocket endpoint tidak exist
- Token invalid/expired
- Firewall/proxy blocking

Solution:
- Verify WS URL: wscat -c 'ws://localhost:8080/ws'
- Check token validity
- Check network/firewall
```

### Issue 3: "Cannot read property 'map' of undefined"
```
Kemungkinan:
- API response format berbeda dari expected
- API response undefined/null

Solution:
- Check API response format
- Add error handling
- Console.log(data) untuk debug
```

### Issue 4: Token always expired
```
Kemungkinan:
- Token TTL terlalu pendek
- System clock misaligned
- Token generation issue

Solution:
- Check token expiry: jwt.io
- Sync system clock
- Check backend token generation
```

## 📝 Verification Checklist

### Frontend ✅
- [ ] Environment variables configured
- [ ] All files created
- [ ] No TypeScript errors
- [ ] npm run dev works
- [ ] No console errors
- [ ] AuthContext provides token
- [ ] messageService available
- [ ] wsService available

### Backend ✅
- [ ] All API endpoints implemented
- [ ] JWT authentication working
- [ ] CORS configured
- [ ] Database connected
- [ ] WebSocket endpoint available
- [ ] Can send/receive messages
- [ ] Token validation working

### Integration ✅
- [ ] Can login
- [ ] Can load conversations
- [ ] Can load conversation history
- [ ] Can send message via REST API
- [ ] Can send message via WebSocket
- [ ] Can receive message via WebSocket
- [ ] Real-time updates working
- [ ] Error handling working

### Performance ✅
- [ ] No memory leaks
- [ ] WebSocket auto-reconnect working
- [ ] Messages loading fast
- [ ] UI not freezing
- [ ] No excessive API calls

## 🎯 Success Criteria

✅ Ứng dụng dạy được:
1. User có thể login
2. Chat page load conversations
3. User bisa select conversation
4. User bisa send message (appear immediately)
5. User bisa receive message real-time từ lain
6. Conversation list update when new message
7. WebSocket status indicator shows connected
8. No errors dalam console
9. All features work offline (cached data)
10. Responsive design works pada mobile

## 📞 Support

Nếu ada issue:
1. Check console logs (F12 > Console)
2. Check Network tab (F12 > Network)
3. Enable debug mode
4. Check backend logs
5. Verify environment variables
6. Test REST API directly dengan curl/Postman
7. Test WebSocket dengan wscat/Postman

---

**Last Updated:** 2024
**Version:** 1.0
**Status:** ✅ Ready for Development
