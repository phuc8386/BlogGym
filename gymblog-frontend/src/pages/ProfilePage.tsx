import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Settings, MapPin, Calendar, Link as LinkIcon } from 'lucide-react'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Tabs } from '../components/ui/Tabs'
import { PostCard } from '../components/posts/PostCard'
import { useAuth } from '../contexts/AuthContext'
import { userService } from '../services/userService'
import { postService } from '../services/postService'
import type { User, Post } from '../types'

export function ProfilePage() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isOwnProfile = currentUser?.id === id

  useEffect(() => {
    if (id) {
      loadUserData()
    }
  }, [id])

  const loadUserData = async () => {
    if (!id) return
    
    try {
      setLoading(true)
      setError(null)
      
      // Load user info
      const userData = await userService.getUserById(id)
      setUser(userData)
      setIsFollowing(userData.isFollowing || false)
      
      // Load user posts (assuming there's an endpoint for this)
      // For now, we'll filter posts by author ID from the main feed
      try {
        const allPosts = await postService.getPosts()
        const filteredPosts = allPosts.filter((p) => p.author.id === id)
        setUserPosts(filteredPosts)
      } catch (err) {
        console.error('Failed to load user posts:', err)
        // Continue without posts
      }
    } catch (err: any) {
      console.error('Failed to load user:', err)
      setError(err.message || 'Không thể tải thông tin người dùng')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-red-500 dark:text-red-400">
            {error || 'Không tìm thấy người dùng'}
          </p>
          <Button onClick={loadUserData} variant="primary" className="mt-4">
            Thử lại
          </Button>
        </div>
      </div>
    )
  }

  // if viewing own profile, prefer the authenticated user's data
  const displayedUser = isOwnProfile && currentUser ? { ...user, ...currentUser } : user
  const tabs = [
    {
      id: 'posts',
      label: `Bài viết (${userPosts.length})`,
      content: (
        <div className="space-y-6">
          {userPosts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Chưa có bài viết nào
            </div>
          ) : (
            userPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      ),
    },
    {
      id: 'saved',
      label: 'Đã lưu',
      content: (
        <div className="text-center py-12 text-gray-500">
          Chưa có bài viết đã lưu
        </div>
      ),
    },
  ]
  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
  <Card>
        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400" />

        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-16 mb-4">
            <Avatar
              src={displayedUser.avatar}
              alt={displayedUser.name}
              size="xl"
              className="border-4 border-white dark:border-gray-800"
            />

            {isOwnProfile ? (
              <Button variant="ghost">
                <Settings className="w-5 h-5 mr-2" />
                Chỉnh sửa
              </Button>
            ) : (
              <Button
                variant={isFollowing ? 'ghost' : 'primary'}
                onClick={() => setIsFollowing(!isFollowing)}
              >
                {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
              </Button>
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {displayedUser.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{displayedUser.bio}</p>

          {/* Stats */}
          <div className="flex items-center space-x-6 mt-4">
            <div>
              <span className="font-bold text-gray-900 dark:text-white">
                {userPosts.length}
              </span>
              <span className="text-gray-600 dark:text-gray-400 ml-1">
                bài viết
              </span>
            </div>
            <div>
              <span className="font-bold text-gray-900 dark:text-white">
                {user.followers || 0}
              </span>
              <span className="text-gray-600 dark:text-gray-400 ml-1">
                người theo dõi
              </span>
            </div>
            <div>
              <span className="font-bold text-gray-900 dark:text-white">
                {user.following || 0}
              </span>
              <span className="text-gray-600 dark:text-gray-400 ml-1">
                đang theo dõi
              </span>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4" />
              <span>Hà Nội, Việt Nam</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>Tham gia tháng 1, 2024</span>
            </div>
            <div className="flex items-center space-x-1">
              <LinkIcon className="w-4 h-4" />
              <a href="#" className="text-orange-600 hover:underline">
                gymshare.com/{user.name}
              </a>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="mt-6">
        <Tabs
          tabs={tabs}
        />
      </div>
    </div>
  )
}
