# Hướng Dẫn Test Chức Năng Tìm Kiếm và Nhắn Tin

## Mục Lục
1. [Test Chức Năng Tìm Kiếm](#test-chức-năng-tìm-kiếm)
2. [Test Chức Năng Nhắn Tin](#test-chức-năng-nhắn-tin)
3. [Test WebSocket Real-time Messaging](#test-websocket-real-time-messaging)

---

## Test Chức Năng Tìm Kiếm

### API Endpoint
```
GET /api/search?query={keyword}&type={POST|USER|HASHTAG}&limit={number}
```

### Tham số:
- `query` (required): Từ khóa tìm kiếm
- `type` (optional): Loại tìm kiếm - `POST`, `USER`, hoặc `HASHTAG`
- `limit` (optional, default: 20): Số lượng kết quả tối đa

### Bước 1: Đăng nhập để lấy JWT Token

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "rememberMe": false
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "user": { ... }
}
```

Lưu token để sử dụng trong các request tiếp theo.

---

### Bước 2: Test Tìm Kiếm Tất Cả (All Types)

```http
GET http://localhost:8080/api/search?query=gym&limit=10
Authorization: Bearer {your_token}
```

**Response:**
```json
{
  "posts": [
    {
      "id": "post-id-1",
      "content": "Gym workout today!",
      "author": { ... },
      "createdAt": 1234567890
    }
  ],
  "users": [
    {
      "id": "user-id-1",
      "name": "Gym Enthusiast",
      "email": "gym@example.com",
      "avatar": "..."
    }
  ],
  "hashtags": [
    {
      "id": "#gym",
      "postCount": 15
    }
  ]
}
```

---

### Bước 3: Test Tìm Kiếm Bài Viết (POST)

```http
GET http://localhost:8080/api/search?query=workout&type=POST&limit=5
Authorization: Bearer {your_token}
```

**Response:**
```json
{
  "posts": [
    {
      "id": "post-id-1",
      "content": "Great workout session today!",
      "author": {
        "id": "user-id",
        "name": "User Name",
        "avatar": "..."
      },
      "hashtags": ["#workout", "#fitness"],
      "likesCount": 10,
      "commentsCount": 5,
      "createdAt": 1234567890
    }
  ],
  "users": [],
  "hashtags": []
}
```

---

### Bước 4: Test Tìm Kiếm Người Dùng (USER)

```http
GET http://localhost:8080/api/search?query=john&type=USER&limit=10
Authorization: Bearer {your_token}
```

**Response:**
```json
{
  "posts": [],
  "users": [
    {
      "id": "user-id-1",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": "https://...",
      "bio": "Fitness enthusiast",
      "followersCount": 100,
      "followingCount": 50,
      "postsCount": 25
    }
  ],
  "hashtags": []
}
```

---

### Bước 5: Test Tìm Kiếm Hashtag

```http
GET http://localhost:8080/api/search?query=#fitness&type=HASHTAG&limit=5
Authorization: Bearer {your_token}
```

**Response:**
```json
{
  "posts": [],
  "users": [],
  "hashtags": [
    {
      "id": "#fitness",
      "postCount": 42,
      "createdAt": 1234567890
    }
  ]
}
```

---

### Test với cURL

```bash
# Tìm kiếm tất cả
curl -X GET "http://localhost:8080/api/search?query=gym&limit=10" \
  -H "Authorization: Bearer {your_token}"

# Tìm kiếm bài viết
curl -X GET "http://localhost:8080/api/search?query=workout&type=POST" \
  -H "Authorization: Bearer {your_token}"

# Tìm kiếm người dùng
curl -X GET "http://localhost:8080/api/search?query=john&type=USER" \
  -H "Authorization: Bearer {your_token}"

# Tìm kiếm hashtag
curl -X GET "http://localhost:8080/api/search?query=%23fitness&type=HASHTAG" \
  -H "Authorization: Bearer {your_token}"
```

**Lưu ý:** Khi tìm kiếm hashtag, cần URL encode ký tự `#` thành `%23`

---

## Test Chức Năng Nhắn Tin

### API Endpoints

#### 1. Gửi Tin Nhắn (REST API)
```
POST /api/messages
```

#### 2. Lấy Cuộc Trò Chuyện
```
GET /api/messages/conversation/{userId}
```

#### 3. Lấy Tất Cả Tin Nhắn Của User
```
GET /api/messages
```

---

### Bước 1: Gửi Tin Nhắn

**Request:**
```http
POST http://localhost:8080/api/messages
Authorization: Bearer {your_token}
Content-Type: application/json

{
  "receiverId": "user-id-2",
  "content": "Hello! How are you?"
}
```

**Response:**
```json
{
  "id": "message-id-1",
  "content": "Hello! How are you?",
  "sender": {
    "id": "user-id-1",
    "name": "Your Name",
    "avatar": "..."
  },
  "receiver": {
    "id": "user-id-2",
    "name": "Receiver Name",
    "avatar": "..."
  },
  "createdAt": 1234567890,
  "read": false
}
```

---

### Bước 2: Lấy Cuộc Trò Chuyện Với Một User

```http
GET http://localhost:8080/api/messages/conversation/{userId}
Authorization: Bearer {your_token}
```

**Ví dụ:**
```http
GET http://localhost:8080/api/messages/conversation/user-id-2
Authorization: Bearer {your_token}
```

**Response:**
```json
[
  {
    "id": "message-id-1",
    "content": "Hello! How are you?",
    "sender": { "id": "user-id-1", "name": "You", ... },
    "receiver": { "id": "user-id-2", "name": "Friend", ... },
    "createdAt": 1234567890,
    "read": false
  },
  {
    "id": "message-id-2",
    "content": "I'm good, thanks!",
    "sender": { "id": "user-id-2", "name": "Friend", ... },
    "receiver": { "id": "user-id-1", "name": "You", ... },
    "createdAt": 1234567891,
    "read": true
  }
]
```

---

### Bước 3: Lấy Tất Cả Tin Nhắn Của User Hiện Tại

```http
GET http://localhost:8080/api/messages
Authorization: Bearer {your_token}
```

**Response:**
```json
[
  {
    "id": "message-id-1",
    "content": "Message content",
    "sender": { ... },
    "receiver": { ... },
    "createdAt": 1234567890,
    "read": false
  }
]
```

---

### Test với cURL

```bash
# Gửi tin nhắn
curl -X POST "http://localhost:8080/api/messages" \
  -H "Authorization: Bearer {your_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverId": "user-id-2",
    "content": "Hello from cURL!"
  }'

# Lấy cuộc trò chuyện
curl -X GET "http://localhost:8080/api/messages/conversation/user-id-2" \
  -H "Authorization: Bearer {your_token}"

# Lấy tất cả tin nhắn
curl -X GET "http://localhost:8080/api/messages" \
  -H "Authorization: Bearer {your_token}"
```

---

## Test WebSocket Real-time Messaging

### Cấu hình WebSocket

- **WebSocket Endpoint:** `ws://localhost:8080/ws`
- **Message Destination:** `/app/chat.send`
- **Subscribe Destination:** `/user/{userId}/queue/messages`

### Bước 1: Kết Nối WebSocket

Sử dụng JavaScript với SockJS và STOMP:

```javascript
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

// Tạo WebSocket connection
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = new Client({
  webSocketFactory: () => socket,
  connectHeaders: {
    Authorization: `Bearer ${yourJwtToken}`
  },
  debug: (str) => {
    console.log(str);
  },
  reconnectDelay: 5000,
  heartbeatIncoming: 4000,
  heartbeatOutgoing: 4000,
});

// Kết nối
stompClient.activate();
```

---

### Bước 2: Subscribe Để Nhận Tin Nhắn

```javascript
// Subscribe để nhận tin nhắn real-time
stompClient.onConnect = (frame) => {
  console.log('Connected: ' + frame);
  
  // Subscribe vào queue của user hiện tại
  stompClient.subscribe(`/user/${currentUserId}/queue/messages`, (message) => {
    const receivedMessage = JSON.parse(message.body);
    console.log('Received message:', receivedMessage);
    // Xử lý tin nhắn nhận được
    handleNewMessage(receivedMessage);
  });
};
```

---

### Bước 3: Gửi Tin Nhắn Qua WebSocket

```javascript
// Gửi tin nhắn
function sendMessageViaWebSocket(receiverId, content) {
  const message = {
    receiverId: receiverId,
    content: content
  };
  
  stompClient.publish({
    destination: '/app/chat.send',
    body: JSON.stringify(message),
    headers: {
      Authorization: `Bearer ${yourJwtToken}`
    }
  });
}

// Sử dụng
sendMessageViaWebSocket('user-id-2', 'Hello via WebSocket!');
```

---

### Bước 4: Test WebSocket với Postman

**Lưu ý:** Postman hỗ trợ WebSocket từ phiên bản 8.0+

1. Tạo WebSocket request mới
2. URL: `ws://localhost:8080/ws`
3. Thêm header: `Authorization: Bearer {your_token}`
4. Kết nối
5. Subscribe: Gửi message với destination `/user/{userId}/queue/messages`
6. Gửi tin nhắn: Gửi message với destination `/app/chat.send` và body:
```json
{
  "receiverId": "user-id-2",
  "content": "Hello from Postman!"
}
```

---

### Test WebSocket với HTML/JavaScript

Tạo file `test-websocket.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>WebSocket Test</title>
    <script src="https://cdn.jsdelivr.net/npm/sockjs-client@1/dist/sockjs.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@stomp/stompjs@7/bundles/stomp.umd.min.js"></script>
</head>
<body>
    <h1>WebSocket Chat Test</h1>
    <div>
        <input type="text" id="receiverId" placeholder="Receiver ID">
        <input type="text" id="messageInput" placeholder="Type message...">
        <button onclick="sendMessage()">Send</button>
    </div>
    <div id="messages"></div>

    <script>
        const token = 'YOUR_JWT_TOKEN_HERE'; // Thay bằng token thực tế
        const currentUserId = 'YOUR_USER_ID_HERE'; // Thay bằng user ID thực tế
        
        const socket = new SockJS('http://localhost:8080/ws');
        const stompClient = new StompJs.Client({
            webSocketFactory: () => socket,
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            debug: (str) => console.log(str),
            reconnectDelay: 5000,
        });

        stompClient.onConnect = (frame) => {
            console.log('Connected: ' + frame);
            
            // Subscribe để nhận tin nhắn
            stompClient.subscribe(`/user/${currentUserId}/queue/messages`, (message) => {
                const receivedMessage = JSON.parse(message.body);
                console.log('Received:', receivedMessage);
                displayMessage(receivedMessage);
            });
        };

        stompClient.onStompError = (frame) => {
            console.error('Broker reported error: ' + frame.headers['message']);
            console.error('Additional details: ' + frame.body);
        };

        stompClient.activate();

        function sendMessage() {
            const receiverId = document.getElementById('receiverId').value;
            const content = document.getElementById('messageInput').value;
            
            if (!receiverId || !content) {
                alert('Please enter receiver ID and message');
                return;
            }

            const message = {
                receiverId: receiverId,
                content: content
            };

            stompClient.publish({
                destination: '/app/chat.send',
                body: JSON.stringify(message),
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            document.getElementById('messageInput').value = '';
        }

        function displayMessage(message) {
            const messagesDiv = document.getElementById('messages');
            const messageDiv = document.createElement('div');
            messageDiv.innerHTML = `
                <strong>${message.sender.name}:</strong> ${message.content}
                <small>(${new Date(message.createdAt).toLocaleString()})</small>
            `;
            messagesDiv.appendChild(messageDiv);
        }
    </script>
</body>
</html>
```

---

## Test Scenario Hoàn Chỉnh

### Scenario 1: Tìm Kiếm và Nhắn Tin

1. **Đăng nhập User 1:**
```http
POST /api/auth/login
{ "email": "user1@example.com", "password": "pass123" }
```

2. **Tìm kiếm User 2:**
```http
GET /api/search?query=user2&type=USER
```

3. **Gửi tin nhắn cho User 2:**
```http
POST /api/messages
{ "receiverId": "user2-id", "content": "Hello!" }
```

4. **User 2 đăng nhập và nhận tin nhắn qua WebSocket**

5. **User 2 trả lời qua WebSocket**

6. **User 1 lấy cuộc trò chuyện:**
```http
GET /api/messages/conversation/user2-id
```

---

## Troubleshooting

### Lỗi WebSocket Connection Failed

1. Kiểm tra backend đang chạy trên port 8080
2. Kiểm tra CORS configuration trong `SecurityConfig.java`
3. Đảm bảo JWT token hợp lệ
4. Kiểm tra WebSocket endpoint: `ws://localhost:8080/ws`

### Lỗi "Unauthorized" khi gửi WebSocket message

1. Đảm bảo JWT token được gửi trong header `Authorization: Bearer {token}`
2. Token phải hợp lệ và chưa hết hạn
3. Kiểm tra `WebSocketSecurityConfig` đang xử lý authentication đúng

### Không nhận được tin nhắn real-time

1. Kiểm tra đã subscribe đúng destination: `/user/{userId}/queue/messages`
2. Đảm bảo `userId` trong subscribe path đúng với user hiện tại
3. Kiểm tra `SimpMessagingTemplate` trong `MessageServiceImpl` đang gửi đúng destination

### Tìm kiếm không trả về kết quả

1. Đảm bảo có dữ liệu trong database
2. Kiểm tra query parameter đúng format
3. Kiểm tra JWT token hợp lệ
4. Xem logs backend để debug

---

## Ví Dụ Test với Postman Collection

Tạo Postman Collection với các request sau:

1. **Login** - POST `/api/auth/login`
2. **Search All** - GET `/api/search?query=test`
3. **Search Posts** - GET `/api/search?query=test&type=POST`
4. **Search Users** - GET `/api/search?query=test&type=USER`
5. **Send Message** - POST `/api/messages`
6. **Get Conversation** - GET `/api/messages/conversation/{userId}`
7. **Get All Messages** - GET `/api/messages`

---

## Kết Luận

- **Tìm kiếm:** Hỗ trợ tìm kiếm Posts, Users, và Hashtags
- **Nhắn tin REST API:** Gửi và lấy tin nhắn qua HTTP
- **Nhắn tin WebSocket:** Real-time messaging với STOMP protocol
- Tất cả endpoints đều yêu cầu JWT authentication (trừ WebSocket có thể cần cấu hình riêng)

Chúc bạn test thành công! 🚀

