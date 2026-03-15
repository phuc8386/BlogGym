import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { PostCard } from '../components/posts/PostCard'
import { CreatePostModal } from '../components/posts/CreatePostModal'
import { Button } from '../components/ui/Button'
import { postService } from '../services/postService'
import type { Post } from '../types'

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    try {
      setLoading(true)
      setError(null)
      const fetchedPosts = await postService.getPosts()
      
      // Đảm bảo fetchedPosts luôn là array
      // Xử lý trường hợp backend trả về { posts: [...] } hoặc { data: [...] }
      let postsArray: Post[] = []
      
      if (Array.isArray(fetchedPosts)) {
        postsArray = fetchedPosts
      } else if (fetchedPosts && typeof fetchedPosts === 'object') {
        // Backend có thể trả về object với posts hoặc data
        if (Array.isArray(fetchedPosts.posts)) {
          postsArray = fetchedPosts.posts
        } else if (Array.isArray(fetchedPosts.data)) {
          postsArray = fetchedPosts.data
        }
      }
      
      setPosts(postsArray)
    } catch (err: any) {
      console.error('Failed to load posts:', err)
      setError(err.message || 'Không thể tải bài viết')
      // Đảm bảo posts luôn là array ngay cả khi có lỗi
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  const handlePostCreated = async (newPost: any) => {
    try {
      // Create post via API
      const createdPost = await postService.createPost({
        content: newPost.content,
        hashtags: newPost.hashtags,
        image: newPost.image,
        video: newPost.video,
      })
      // Add new post to the beginning of the feed
      setPosts([createdPost, ...posts])
    } catch (err: any) {
      console.error('Failed to create post:', err)
      alert('Không thể tạo bài viết: ' + (err.message || 'Lỗi không xác định'))
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Create Post Button - Sticky */}
      <div className="mb-6">
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
          className="w-full flex items-center justify-center space-x-2 shadow-lg"
        >
          <Plus className="w-5 h-5" />
          <span>Tạo bài viết mới</span>
        </Button>
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-500 dark:text-red-400">{error}</p>
            <Button onClick={loadPosts} variant="primary" className="mt-4">
              Thử lại
            </Button>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              Chưa có bài viết nào. Hãy tạo bài viết đầu tiên!
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={handlePostCreated}
      />
    </div>
  )
}