import React, { useEffect, useState, useRef } from 'react'
import {
  Send,
  Search,
  MoreVertical,
  Phone,
  Video,
  Info,
  Image as ImageIcon,
  Smile,
  Check,
  CheckCheck,
} from 'lucide-react'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { useAuth } from '../contexts/AuthContext'
import { messageService } from '../services/messageService'
import { wsService } from '../utils/websocketService'
import type { Message, Conversation } from '../types'

// Function to remove Vietnamese diacritics for searching
const removeVietnameseDiacritics = (str: string): string => {
  if (!str) return ''
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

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
export function ChatPage() {
  const [activeTab, setActiveTab] = useState<'primary' | 'requests'>('primary')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConversation, setSelectedConversation] = useState<any>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const [wsConnected, setWsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { user: authUser, token } = useAuth()

  // Use authenticated user only
  const currentUser = authUser

  // Load conversations from API
  useEffect(() => {
    const loadConversations = async () => {
      try {
        setLoading(true)
        const data = await messageService.getMessages()
        setConversations(data)
        setError(null)
      } catch (err) {
        console.error('Error loading conversations:', err)
        setError('Không thể tải danh sách tin nhắn')
      } finally {
        setLoading(false)
      }
    }

    if (currentUser && token) {
      loadConversations()
    }
  }, [currentUser, token])

  // Connect to WebSocket
  useEffect(() => {
    if (!currentUser || !token) return

    const connectWebSocket = async () => {
      try {
        await wsService.connect(currentUser.id, token)
        setWsConnected(true)
        setError(null)
      } catch (err) {
        console.error('WebSocket connection failed:', err)
        setError('Kết nối WebSocket thất bại')
      }
    }

    connectWebSocket()

    // Listen for real-time messages
    const unsubscribeMessage = wsService.onMessage((chatMessage: ChatMessage) => {
      setMessages((prev) => [...prev, chatMessage])

      // Update conversation last message
      setConversations((prev) =>
        prev.map((conv) =>
          conv.userId === chatMessage.senderId
            ? {
                ...conv,
                lastMessage: chatMessage,
                lastMessageTime: chatMessage.timestamp,
                unreadCount:
                  chatMessage.senderId !== currentUser.id
                    ? (conv.unreadCount || 0) + 1
                    : conv.unreadCount,
              }
            : conv,
        ),
      )
    })

    // Listen for connection changes
    const unsubscribeConnection = wsService.onConnectionChange((connected) => {
      setWsConnected(connected)
    })

    // Cleanup
    return () => {
      unsubscribeMessage()
      unsubscribeConnection()
      wsService.disconnect()
    }
  }, [currentUser, token])

  // Load conversation messages when selected
  useEffect(() => {
    const loadConversationMessages = async () => {
      if (!selectedConversation) return

      try {
        const data = await messageService.getConversation(selectedConversation.userId)
        setMessages(data)
      } catch (err) {
        console.error('Error loading conversation:', err)
        setError('Không thể tải lịch sử tin nhắn')
      }
    }

    loadConversationMessages()
  }, [selectedConversation])
  const primaryConversations = conversations.filter((c) => !c.type || c.type === 'primary')
  const requestConversations = conversations.filter((c) => c.type === 'request')
  const normalizedSearchQuery = removeVietnameseDiacritics(searchQuery)
  const filteredConversations = (
    activeTab === 'primary' ? primaryConversations : requestConversations
  ).filter((c) =>
    searchQuery
      ? removeVietnameseDiacritics(c.user.name).includes(
          normalizedSearchQuery,
        )
      : true,
  )
  const displayedConversations = filteredConversations
  
  // Set first conversation as selected if available
  useEffect(() => {
    if (!selectedConversation && conversations.length > 0) {
      setSelectedConversation(conversations[0])
    }
  }, [conversations, selectedConversation])
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages])
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation || !currentUser) return

    const messageContent = newMessage.trim()
    setNewMessage('')

    try {
      // Send via API first
      const sentMessage = await messageService.sendMessage(
        selectedConversation.userId,
        messageContent,
      )

      // Add to local state
      setMessages((prev) => [...prev, sentMessage])

      // Send via WebSocket for real-time delivery
      if (wsConnected) {
        wsService.sendMessage(selectedConversation.userId, messageContent)
      }

      // Update conversation
      setConversations((prev) =>
        prev.map((c) =>
          c.userId === selectedConversation.userId
            ? {
                ...c,
                lastMessage: sentMessage,
                lastMessageTime: sentMessage.timestamp,
              }
            : c,
        ),
      )

      setError(null)
    } catch (err) {
      console.error('Error sending message:', err)
      setError('Không thể gửi tin nhắn')
      // Restore message text on error
      setNewMessage(messageContent)
    }
  }
  const handleAcceptRequest = (conversationId: string) => {
    setConversations(
      conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              type: 'primary' as const,
            }
          : c,
      ),
    )
  }
  const handleDeclineRequest = (conversationId: string) => {
    setConversations(conversations.filter((c) => c.id !== conversationId))
    if (selectedConversation?.id === conversationId) {
      setSelectedConversation(conversations[0])
    }
  }
  const formatTime = (timestamp?: string) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    if (diffMins < 1) return 'Vừa xong'
    if (diffMins < 60) return `${diffMins} phút`
    if (diffHours < 24) return `${diffHours} giờ`
    if (diffDays < 7) return `${diffDays} ngày`
    return date.toLocaleDateString('vi-VN')
  }
  const formatMessageTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  const conversationMessages = selectedConversation
    ? messages.filter(
        (m) =>
          (m.senderId === selectedConversation.userId ||
            m.recipientId === selectedConversation.userId) &&
          (m.senderId === currentUser?.id || m.recipientId === currentUser?.id),
      )
    : []
  if (!currentUser) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">
          Vui lòng đăng nhập để sử dụng tính năng chat
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
      </div>
    )
  }
  
  return (
    <div className="h-[calc(100vh-4rem)] flex bg-white dark:bg-gray-900">
      {/* Conversations Sidebar */}
      <div className="w-[400px] border-r border-gray-200 dark:border-gray-800 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {currentUser.name}
            </h1>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm border-0 focus:ring-2 focus:ring-orange-500 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800">
          <button
            onClick={() => setActiveTab('primary')}
            className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'primary' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
          >
            Chính
            {activeTab === 'primary' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 dark:bg-white" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'requests' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
          >
            Chờ
            {requestConversations.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {requestConversations.length}
              </span>
            )}
            {activeTab === 'requests' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 dark:bg-white" />
            )}
          </button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {displayedConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <Send className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {activeTab === 'primary'
                  ? 'Chưa có tin nhắn nào'
                  : 'Không có tin nhắn chờ'}
              </p>
            </div>
          ) : (
            displayedConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConversation(conv)}
                className={`w-full p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${selectedConversation?.id === conv.id ? 'bg-gray-50 dark:bg-gray-800' : ''}`}
              >
                <div className="relative flex-shrink-0">
                  <Avatar
                    src={conv.user.avatar}
                    alt={conv.user.name}
                    size="lg"
                  />
                  {conv.user.isOnline && (
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">
                      {conv.user.name}
                    </p>
                    <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                      {formatTime(conv.lastMessageTime)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-500 dark:text-gray-400'}`}
                    >
                      {conv.lastMessage?.senderId === currentUser.id && 'Bạn: '}
                      {conv.lastMessage?.content || ''}
                    </p>
                    {conv.unreadCount > 0 && (
                      <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 ml-2" />
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Avatar
                  src={selectedConversation.user.avatar}
                  alt={selectedConversation.user.name}
                  size="md"
                />
                {selectedConversation.user.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {selectedConversation.user.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedConversation.user.isOnline
                    ? 'Đang hoạt động'
                    : 'Không hoạt động'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                <Phone className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                <Video className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                <Info className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
          </div>

          {/* Message Request Banner */}
          {selectedConversation.type === 'request' && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start space-x-3">
                <Avatar
                  src={selectedConversation.user.avatar}
                  alt={selectedConversation.user.name}
                  size="md"
                />
                <div className="flex-1">
                  <p className="text-sm text-gray-900 dark:text-white mb-1">
                    <span className="font-semibold">
                      {selectedConversation.user.name}
                    </span>{' '}
                    muốn gửi tin nhắn cho bạn
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                    {selectedConversation.user.followers.toLocaleString()} người
                    theo dõi · {selectedConversation.user.posts} bài viết
                  </p>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        handleAcceptRequest(selectedConversation.id)
                      }
                    >
                      Chấp nhận
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        handleDeclineRequest(selectedConversation.id)
                      }
                    >
                      Xóa
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-gray-900">
            {conversationMessages.map((message, idx) => {
              const isOwn = message.senderId === currentUser.id
              const recipientUser = selectedConversation.user
              const showAvatar =
                !isOwn &&
                (idx === 0 ||
                  conversationMessages[idx - 1].senderId !== message.senderId)
              return (
                <div
                  key={message.id}
                  className={`flex items-end space-x-2 ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  {showAvatar && !isOwn && (
                    <Avatar
                      src={recipientUser.avatar}
                      alt={recipientUser.name}
                      size="sm"
                    />
                  )}
                  {!showAvatar && !isOwn && <div className="w-8" />}

                  <div
                    className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}
                  >
                    <div
                      className={`px-4 py-2 rounded-3xl ${isOwn ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'}`}
                    >
                      <p className="text-sm break-words">{message.content}</p>
                    </div>
                    <div className="flex items-center space-x-1 mt-1 px-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatMessageTime(message.timestamp)}
                      </span>
                      {isOwn &&
                        (message.seen ? (
                          <CheckCheck className="w-3 h-3 text-orange-500" />
                        ) : (
                          <Check className="w-3 h-3 text-gray-400" />
                        ))}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-end space-x-2">
                <Avatar
                  src={selectedConversation.user.avatar}
                  alt={selectedConversation.user.name}
                  size="sm"
                />
                <div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-3xl">
                  <div className="flex space-x-1">
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{
                        animationDelay: '0ms',
                      }}
                    />
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{
                        animationDelay: '150ms',
                      }}
                    />
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{
                        animationDelay: '300ms',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
          >
            <div className="flex items-center space-x-2">
              <button
                type="button"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              >
                <ImageIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              <button
                type="button"
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              >
                <Smile className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Nhắn tin..."
                disabled={selectedConversation.type === 'request'}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {newMessage.trim() ? (
                <Button type="submit" size="sm" className="rounded-full">
                  Gửi
                </Button>
              ) : (
                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                >
                  <MoreVertical className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-white dark:bg-gray-900">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Tin nhắn của bạn
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Gửi tin nhắn riêng tư cho bạn bè và người theo dõi
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
