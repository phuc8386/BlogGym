import { useState, useEffect } from 'react'
import { Heart, MessageCircle, UserPlus, Share2 } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Avatar } from '../components/ui/Avatar'
import { useNavigate } from 'react-router-dom'

interface Notification {
  id: string
  type: 'like' | 'comment' | 'follow' | 'share'
  user: {
    id: string
    name: string
    avatar?: string
  }
  message: string
  time: string
  read: boolean
  postId?: string
}

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    // TODO: Load notifications from API
    // For now, set empty array
    setNotifications([])
    setLoading(false)
  }, [])
  const navigate = useNavigate()
  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-blue-500" />
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-500" />
      case 'share':
        return <Share2 className="w-5 h-5 text-purple-500" />
      default:
        return null
    }
  }
  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) =>
        n.id === id
          ? {
              ...n,
              read: true,
            }
          : n,
      ),
    )
  }
  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Thông báo
        </h1>
        <button className="text-sm text-orange-600 hover:text-orange-700 dark:text-orange-400">
          Đánh dấu tất cả đã đọc
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            Chưa có thông báo nào
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`p-4 cursor-pointer hover:shadow-lg transition-shadow ${!notification.read ? 'bg-orange-50 dark:bg-orange-900/10' : ''}`}
            onClick={() => {
              markAsRead(notification.id)
              if (notification.postId) {
                navigate(`/post/${notification.postId}`)
              } else {
                navigate(`/profile/${notification.user.id}`)
              }
            }}
          >
            <div className="flex items-start space-x-3">
              <div className="relative">
                <Avatar
                  src={notification.user.avatar}
                  alt={notification.user.name}
                />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                  {getIcon(notification.type)}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-gray-900 dark:text-white">
                  <span className="font-semibold">
                    {notification.user.name}
                  </span>{' '}
                  <span className="text-gray-600 dark:text-gray-400">
                    {notification.message}
                  </span>
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  {notification.time}
                </p>
              </div>
              {!notification.read && (
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              )}
            </div>
          </Card>
          ))}
        </div>
      )}
    </div>
  )
}
