// Shared Types
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: 'user' | 'admin'
  bio?: string
  followers?: number
  following?: number
  posts?: number
  isFollowing?: boolean
  followsYou?: boolean
  isOnline?: boolean
}

export interface Post {
  id: string
  author: {
    id: string
    name: string
    avatar?: string
  }
  content: string
  image?: string
  video?: string
  hashtags: string[]
  likes: number
  comments: number
  shares: number
  createdAt: string
  isLiked?: boolean
  isSaved?: boolean
}

export interface Comment {
  id: string
  postId: string
  user: {
    id: string
    name: string
    avatar?: string
  }
  content: string
  likes: number
  time: string
  isLiked?: boolean
}

// Message Types
export interface Message {
  id: string
  conversationId?: string
  senderId: string
  recipientId: string
  content: string
  timestamp: string
  seen: boolean
  reactions?: string[]
}

export interface Conversation {
  id: string
  userId: string
  user: User
  lastMessage?: Message
  unreadCount: number
  lastMessageTime?: string
}

export interface ChatMessage {
  id: string
  senderId: string
  recipientId: string
  content: string
  timestamp: string
  seen: boolean
}

