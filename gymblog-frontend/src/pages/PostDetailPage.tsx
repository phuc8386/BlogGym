// default React import not required with the new JSX transform
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PostCard } from '../components/posts/PostCard'
import { CommentSection } from '../components/posts/CommentSection'
import { Card } from '../components/ui/Card'
import { useState, useEffect } from 'react'
import { postService } from '../services/postService'
import type { Post } from '../types'

export function PostDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    if (id) {
      loadPost()
    }
  }, [id])
  
  const loadPost = async () => {
    try {
      setLoading(true)
      setError(null)
      const postData = await postService.getPostById(id!)
      setPost(postData)
    } catch (err: any) {
      console.error('Failed to load post:', err)
      setError(err.message || 'Không thể tải bài viết')
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    )
  }
  
  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-red-500 dark:text-red-400">
            {error || 'Không tìm thấy bài viết'}
          </p>
        </div>
      </div>
    )
  }
  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Quay lại</span>
      </button>

      <PostCard post={post} />

      <Card className="mt-6 p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Bình luận ({post.comments})
        </h3>
        <CommentSection postId={post.id} />
      </Card>
    </div>
  )
}
