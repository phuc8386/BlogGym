import React, { useState, useEffect } from 'react'
import { Heart, Send, MoreHorizontal } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { commentService } from '../../services/commentService'
import type { Comment } from '../../types'
import { useAuth } from '../../contexts/AuthContext'

interface CommentSectionProps {
  postId: string
}
export function CommentSection({ postId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [menuCommentId, setMenuCommentId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const { user: authUser, isAuthenticated } = useAuth()

  useEffect(() => {
    loadComments()
  }, [postId])

  // Helper function to format timestamp to relative time
  const formatTime = (timestamp: number | string): string => {
    if (!timestamp) return 'Vừa xong'
    
    const now = Date.now()
    const time = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp
    const diff = now - time
    
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days} ngày trước`
    if (hours > 0) return `${hours} giờ trước`
    if (minutes > 0) return `${minutes} phút trước`
    return 'Vừa xong'
  }

  // Helper function to normalize comment from API format to component format
  const normalizeComment = (comment: any): Comment | null => {
    console.log('normalizeComment - Raw comment:', comment)
    
    if (!comment || !comment.id || !comment.content) {
      console.warn('normalizeComment - Invalid comment (missing id or content):', comment)
      return null
    }
    
    // API trả về 'author' thay vì 'user'
    const user = comment.author || comment.user
    if (!user || !user.id || !user.name) {
      console.warn('normalizeComment - Invalid user data:', { user, comment })
      return null
    }
    
    const normalized = {
      id: comment.id,
      postId: comment.postId || comment.post_id || '',
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar || undefined,
      },
      content: comment.content,
      likes: comment.likes || 0,
      time: comment.time || formatTime(comment.createdAt || comment.created_at),
      isLiked: comment.isLiked || comment.is_liked || false,
    }
    
    console.log('normalizeComment - Normalized comment:', normalized)
    return normalized
  }

  const loadComments = async () => {
    try {
      setLoading(true)
      console.log('loadComments - Loading comments for postId:', postId)
      
      const fetchedComments = await commentService.getCommentsByPost(postId)
      console.log('loadComments - Fetched comments from API:', fetchedComments)
      console.log('loadComments - Comments count:', Array.isArray(fetchedComments) ? fetchedComments.length : 0)
      
      // Normalize comments từ API format sang component format
      const validComments = (Array.isArray(fetchedComments) ? fetchedComments : [])
        .map(normalizeComment)
        .filter((comment): comment is Comment => comment !== null)
      
      console.log('loadComments - Valid comments after normalization:', validComments)
      console.log('loadComments - Valid comments count:', validComments.length)
      
      // Chỉ update nếu có comments từ server, không ghi đè nếu server trả về rỗng
      // (có thể do delay của database)
      if (validComments.length > 0) {
        setComments(validComments)
        console.log('loadComments - Comments state updated with', validComments.length, 'comments')
      } else {
        console.log('loadComments - No comments from server, keeping existing state')
        // Không update state nếu server trả về rỗng để giữ lại optimistic update
      }
    } catch (error) {
      console.error('loadComments - Failed to load comments:', error)
      // Không set empty array on error để giữ lại comments hiện tại
      console.log('loadComments - Error occurred, keeping existing comments in state')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Kiểm tra đăng nhập
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để bình luận')
      return
    }
    
    // Kiểm tra input
    if (!newComment.trim()) {
      alert('Vui lòng nhập nội dung bình luận')
      return
    }
    
    if (submitting) return
    
    // Kiểm tra postId
    if (!postId) {
      console.error('Post ID is missing')
      alert('Lỗi: Không tìm thấy bài viết')
      return
    }

    // Lưu comment tạm để hiển thị optimistic update
    const commentContent = newComment.trim()
    
    try {
      setSubmitting(true)
      
      console.log('Creating comment with:', { postId, content: commentContent })
      
      // Gọi API để lưu comment vào database
      const createdComment = await commentService.createComment({
        postId,
        content: commentContent,
      })
      
      console.log('Comment created successfully:', createdComment)
      
      // Xóa input sau khi gửi thành công
      setNewComment('')
      
      // Thêm comment vào state ngay lập tức (optimistic update)
      const normalizedComment = normalizeComment(createdComment)
      if (normalizedComment) {
        console.log('Adding comment to state immediately:', normalizedComment)
        setComments((prev) => {
          // Kiểm tra xem comment đã tồn tại chưa để tránh duplicate
          const exists = prev.some(c => c.id === normalizedComment.id)
          if (exists) {
            console.log('Comment already exists in state, not adding duplicate')
            return prev
          }
          return [...prev, normalizedComment]
        })
      } else {
        console.warn('Failed to normalize created comment')
        // Nếu normalize thất bại, thử reload từ server
        setTimeout(async () => {
          console.log('Reloading comments from server after creation (normalize failed)')
          await loadComments()
        }, 1000)
      }
      
    } catch (error: any) {
      console.error('Failed to create comment:', error)
      console.error('Error details:', {
        message: error?.message,
        stack: error?.stack,
        postId,
        contentLength: commentContent.length,
      })
      
      // Không xóa input nếu có lỗi để người dùng có thể thử lại
      const errorMessage = error?.message || error?.toString() || 'Lỗi không xác định'
      alert('Không thể tạo bình luận: ' + errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (commentId: string) => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để thích bình luận')
      return
    }

    const comment = comments.find((c) => c.id === commentId)
    if (!comment) return

    const previousLiked = comment.isLiked
    const previousLikes = comment.likes

    // Optimistic update
    setComments(
      comments.map((c) =>
        c.id === commentId
          ? {
              ...c,
              isLiked: !c.isLiked,
              likes: c.isLiked ? c.likes - 1 : c.likes + 1,
            }
          : c,
      ),
    )

    try {
      // Gọi API để like/unlike comment trong database
      await commentService.likeComment(commentId)
    } catch (error: any) {
      console.error('Failed to like comment:', error)
      // Revert optimistic update on error
      setComments(
        comments.map((c) =>
          c.id === commentId
            ? {
                ...c,
                isLiked: previousLiked,
                likes: previousLikes,
              }
            : c,
        ),
      )
      alert('Không thể thích bình luận: ' + (error.message || 'Lỗi không xác định'))
    }
  }

  const handleDelete = async (comment: Comment) => {
    const canDelete =
      isAuthenticated &&
      authUser &&
      (authUser.id === comment.user.id || authUser.role === 'admin')

    if (!canDelete) return

    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa bình luận này?\nHành động này không thể hoàn tác.',
    )
    if (!confirmed) return

    try {
      setDeletingId(comment.id)
      await commentService.deleteComment(comment.id)
      setComments((prev) => prev.filter((c) => c.id !== comment.id))
      setMenuCommentId(null)
    } catch (error: any) {
      console.error('Failed to delete comment:', error)
      alert(
        'Không thể xóa bình luận: ' +
          (error?.message || 'Lỗi không xác định'),
      )
    } finally {
      setDeletingId(null)
    }
  }
  return (
    <div className="space-y-4">
      {/* Comment Input */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="flex items-start space-x-3">
          <Avatar size="sm" />
          <div className="flex-1 flex space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Viết bình luận..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500"
              disabled={submitting}
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!newComment.trim() || submitting}
            >
              {submitting ? (
                <span className="text-sm">Đang gửi...</span>
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </form>
      ) : (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400">
          <p>Vui lòng đăng nhập để bình luận</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            Đang tải bình luận...
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
          </div>
        ) : (
          comments
            .filter((comment) => comment && comment.user && comment.user.name)
            .map((comment) => {
              const canDelete =
                isAuthenticated &&
                authUser &&
                (authUser.id === comment.user.id ||
                  authUser.role === 'admin')
              const isMenuOpen = menuCommentId === comment.id

              return (
                <div key={comment.id} className="flex items-start space-x-3">
                  <Avatar
                    src={comment.user?.avatar}
                    alt={comment.user?.name || 'User'}
                    size="sm"
                  />
                  <div className="flex-1">
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2 relative">
                      <div className="flex items-start justify-between space-x-2">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">
                            {comment.user?.name || 'Unknown User'}
                          </p>
                          <p className="text-gray-700 dark:text-gray-300">
                            {comment.content || ''}
                          </p>
                        </div>
                        {canDelete && (
                          <div className="relative">
                            <button
                              onClick={() =>
                                setMenuCommentId((prev) =>
                                  prev === comment.id ? null : comment.id,
                                )
                              }
                              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                            {isMenuOpen && (
                              <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                                <button
                                  onClick={() => handleDelete(comment)}
                                  disabled={deletingId === comment.id}
                                  className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-50"
                                >
                                  Xóa bình luận
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 px-4">
                      <button
                        onClick={() => handleLike(comment.id)}
                        className="flex items-center space-x-1 text-sm hover:text-red-500 transition-colors"
                      >
                        <Heart
                          className={`w-4 h-4 ${comment.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-500'}`}
                        />
                        <span className="text-gray-600 dark:text-gray-400">
                          {comment.likes}
                        </span>
                      </button>
                      <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        Trả lời
                      </button>
                      <span className="text-sm text-gray-500 dark:text-gray-500">
                        {comment.time}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
        )}
      </div>
    </div>
  )
}
