# 🚀 Quick Reference

## API Endpoints

### REST API
```bash
# Send message
POST /api/messages
Headers: Authorization: Bearer <token>
Body: { recipientId: string, content: string }

# Get conversations
GET /api/messages?page=1&limit=20
Headers: Authorization: Bearer <token>

# Get conversation history
GET /api/messages/conversation/{userId}?page=1&limit=50
Headers: Authorization: Bearer <token>

# Mark as read
PATCH /api/messages/{id}/read
Headers: Authorization: Bearer <token>

# Delete message
DELETE /api/messages/{id}
Headers: Authorization: Bearer <token>
```

### WebSocket
```
Connect: ws://localhost:8080/ws?token=<jwt_token>
Send To: /app/chat.send
Subscribe: /user/{userId}/queue/messages
```

## Code Examples

### Send Message (REST)
```typescript
import { messageService } from '@/services/messageService'

// Send
const message = await messageService.sendMessage('userId', 'Hello!')

// Or with error handling
try {
  const msg = await messageService.sendMessage(userId, content)
  console.log('Sent:', msg)
} catch (error) {
  console.error('Error:', error.message)
}
```

### Receive Messages (WebSocket)
```typescript
import { wsService } from '@/utils/websocketService'
import { useAuth } from '@/contexts/AuthContext'

function MyComponent() {
  const { user, token } = useAuth()

  useEffect(() => {
    // Connect
    wsService.connect(user.id, token)

    // Listen
    const unsub = wsService.onMessage((msg) => {
      console.log('New message:', msg)
    })

    // Cleanup
    return () => {
      unsub()
      wsService.disconnect()
    }
  }, [user, token])
}
```

### Complete Chat
```typescript
function ChatComponent() {
  const { user, token } = useAuth()
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')

  // Connect WS + load conversations
  useEffect(() => {
    if (!user || !token) return

    // Load conversations
    messageService.getMessages().then(setConversations)

    // Connect WebSocket
    wsService.connect(user.id, token)
    wsService.onMessage((msg) => {
      setMessages(prev => [...prev, msg])
    })

    return () => wsService.disconnect()
  }, [user, token])

  // Load conversation history
  useEffect(() => {
    if (!selectedUserId) return
    messageService.getConversation(selectedUserId).then(setMessages)
  }, [selectedUserId])

  // Send message
  const handleSend = async () => {
    if (!newMsg.trim()) return
    
    try {
      // Send via REST
      const msg = await messageService.sendMessage(selectedUserId, newMsg)
      setMessages(prev => [...prev, msg])
      
      // Also send via WS for real-time
      if (wsService.isConnected()) {
        wsService.sendMessage(selectedUserId, newMsg)
      }
      
      setNewMsg('')
    } catch (error) {
      console.error('Failed to send:', error)
    }
  }

  return (
    <div>
      {/* Your chat UI */}
    </div>
  )
}
```

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_API_MESSAGE_SEND=/api/messages
VITE_API_MESSAGE_GET=/api/messages
VITE_API_MESSAGE_CONVERSATION=/api/messages/conversation
VITE_WS_URL=ws://localhost:8080/ws
VITE_WS_CHAT_SEND=/app/chat.send
VITE_WS_USER_QUEUE=/user
```

## Key Files

| File | Purpose |
|------|---------|
| `src/services/messageService.ts` | REST API wrapper |
| `src/utils/websocketService.ts` | WebSocket client |
| `src/contexts/AuthContext.tsx` | Auth + token state |
| `src/pages/ChatPage.tsx` | Chat UI component |
| `src/types/index.ts` | TypeScript types |
| `src/utils/api.ts` | API call helper |

## Common Patterns

### Error Handling
```typescript
try {
  const msg = await messageService.sendMessage(id, content)
} catch (error) {
  if (error instanceof Error) {
    if (error.message.includes('401')) {
      // Token expired
    } else if (error.message.includes('Failed to fetch')) {
      // Network error
    }
  }
}
```

### Get Token
```typescript
// From hook
const { token } = useAuth()

// From storage
const token = localStorage.getItem('token') || sessionStorage.getItem('token')
```

### Check WebSocket Status
```typescript
if (wsService.isConnected()) {
  // Can send real-time messages
  wsService.sendMessage(userId, content)
} else {
  // Use REST API fallback
  await messageService.sendMessage(userId, content)
}
```

### Pagination
```typescript
// Get page 1
const convs1 = await messageService.getMessages(1, 20)

// Get page 2
const convs2 = await messageService.getMessages(2, 20)

// All messages combined
const allConvs = [...convs1, ...convs2]
```

## Types

```typescript
interface Message {
  id: string
  senderId: string
  recipientId: string
  content: string
  timestamp: string
  seen: boolean
}

interface Conversation {
  id: string
  userId: string
  user: User
  lastMessage?: Message
  unreadCount: number
}

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}
```

## Debugging

### Console Logs
```typescript
// Check token
console.log('Token:', localStorage.getItem('token'))

// Check WebSocket status
console.log('Connected:', wsService.isConnected())

// Debug message
console.log('Message:', message)
```

### DevTools Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Filter "XHR" for REST API calls
4. Filter "WS" for WebSocket
5. See request/response details

### Test API with curl
```bash
# Set token
TOKEN="your_jwt_token"

# Get messages
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/messages

# Send message
curl -X POST http://localhost:8080/api/messages \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipientId":"user123","content":"hello"}'
```

## Services API Reference

### messageService
```typescript
sendMessage(recipientId, content)        // POST
getMessages(page?, limit?)               // GET
getConversation(userId, page?, limit?)   // GET
markAsRead(messageId)                    // PATCH
deleteMessage(messageId)                 // DELETE
```

### wsService
```typescript
connect(userId, token)                   // Connect WS
sendMessage(recipientId, content)        // Send via WS
onMessage(listener)                      // Listen messages
onConnectionChange(listener)             // Listen connection
disconnect()                             // Close WS
isConnected()                            // Check status
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| API not responding | Check backend running, verify URL in .env |
| WebSocket not connecting | Check token, verify WS URL, check firewall |
| Token always expired | Check TTL, sync system clock |
| Messages not updating | Check WebSocket status, check browser console |
| CORS error | Configure CORS on backend |

## Performance Tips

1. **Pagination**: Load 20-50 messages per request, not all
2. **Debounce**: Don't send API calls on every keystroke
3. **Caching**: Cache user list, conversations in state
4. **Lazy Loading**: Load messages as user scrolls
5. **Image Optimization**: Compress avatars

## Security Checklist

- ✅ Token in HTTP header, not URL
- ✅ Token not logged to console in production
- ✅ HTTPS/WSS in production
- ✅ CORS properly configured
- ✅ Input validation on backend
- ✅ Rate limiting on backend
- ✅ No sensitive data in localStorage
- ✅ CSRF protection on backend

---

**See full docs:**
- [MESSAGING_API_GUIDE.md](./MESSAGING_API_GUIDE.md) - Complete guide
- [INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md) - Technical details
- [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md) - Setup verification
- [examples/messaging-examples.tsx](./examples/messaging-examples.tsx) - Code samples
