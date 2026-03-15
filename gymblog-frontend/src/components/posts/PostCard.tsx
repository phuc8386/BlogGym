import { useState } from 'react'
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
} from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { useNavigate } from 'react-router-dom'
import { postService } from '../../services/postService'
import { useAuth } from '../../contexts/AuthContext'
import { CreatePostModal } from './CreatePostModal'

interface PostCardProps {
  post: {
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
}
export function PostCard({ post }: PostCardProps) {
  const { isAuthenticated, user } = useAuth()
  const [localPost, setLocalPost] = useState(post)
  const [isLiked, setIsLiked] = useState(post.isLiked || false)
  const [isSaved, setIsSaved] = useState(post.isSaved || false)
  const [likes, setLikes] = useState(post.likes)
  const [liking, setLiking] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const navigate = useNavigate()
  const canEdit =
    isAuthenticated &&
    (user?.id === post.author.id || user?.role === 'admin')

  if (isDeleted) {
    return null
  }
  
  const handleLike = async () => {
    if (!isAuthenticated || liking) return
    
    const previousLiked = isLiked
    const previousLikes = likes
    
    // Optimistic update
    setIsLiked(!isLiked)
    setLikes(isLiked ? likes - 1 : likes + 1)
    setLiking(true)
    
    try {
      await postService.likePost(post.id)
    } catch (error) {
      console.error('Failed to like post:', error)
      // Revert on error
      setIsLiked(previousLiked)
      setLikes(previousLikes)
    } finally {
      setLiking(false)
    }
  }

  const openEditModal = () => {
    if (!canEdit) return
    setMenuOpen(false)
    setIsEditModalOpen(true)
  }

  const handlePostUpdated = async (data: {
    id: string
    content: string
    hashtags: string[]
    image?: string
    video?: string
  }) => {
    try {
      const updated = await postService.updatePost(post.id, {
        content: data.content,
        image: data.image,
        video: data.video,
      })
      setLocalPost((prev) => ({
        ...prev,
        content: updated.content,
        hashtags: updated.hashtags ?? prev.hashtags,
        image: updated.image ?? prev.image,
        video: updated.video ?? prev.video,
      }))
      setIsEditModalOpen(false)
    } catch (error: any) {
      console.error('Failed to update post:', error)
      alert(
        'Không thể chỉnh sửa bài viết: ' +
          (error?.message || 'Lỗi không xác định'),
      )
    }
  }

  const handleDelete = async () => {
    if (!canEdit) return

    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa bài viết này?\nHành động này không thể hoàn tác.',
    )
    if (!confirmed) return

    try {
      await postService.deletePost(post.id)
      setIsDeleted(true)
      setMenuOpen(false)
    } catch (error: any) {
      console.error('Failed to delete post:', error)
      alert(
        'Không thể xóa bài viết: ' +
          (error?.message || 'Lỗi không xác định'),
      )
    }
  }
  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div
          className="flex items-center space-x-3 cursor-pointer"
          onClick={() => navigate(`/profile/${localPost.author.id}`)}
        >
          <Avatar src={localPost.author.avatar} alt={localPost.author.name} />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">
              {localPost.author.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {localPost.createdAt}
            </p>
          </div>
        </div>
        {canEdit && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <MoreHorizontal className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 py-1">
                <button
                  onClick={openEditModal}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Chỉnh sửa
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                >
                  Xóa bài viết
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
          {localPost.content}
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {localPost.hashtags.map((tag) => (
            <Badge key={tag} variant="primary">
              #{tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* Media */}
      {localPost.image && (
        <img
          src={localPost.image}
          alt="Post"
          className="w-full object-cover max-h-[600px]"
        />
      )}
      {localPost.video && (
        <video src={localPost.video} controls className="w-full max-h-[600px]" />
      )}

      {/* Actions */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              className="flex items-center space-x-2 hover:text-red-500 transition-colors"
            >
              <Heart
                className={`w-6 h-6 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-400'}`}
              />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {likes}
              </span>
            </button>

            <button
              onClick={() => navigate(`/post/${post.id}`)}
              className="flex items-center space-x-2 hover:text-blue-500 transition-colors text-gray-600 dark:text-gray-400"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {post.comments}
              </span>
            </button>

            <button className="flex items-center space-x-2 hover:text-green-500 transition-colors text-gray-600 dark:text-gray-400">
              <Share2 className="w-6 h-6" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {post.shares}
              </span>
            </button>
          </div>

          <button
            onClick={() => setIsSaved(!isSaved)}
            className="hover:text-orange-500 transition-colors"
          >
            <Bookmark
              className={`w-6 h-6 ${isSaved ? 'fill-orange-500 text-orange-500' : 'text-gray-600 dark:text-gray-400'}`}
            />
          </button>
        </div>
      </div>

      {/* Edit Post Modal */}
      {canEdit && (
        <CreatePostModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          mode="edit"
          initialData={{
            id: localPost.id,
            content: localPost.content,
            hashtags: localPost.hashtags,
            image: localPost.image,
            video: localPost.video,
          }}
          onPostUpdated={handlePostUpdated}
        />
      )}
    </Card>
  )
}
